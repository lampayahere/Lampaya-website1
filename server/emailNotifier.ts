import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

export interface OrderNotificationPayload {
  orderId: string;
  businessName: string;
  contactPerson: string;
  mobileNumber: string;
  email: string;
  deliveryAddress: string;
  city: string;
  state: string;
  pinCode: string;
  gstNumber?: string;
  customisationInstructions?: string;
  qty250Packets: number;
  qty250Bottles: number;
  qty500Packets: number;
  qty500Bottles: number;
  qty1000Packets: number;
  qty1000Bottles: number;
  totalBottles: number;
  hasLogo: boolean;
}

export interface OrderStatusNotificationPayload {
  orderId: string;
  businessName: string;
  contactPerson?: string;
  email: string;
  status: string;
  statusNote?: string;
  totalBottles: number;
}

export interface BookingNotificationPayload {
  bookingId: string;
  fullName: string;
  brandName?: string;
  email: string;
  phone: string;
  service: string;
  businessLocation: string;
  city?: string;
  state?: string;
  pinCode?: string;
  latitude?: number;
  longitude?: number;
  hasCoordinates?: boolean;
  preferredDate: string;
  preferredTime: string;
  projectDescription: string;
}

export interface EmailDispatchResult {
  active: boolean;
  emailDispatched: boolean;
  message: string;
}

interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  adminEmail: string;
}

let cachedTransporter: Transporter | null = null;
let cachedConfigKey = '';

function readSmtpConfig(): SmtpConfig | null {
  if (process.env.EMAIL_NOTIFICATIONS_ENABLED === 'false') {
    return null;
  }

  const host = (process.env.SMTP_HOST || '').trim();
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();

  if (!host || !user || !pass) {
    return null;
  }

  const port = Number(process.env.SMTP_PORT || 587);
  return {
    host,
    port: Number.isFinite(port) && port > 0 ? port : 587,
    secure: port === 465,
    user,
    pass,
    from: (process.env.SMTP_FROM || 'LAMPAYA <lampayaofficial@gmail.com>').trim(),
    adminEmail: (process.env.ADMIN_NOTIFICATION_EMAIL || 'lampaya.admin@gmail.com').trim(),
  };
}

export function isEmailModuleActive(): boolean {
  return readSmtpConfig() !== null;
}

function getMailerContext(): { transporter: Transporter; config: SmtpConfig } | null {
  const config = readSmtpConfig();
  if (!config) {
    return null;
  }

  const nextKey = `${config.host}:${config.port}:${config.user}`;
  if (!cachedTransporter || cachedConfigKey !== nextKey) {
    cachedTransporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: {
        user: config.user,
        pass: config.pass,
      },
    });
    cachedConfigKey = nextKey;
  }

  return { transporter: cachedTransporter, config };
}

function escapeHtml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHeaderValue(value: string, maxLen = 180): string {
  return String(value || '')
    .replace(/[\r\n\0]+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function isValidEmailAddress(value: string): boolean {
  const cleaned = String(value || '').trim();
  return (
    cleaned.length >= 5 &&
    cleaned.length <= 120 &&
    !/[\r\n\0]/.test(cleaned) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)
  );
}

function wrapBrandedEmail(title: string, bodyHtml: string): string {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f8fafc; padding: 24px;">
      <div style="max-width: 640px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
        <div style="background: #0f172a; padding: 20px 24px; border-bottom: 3px solid #f97316;">
          <div style="color: #f97316; font-size: 11px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase;">
            LAMPAYA · Where Brands Find Their Light
          </div>
          <h2 style="color: #ffffff; margin: 6px 0 0 0; font-size: 20px;">${escapeHtml(title)}</h2>
        </div>
        <div style="padding: 24px; color: #1e293b; font-size: 14px; line-height: 1.6;">
          ${bodyHtml}
        </div>
        <div style="background: #f1f5f9; padding: 14px 24px; font-size: 12px; color: #64748b;">
          LAMPAYA Creative &amp; Brand-Building Partner · Pan-India Operations
        </div>
      </div>
    </div>
  `;
}

export async function notifyNewBottleOrder(
  order: OrderNotificationPayload
): Promise<EmailDispatchResult> {
  const ctx = getMailerContext();
  if (!ctx) {
    return {
      active: false,
      emailDispatched: false,
      message: 'Order saved in database. Optional email notifications are inactive until SMTP credentials are configured.',
    };
  }

  const breakdownLines = [
    order.qty250Packets > 0
      ? `250 ML Bottle: ${order.qty250Packets} packets (${order.qty250Bottles} bottles)`
      : null,
    order.qty500Packets > 0
      ? `500 ML Bottle: ${order.qty500Packets} packets (${order.qty500Bottles} bottles)`
      : null,
    order.qty1000Packets > 0
      ? `1000 ML Bottle: ${order.qty1000Packets} packets (${order.qty1000Bottles} bottles)`
      : null,
  ].filter(Boolean) as string[];

  const detailsBlock = `
    <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
      <tr><td style="padding: 6px 0; color: #64748b;">Order ID</td><td style="padding: 6px 0; font-weight: 700;">${escapeHtml(order.orderId)}</td></tr>
      <tr><td style="padding: 6px 0; color: #64748b;">Business</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(order.businessName)}</td></tr>
      <tr><td style="padding: 6px 0; color: #64748b;">Contact Person</td><td style="padding: 6px 0;">${escapeHtml(order.contactPerson)} (${escapeHtml(order.mobileNumber)})</td></tr>
      <tr><td style="padding: 6px 0; color: #64748b;">Email</td><td style="padding: 6px 0;">${escapeHtml(order.email)}</td></tr>
      <tr><td style="padding: 6px 0; color: #64748b;">Delivery Address</td><td style="padding: 6px 0;">${escapeHtml(order.deliveryAddress)}, ${escapeHtml(order.city)}, ${escapeHtml(order.state)} - ${escapeHtml(order.pinCode)}</td></tr>
      ${order.gstNumber ? `<tr><td style="padding: 6px 0; color: #64748b;">GST Number</td><td style="padding: 6px 0;">${escapeHtml(order.gstNumber)}</td></tr>` : ''}
      <tr><td style="padding: 6px 0; color: #64748b;">Logo File</td><td style="padding: 6px 0;">${order.hasLogo ? 'Uploaded (available in Admin Dashboard)' : 'Not provided'}</td></tr>
    </table>
    <div style="background: #fff7ed; border: 1px solid #fed7aa; border-radius: 10px; padding: 14px; margin: 16px 0;">
      <div style="font-weight: 700; color: #c2410c; margin-bottom: 8px;">Quantity Breakdown</div>
      <ul style="margin: 0; padding-left: 18px;">
        ${breakdownLines.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
      </ul>
      <div style="margin-top: 10px; font-weight: 800; font-size: 15px;">Grand Total: ${Number(order.totalBottles).toLocaleString()} bottles</div>
    </div>
    ${order.customisationInstructions ? `<p><strong>Customisation Notes:</strong> ${escapeHtml(order.customisationInstructions)}</p>` : ''}
  `;

  if (!isValidEmailAddress(order.email)) {
    return {
      active: true,
      emailDispatched: false,
      message: 'Order saved in database, but recipient email format was invalid.',
    };
  }

  try {
    await Promise.all([
      ctx.transporter.sendMail({
        from: sanitizeHeaderValue(ctx.config.from),
        to: sanitizeHeaderValue(ctx.config.adminEmail, 120),
        subject: sanitizeHeaderValue(
          `[LAMPAYA Admin] New Custom Bottle Order ${order.orderId} (${Number(order.totalBottles)} bottles)`
        ),
        text: `New bottle order ${sanitizeHeaderValue(order.orderId, 40)} from ${sanitizeHeaderValue(order.businessName, 120)} (${Number(order.totalBottles)} bottles).`,
        html: wrapBrandedEmail(`New Bottle Order — ${order.orderId}`, detailsBlock),
      }),
      ctx.transporter.sendMail({
        from: sanitizeHeaderValue(ctx.config.from),
        to: sanitizeHeaderValue(order.email, 120),
        subject: sanitizeHeaderValue(
          `Order Received: ${order.orderId} — LAMPAYA Custom Packaged Water`
        ),
        text: `Dear ${sanitizeHeaderValue(order.contactPerson || order.businessName, 120)}, your LAMPAYA custom water bottle order ${sanitizeHeaderValue(order.orderId, 40)} (${Number(order.totalBottles)} bottles) has been received.`,
        html: wrapBrandedEmail(
          `Order Confirmation — ${order.orderId}`,
          `<p>Dear ${escapeHtml(order.contactPerson || order.businessName)},</p>
           <p>Thank you for ordering custom packaged drinking water bottles with <strong>LAMPAYA</strong>. Your order status is currently <strong>Order Received</strong>.</p>
           ${detailsBlock}
           <p>Track live delivery progress anytime on our website using Order ID <strong>${escapeHtml(order.orderId)}</strong> and your registered mobile number or email.</p>`
        ),
      }),
    ]);

    return {
      active: true,
      emailDispatched: true,
      message: 'Confirmation emails dispatched to LAMPAYA administration and customer.',
    };
  } catch (err) {
    console.error('[emailNotifier] New order email error:', err);
    return {
      active: true,
      emailDispatched: false,
      message: 'Order saved in database, but automated SMTP delivery failed.',
    };
  }
}

export async function notifyOrderStatusChanged(
  payload: OrderStatusNotificationPayload
): Promise<EmailDispatchResult> {
  const ctx = getMailerContext();
  if (!ctx) {
    return {
      active: false,
      emailDispatched: false,
      message: 'Order status updated in database (optional SMTP notifications inactive).',
    };
  }

  if (!isValidEmailAddress(payload.email)) {
    return {
      active: true,
      emailDispatched: false,
      message: 'Order status updated in database, but recipient email format was invalid.',
    };
  }

  try {
    await ctx.transporter.sendMail({
      from: sanitizeHeaderValue(ctx.config.from),
      to: sanitizeHeaderValue(payload.email, 120),
      subject: sanitizeHeaderValue(
        `Order ${payload.orderId} Update: ${payload.status} — LAMPAYA`
      ),
      text: `Hello ${sanitizeHeaderValue(payload.contactPerson || payload.businessName, 120)}, your LAMPAYA order ${sanitizeHeaderValue(payload.orderId, 40)} (${Number(payload.totalBottles)} bottles) is now: ${sanitizeHeaderValue(payload.status, 40)}. ${sanitizeHeaderValue(payload.statusNote || '', 300)}`,
      html: wrapBrandedEmail(
        `Order Status Update — ${payload.orderId}`,
        `<p>Dear ${escapeHtml(payload.contactPerson || payload.businessName)},</p>
         <p>Your custom water bottle order <strong>${escapeHtml(payload.orderId)}</strong> (${Number(payload.totalBottles).toLocaleString()} bottles) has been updated to:</p>
         <div style="display: inline-block; padding: 8px 14px; background: #fff7ed; border: 1px solid #fb923c; border-radius: 999px; color: #c2410c; font-weight: 700;">
           ${escapeHtml(payload.status)}
         </div>
         ${payload.statusNote ? `<p style="margin-top: 16px;"><strong>Update Note:</strong> ${escapeHtml(payload.statusNote)}</p>` : ''}
         <p style="margin-top: 16px;">You can view full progress anytime in the Order Tracker on our website.</p>`
      ),
    });

    return {
      active: true,
      emailDispatched: true,
      message: 'Status update email sent to customer.',
    };
  } catch (err) {
    console.error('[emailNotifier] Order status email error:', err);
    return {
      active: true,
      emailDispatched: false,
      message: 'Order status updated, but customer email failed.',
    };
  }
}

export async function notifyNewBooking(
  booking: BookingNotificationPayload
): Promise<EmailDispatchResult> {
  const ctx = getMailerContext();
  if (!ctx) {
    return {
      active: false,
      emailDispatched: false,
      message: 'Booking saved in database. Optional email notifications are inactive until SMTP credentials are configured.',
    };
  }

  if (!isValidEmailAddress(booking.email)) {
    return {
      active: true,
      emailDispatched: false,
      message: 'Booking saved in database, but recipient email format was invalid.',
    };
  }

  const mapsUrl =
    booking.hasCoordinates && Number.isFinite(booking.latitude) && Number.isFinite(booking.longitude)
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${Number(booking.latitude)},${Number(booking.longitude)}`)}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(booking.businessLocation || '')}`;

  const bookingBody = `
    <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
      <tr><td style="padding: 6px 0; color: #64748b;">Booking Ref</td><td style="padding: 6px 0; font-weight: 700;">${escapeHtml(booking.bookingId)}</td></tr>
      <tr><td style="padding: 6px 0; color: #64748b;">Client</td><td style="padding: 6px 0;">${escapeHtml(booking.fullName)}${booking.brandName ? ` (${escapeHtml(booking.brandName)})` : ''}</td></tr>
      <tr><td style="padding: 6px 0; color: #64748b;">Service</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(booking.service)}</td></tr>
      <tr><td style="padding: 6px 0; color: #64748b;">Preferred IST Slot</td><td style="padding: 6px 0; font-weight: 700;">${escapeHtml(booking.preferredDate)} at ${escapeHtml(booking.preferredTime)} IST</td></tr>
      <tr><td style="padding: 6px 0; color: #64748b;">Location</td><td style="padding: 6px 0;">${escapeHtml(booking.businessLocation)}</td></tr>
    </table>
    <p><a href="${escapeHtml(mapsUrl)}" style="color: #ea580c; font-weight: 700;">Open Business Location in Google Maps</a></p>
    <p><strong>Project Brief:</strong> ${escapeHtml(booking.projectDescription)}</p>
  `;

  try {
    await Promise.all([
      ctx.transporter.sendMail({
        from: sanitizeHeaderValue(ctx.config.from),
        to: sanitizeHeaderValue(ctx.config.adminEmail, 120),
        subject: sanitizeHeaderValue(
          `[LAMPAYA Booking] ${booking.bookingId} — ${booking.service} (${booking.fullName})`
        ),
        text: `New booking ${sanitizeHeaderValue(booking.bookingId, 40)} from ${sanitizeHeaderValue(booking.fullName, 100)} for ${sanitizeHeaderValue(booking.service, 100)} on ${sanitizeHeaderValue(booking.preferredDate, 20)} at ${sanitizeHeaderValue(booking.preferredTime, 10)} IST.`,
        html: wrapBrandedEmail(`New Consultation Booking — ${booking.bookingId}`, bookingBody),
      }),
      ctx.transporter.sendMail({
        from: sanitizeHeaderValue(ctx.config.from),
        to: sanitizeHeaderValue(booking.email, 120),
        subject: sanitizeHeaderValue(
          `Consultation Request Received (${booking.bookingId}) — LAMPAYA`
        ),
        text: `Dear ${sanitizeHeaderValue(booking.fullName, 100)}, we received your LAMPAYA consultation request ${sanitizeHeaderValue(booking.bookingId, 40)} for ${sanitizeHeaderValue(booking.service, 100)}.`,
        html: wrapBrandedEmail(
          `Consultation Received — ${booking.bookingId}`,
          `<p>Thank you for booking a consultation with <strong>LAMPAYA</strong>. Your preferred slot is pending confirmation from our team.</p>${bookingBody}`
        ),
      }),
    ]);

    return {
      active: true,
      emailDispatched: true,
      message: 'Booking emails dispatched to LAMPAYA team and customer.',
    };
  } catch (err) {
    console.error('[emailNotifier] New booking email error:', err);
    return {
      active: true,
      emailDispatched: false,
      message: 'Booking saved in database, but automated SMTP delivery failed.',
    };
  }
}
