import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {
  isEmailModuleActive,
  notifyNewBooking,
  notifyNewBottleOrder,
  notifyOrderStatusChanged,
  type BookingNotificationPayload,
  type OrderNotificationPayload,
  type OrderStatusNotificationPayload,
} from './server/emailNotifier.ts';
import {
  buildRobotsTxt,
  buildSitemapXml,
  injectSeoIntoHtml,
  resolveSiteOrigin,
} from './server/seo.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Load Firebase Project ID dynamically for ID token verification (zero secrets stored)
let FIREBASE_PROJECT_ID = '';
try {
  const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
  const rawCfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { projectId?: string };
  FIREBASE_PROJECT_ID = String(rawCfg.projectId || '').trim();
} catch {
  FIREBASE_PROJECT_ID = String(process.env.FIREBASE_PROJECT_ID || '').trim();
}

const ADMIN_EMAIL = (process.env.ADMIN_NOTIFICATION_EMAIL || 'lampaya.admin@gmail.com')
  .trim()
  .toLowerCase();

function normalizeOrigin(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

const ALLOWED_ORIGINS = new Set<string>();
if (FIREBASE_PROJECT_ID) {
  ALLOWED_ORIGINS.add(`https://${FIREBASE_PROJECT_ID}.web.app`);
  ALLOWED_ORIGINS.add(`https://${FIREBASE_PROJECT_ID}.firebaseapp.com`);
}
for (const entry of String(process.env.ALLOWED_ORIGINS || '').split(',')) {
  const origin = normalizeOrigin(entry);
  if (origin) ALLOWED_ORIGINS.add(origin);
}
const publicOrigin = normalizeOrigin(String(process.env.SITE_PUBLIC_URL || ''));
if (publicOrigin) ALLOWED_ORIGINS.add(publicOrigin);
if (!IS_PROD) {
  ALLOWED_ORIGINS.add('http://localhost:3000');
  ALLOWED_ORIGINS.add('http://127.0.0.1:3000');
  ALLOWED_ORIGINS.add('http://localhost:5173');
}

const ALLOWED_ORDER_STATUSES = new Set([
  'Order Received',
  'Order Confirmed',
  'Processing',
  'Ready for Dispatch',
  'Dispatched',
  'Delivered',
  'Cancelled',
]);

// -----------------------------------------------------------------------------
// Validation & Sanitization Helpers
// -----------------------------------------------------------------------------
function cleanStr(value: unknown, maxLen: number): string {
  return String(value ?? '')
    .replace(/[\r\n\0]+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function cleanMultilineStr(value: unknown, maxLen: number): string {
  return String(value ?? '')
    .replace(/\0/g, '')
    .trim()
    .slice(0, maxLen);
}

function isValidEmail(value: unknown): boolean {
  const s = String(value ?? '').trim();
  return (
    s.length >= 5 &&
    s.length <= 120 &&
    !/[\r\n\0]/.test(s) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)
  );
}

function isValidRefId(value: unknown): boolean {
  const s = String(value ?? '').trim();
  return s.length >= 6 && s.length <= 32 && /^[A-Z0-9-]+$/.test(s);
}

function toNonNegInt(value: unknown, max = 100000): number | null {
  const n = Number(value ?? 0);
  if (!Number.isInteger(n) || n < 0 || n > max) return null;
  return n;
}

// -----------------------------------------------------------------------------
// Bounded In-Memory Rate Limiter (protects API & geocode proxy from abuse)
// -----------------------------------------------------------------------------
interface RateEntry {
  count: number;
  resetAt: number;
}

function createRateLimiter(maxRequests: number, windowMs: number) {
  const buckets = new Map<string, RateEntry>();
  const MAX_BUCKETS = 5000;

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    if (buckets.size > MAX_BUCKETS) {
      for (const [k, v] of buckets) {
        if (now >= v.resetAt) buckets.delete(k);
      }
      if (buckets.size > MAX_BUCKETS) {
        buckets.clear();
      }
    }

    const ip = (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 80);
    const current = buckets.get(ip);

    if (!current || now >= current.resetAt) {
      buckets.set(ip, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    if (current.count >= maxRequests) {
      const retrySec = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retrySec));
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }

    current.count += 1;
    next();
  };
}

// -----------------------------------------------------------------------------
// Firebase ID Token RS256 Verification (uses public X.509 certs; zero IAM needed)
// -----------------------------------------------------------------------------
const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
let cachedCerts: { certs: Record<string, string>; expiresAt: number } | null = null;

async function getGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedCerts && now < cachedCerts.expiresAt) {
    return cachedCerts.certs;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(GOOGLE_CERTS_URL, { signal: controller.signal });
    if (!response.ok) {
      throw new Error('Failed to retrieve Google signing certificates.');
    }
    const certs = (await response.json()) as Record<string, string>;
    const cacheControl = response.headers.get('cache-control') || '';
    const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
    const ttlMs = maxAgeMatch ? Math.min(Number(maxAgeMatch[1]) * 1000, 3600_000) : 1800_000;
    cachedCerts = { certs, expiresAt: now + ttlMs };
    return certs;
  } finally {
    clearTimeout(timeout);
  }
}

function decodeBase64Url(segment: string): Buffer {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

interface VerifiedTokenPayload {
  aud?: string;
  iss?: string;
  sub?: string;
  exp?: number;
  iat?: number;
  email?: string;
  email_verified?: boolean;
  admin?: boolean;
}

async function verifyFirebaseAdminToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3 || !FIREBASE_PROJECT_ID) {
    res.status(401).json({ error: 'Invalid authentication token.' });
    return;
  }

  try {
    const header = JSON.parse(decodeBase64Url(parts[0]).toString('utf8')) as {
      alg?: string;
      kid?: string;
    };
    if (header.alg !== 'RS256' || !header.kid) {
      res.status(401).json({ error: 'Unsupported token algorithm.' });
      return;
    }

    const certs = await getGooglePublicCerts();
    const cert = certs[header.kid];
    if (!cert) {
      res.status(401).json({ error: 'Unknown token signing key.' });
      return;
    }

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${parts[0]}.${parts[1]}`);
    verifier.end();
    const signatureOk = verifier.verify(cert, decodeBase64Url(parts[2]));
    if (!signatureOk) {
      res.status(401).json({ error: 'Invalid token signature.' });
      return;
    }

    const payload = JSON.parse(decodeBase64Url(parts[1]).toString('utf8')) as VerifiedTokenPayload;
    const nowSec = Math.floor(Date.now() / 1000);
    const expectedIssuer = `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`;

    if (
      payload.aud !== FIREBASE_PROJECT_ID ||
      payload.iss !== expectedIssuer ||
      typeof payload.sub !== 'string' ||
      payload.sub.length === 0 ||
      typeof payload.exp !== 'number' ||
      payload.exp <= nowSec ||
      typeof payload.iat !== 'number' ||
      payload.iat > nowSec + 60
    ) {
      res.status(401).json({ error: 'Token expired or invalid for this project.' });
      return;
    }

    const tokenEmail = String(payload.email || '').trim().toLowerCase();
    const hasAdminClaim = payload.admin === true;
    const isVerifiedAdminEmail = payload.email_verified === true && tokenEmail === ADMIN_EMAIL;
    if (!hasAdminClaim && !isVerifiedAdminEmail) {
      res.status(403).json({ error: 'Admin authorization required.' });
      return;
    }

    next();
  } catch {
    res.status(401).json({ error: 'Could not verify authentication token.' });
  }
}

// -----------------------------------------------------------------------------
// Express Server Setup
// -----------------------------------------------------------------------------
async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Baseline Security Headers (iframe-friendly for AI Studio preview, popup-friendly for Firebase Auth)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), payment=(), geolocation=(self)');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    if (IS_PROD) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }

    const scriptSrc = IS_PROD
      ? "'self' 'unsafe-inline' https://apis.google.com https://accounts.google.com https://www.gstatic.com"
      : "'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com https://accounts.google.com https://www.gstatic.com";

    const csp = [
      "default-src 'self'",
      `script-src ${scriptSrc}`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob: https://img.youtube.com https://*.googleusercontent.com https://*.gstatic.com",
      "connect-src 'self' https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://*.firebaseapp.com https://apis.google.com https://accounts.google.com",
      "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://*.firebaseapp.com https://accounts.google.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      ...(IS_PROD ? ['upgrade-insecure-requests'] : []),
    ].join('; ');
    res.setHeader('Content-Security-Policy', csp);
    next();
  });

  app.use(express.json({ limit: '64kb' }));

  // Graceful malformed JSON handling
  app.use((err: Error & { status?: number }, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && err.status === 400) {
      res.status(400).json({ error: 'Invalid JSON payload.' });
      return;
    }
    next(err);
  });

  const geocodeLimiter = createRateLimiter(30, 60_000);
  const notificationLimiter = createRateLimiter(15, 60_000);

  // Strict CORS allowlist for cross-origin API calls (Firebase Hosting -> Render)
  app.use('/api', (req, res, next) => {
    const requestOrigin = typeof req.headers.origin === 'string' ? normalizeOrigin(req.headers.origin) : null;
    const isAllowedOrigin = requestOrigin !== null && ALLOWED_ORIGINS.has(requestOrigin);

    if (isAllowedOrigin && requestOrigin) {
      res.setHeader('Access-Control-Allow-Origin', requestOrigin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Max-Age', '600');
    }

    if (req.method === 'OPTIONS') {
      if (req.headers.origin && !isAllowedOrigin) {
        res.status(403).json({ error: 'Origin not allowed.' });
        return;
      }
      res.status(204).end();
      return;
    }

    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'lampaya-api', emailModuleActive: isEmailModuleActive() });
  });

  app.get('/api/notifications/status', (_req, res) => {
    res.json({ emailModuleActive: isEmailModuleActive() });
  });

  // Server-side reverse geocoding proxy for browser geolocation coordinates
  app.get('/api/reverse-geocode', geocodeLimiter, async (req, res) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);

    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      res.status(400).json({ error: 'Invalid latitude or longitude coordinates.' });
      return;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(String(lat))}&lon=${encodeURIComponent(String(lng))}&addressdetails=1`;

      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'LAMPAYA-Website/1.0 (lampayaofficial@gmail.com)',
          'Accept-Language': 'en-IN,en;q=0.9',
        },
      });
      clearTimeout(timeout);

      if (!response.ok) {
        res.status(502).json({ error: 'Reverse geocoding service unavailable.' });
        return;
      }

      const data = (await response.json()) as {
        display_name?: string;
        name?: string;
        address?: Record<string, string>;
      };

      const addr = data.address || {};
      const city = addr.city || addr.town || addr.village || addr.state_district || addr.county || '';
      const state = addr.state || '';
      const pinCode = addr.postcode || '';
      const placeName = data.name || addr.amenity || addr.building || addr.road || '';
      const formattedAddress = data.display_name || [placeName, city, state, pinCode].filter(Boolean).join(', ');

      res.json({
        formattedAddress: cleanStr(formattedAddress, 300),
        placeName: cleanStr(placeName, 140),
        city: cleanStr(city, 80),
        state: cleanStr(state, 80),
        pinCode: cleanStr(pinCode, 10),
        latitude: lat,
        longitude: lng,
      });
    } catch {
      res.status(502).json({ error: 'Could not resolve coordinates to street address.' });
    }
  });

  // Order Notification Dispatch (Admin alert + Customer confirmation)
  app.post('/api/notifications/order', notificationLimiter, async (req, res) => {
    const body = req.body as Partial<OrderNotificationPayload>;
    const orderId = cleanStr(body.orderId, 32).toUpperCase();
    const businessName = cleanStr(body.businessName, 120);
    const email = cleanStr(body.email, 120).toLowerCase();
    const qty250Packets = toNonNegInt(body.qty250Packets);
    const qty500Packets = toNonNegInt(body.qty500Packets);
    const qty1000Packets = toNonNegInt(body.qty1000Packets);

    if (
      !isValidRefId(orderId) ||
      businessName.length < 2 ||
      !isValidEmail(email) ||
      qty250Packets === null ||
      qty500Packets === null ||
      qty1000Packets === null
    ) {
      res.status(400).json({ error: 'Invalid or missing required order notification fields.' });
      return;
    }

    const qty250Bottles = qty250Packets * 48;
    const qty500Bottles = qty500Packets * 24;
    const qty1000Bottles = qty1000Packets * 12;
    const totalBottles = qty250Bottles + qty500Bottles + qty1000Bottles;
    if (totalBottles <= 0) {
      res.status(400).json({ error: 'Order must contain at least one bottle.' });
      return;
    }

    const sanitizedPayload: OrderNotificationPayload = {
      orderId,
      businessName,
      contactPerson: cleanStr(body.contactPerson, 80),
      mobileNumber: cleanStr(body.mobileNumber, 20),
      email,
      deliveryAddress: cleanStr(body.deliveryAddress, 300),
      city: cleanStr(body.city, 80),
      state: cleanStr(body.state, 80),
      pinCode: cleanStr(body.pinCode, 10),
      gstNumber: cleanStr(body.gstNumber, 20),
      customisationInstructions: cleanMultilineStr(body.customisationInstructions, 1000),
      qty250Packets,
      qty250Bottles,
      qty500Packets,
      qty500Bottles,
      qty1000Packets,
      qty1000Bottles,
      totalBottles,
      hasLogo: Boolean(body.hasLogo),
    };

    const result = await notifyNewBottleOrder(sanitizedPayload);
    res.json({
      emailModuleActive: result.active,
      emailDispatched: result.emailDispatched,
      adminAlertRecorded: true,
      message: result.message,
    });
  });

  // Order Status Update Notification (Protected: Verified Admin Only)
  app.post(
    '/api/notifications/order-status',
    notificationLimiter,
    verifyFirebaseAdminToken,
    async (req, res) => {
      const body = req.body as Partial<OrderStatusNotificationPayload>;
      const orderId = cleanStr(body.orderId, 32).toUpperCase();
      const businessName = cleanStr(body.businessName, 120);
      const email = cleanStr(body.email, 120).toLowerCase();
      const status = cleanStr(body.status, 40);
      const totalBottles = Number(body.totalBottles ?? 0);

      if (
        !isValidRefId(orderId) ||
        businessName.length < 2 ||
        !isValidEmail(email) ||
        !ALLOWED_ORDER_STATUSES.has(status) ||
        !Number.isInteger(totalBottles) ||
        totalBottles < 0
      ) {
        res.status(400).json({ error: 'Invalid or missing required order status fields.' });
        return;
      }

      const result = await notifyOrderStatusChanged({
        orderId,
        businessName,
        contactPerson: cleanStr(body.contactPerson, 80),
        email,
        status,
        statusNote: cleanMultilineStr(body.statusNote, 300),
        totalBottles,
      });
      res.json({
        emailModuleActive: result.active,
        emailDispatched: result.emailDispatched,
        message: result.message,
      });
    }
  );

  // Consultation Booking Notification Dispatch
  app.post('/api/notifications/booking', notificationLimiter, async (req, res) => {
    const body = req.body as Partial<BookingNotificationPayload>;
    const bookingId = cleanStr(body.bookingId, 32).toUpperCase();
    const fullName = cleanStr(body.fullName, 100);
    const email = cleanStr(body.email, 120).toLowerCase();
    const service = cleanStr(body.service, 100);

    if (!isValidRefId(bookingId) || fullName.length < 2 || !isValidEmail(email) || service.length < 2) {
      res.status(400).json({ error: 'Invalid or missing required booking notification fields.' });
      return;
    }

    const lat = Number(body.latitude);
    const lng = Number(body.longitude);
    const hasCoords =
      Boolean(body.hasCoordinates) &&
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180;

    const sanitizedPayload: BookingNotificationPayload = {
      bookingId,
      fullName,
      brandName: cleanStr(body.brandName, 120),
      email,
      phone: cleanStr(body.phone, 20),
      service,
      businessLocation: cleanStr(body.businessLocation, 250),
      placeName: cleanStr(body.placeName, 140),
      city: cleanStr(body.city, 80),
      state: cleanStr(body.state, 80),
      pinCode: cleanStr(body.pinCode, 10),
      latitude: hasCoords ? lat : undefined,
      longitude: hasCoords ? lng : undefined,
      hasCoordinates: hasCoords,
      locationSource: body.locationSource === 'geolocation' ? 'geolocation' : 'manual',
      preferredDate: cleanStr(body.preferredDate, 10),
      preferredTime: cleanStr(body.preferredTime, 5),
      projectDescription: cleanMultilineStr(body.projectDescription, 1500),
    };

    const result = await notifyNewBooking(sanitizedPayload);
    res.json({
      emailModuleActive: result.active,
      emailDispatched: result.emailDispatched,
      adminAlertRecorded: true,
      message: result.message,
    });
  });

  // Search Engine Crawlability: dynamic robots.txt and sitemap.xml
  app.get('/robots.txt', (req, res) => {
    const origin = resolveSiteOrigin(req);
    res.type('text/plain; charset=utf-8').send(buildRobotsTxt(origin));
  });

  app.get('/sitemap.xml', (req, res) => {
    const origin = resolveSiteOrigin(req);
    res.type('application/xml; charset=utf-8').send(buildSitemapXml(origin));
  });

  // Return JSON 404 for unknown API paths so they never fall through to the SPA HTML shell
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (IS_PROD) {
    const distPath = path.resolve(__dirname, 'dist');
    const distIndexPath = path.join(distPath, 'index.html');
    let cachedDistHtml = '';
    try {
      cachedDistHtml = fs.readFileSync(distIndexPath, 'utf8');
    } catch {
      cachedDistHtml = '';
    }

    if (cachedDistHtml) {
      app.use(express.static(distPath, { index: false }));
      app.get('*', (req, res) => {
        const origin = resolveSiteOrigin(req);
        res.type('text/html; charset=utf-8').send(injectSeoIntoHtml(cachedDistHtml, origin, req.path));
      });
    } else {
      // API-only production deployment (e.g., Render backend paired with Firebase Hosting frontend)
      app.get('/', (_req, res) => {
        res.json({ ok: true, service: 'lampaya-api', status: 'running' });
      });
      app.use((_req, res) => {
        res.status(404).json({ error: 'Not found.' });
      });
    }
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.get(
      ['/', '/about', '/about-us', '/explore', '/order-now', '/customised-bottles', '/login', '/register', '/dashboard'],
      async (req, res, next) => {
        try {
          const indexPath = path.resolve(__dirname, 'index.html');
          const rawHtml = fs.readFileSync(indexPath, 'utf8');
          const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
          const origin = resolveSiteOrigin(req);
          res.type('text/html; charset=utf-8').send(injectSeoIntoHtml(transformed, origin, req.path));
        } catch (err) {
          next(err);
        }
      }
    );

    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LAMPAYA server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
