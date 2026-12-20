import type { Request } from 'express';

export interface RouteSeoMeta {
  title: string;
  description: string;
  robots: 'index, follow' | 'noindex, nofollow';
  indexable: boolean;
  priority: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
}

export const SITE_NAME = 'LAMPAYA';
export const SITE_TAGLINE = 'Where Brands Find Their Light.';
export const SITE_LOGO_PATH = '/assets/aistudio/lampaya_logo_without_name_c23e8ede.png';
export const SITE_SHARE_IMAGE_PATH = '/assets/aistudio/where_brands_find_their_light__1__82bce477.png';
export const OFFICIAL_EMAIL = 'lampayaofficial@gmail.com';
export const OFFICIAL_PHONE = '+91-63945-09536';

// Clean, canonical official profile URLs (no tracking query parameters)
export const VERIFIED_SOCIAL_PROFILES: readonly string[] = [
  'https://www.instagram.com/lampaya_official',
  'https://www.linkedin.com/company/lampaya/',
  'https://youtube.com/@insideindiafiles',
];

export const ROUTE_SEO: Record<string, RouteSeoMeta> = {
  '/': {
    title: 'LAMPAYA | Creative Brand-Building & Digital Experiences',
    description:
      'Where Brands Find Their Light. LAMPAYA creates brand identities, 3D websites, customised products, and memorable events for businesses across India.',
    robots: 'index, follow',
    indexable: true,
    priority: '1.0',
    changefreq: 'weekly',
  },
  '/about': {
    title: 'About Us – LAMPAYA Brand Journey',
    description:
      'Discover the LAMPAYA journey from a single creative vision to a Pan-India brand-building studio spanning custom products, digital experiences, and events.',
    robots: 'index, follow',
    indexable: true,
    priority: '0.8',
    changefreq: 'monthly',
  },
  '/explore': {
    title: 'Explore Brand & Digital Services – LAMPAYA',
    description:
      "Discover LAMPAYA's branding, 3D web development, customised water bottles, event management, and consultation services across India.",
    robots: 'index, follow',
    indexable: true,
    priority: '0.9',
    changefreq: 'weekly',
  },
  '/customised-bottles': {
    title: 'Customised Water Bottles – LAMPAYA',
    description:
      'Design branded 250ml, 500ml, and 1000ml customised water bottles with your logo and fast Pan-India delivery from LAMPAYA.',
    robots: 'index, follow',
    indexable: true,
    priority: '0.9',
    changefreq: 'weekly',
  },
  '/login': {
    title: 'Customer Login – LAMPAYA',
    description: 'Sign in to your LAMPAYA customer account to manage orders and track live deliveries.',
    robots: 'noindex, nofollow',
    indexable: false,
    priority: '0.1',
    changefreq: 'monthly',
  },
  '/register': {
    title: 'Create Account – LAMPAYA',
    description: 'Create a LAMPAYA business account to place customised product orders and track shipments.',
    robots: 'noindex, nofollow',
    indexable: false,
    priority: '0.1',
    changefreq: 'monthly',
  },
  '/dashboard': {
    title: 'Customer Dashboard – LAMPAYA',
    description: 'Manage your LAMPAYA orders, delivery details, and brand requests.',
    robots: 'noindex, nofollow',
    indexable: false,
    priority: '0.1',
    changefreq: 'monthly',
  },
};

export function normalizeCanonicalPath(pathname: string): string {
  const clean = pathname.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  if (clean === '/about-us') return '/about';
  if (clean === '/order-now') return '/explore';
  if (ROUTE_SEO[clean]) return clean;
  return '/';
}

function sanitizeOrigin(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return null;
  }
}

export function resolveSiteOrigin(req: Request): string {
  const configuredPublic = sanitizeOrigin(process.env.SITE_PUBLIC_URL);
  if (configuredPublic) return configuredPublic;

  const configuredApp = sanitizeOrigin(process.env.APP_URL);
  if (configuredApp) return configuredApp;

  const rawHost = String(req.get('host') || '').trim();
  const safeHost = /^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(rawHost) ? rawHost : 'localhost:3000';
  const proto = req.protocol === 'https' ? 'https' : 'http';
  return `${proto}://${safeHost}`;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates the single authoritative Schema.org @graph linking LAMPAYA (Organization),
 * Alok Chaturvedi (Person / Founder), and WebSite using clean @id references.
 */
export function buildSchemaOrgGraph(origin: string): string {
  const orgId = `${origin}/#organization`;
  const founderId = `${origin}/#founder`;
  const websiteId = `${origin}/#website`;
  const logoUrl = `${origin}${SITE_LOGO_PATH}`;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': orgId,
        name: SITE_NAME,
        alternateName: 'LAMPAYA Creative Brand-Building',
        url: `${origin}/`,
        logo: {
          '@type': 'ImageObject',
          '@id': `${origin}/#logo`,
          url: logoUrl,
          contentUrl: logoUrl,
          caption: SITE_NAME,
        },
        image: logoUrl,
        slogan: SITE_TAGLINE,
        description:
          'Where Brands Find Their Light. LAMPAYA creates brand identities, 3D websites, customised products, and memorable events for businesses across India.',
        email: OFFICIAL_EMAIL,
        telephone: OFFICIAL_PHONE,
        founder: {
          '@id': founderId,
        },
        areaServed: {
          '@type': 'Country',
          name: 'India',
        },
        location: [
          {
            '@type': 'Place',
            name: 'LAMPAYA Varanasi',
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'Varanasi',
              addressRegion: 'Uttar Pradesh',
              addressCountry: 'IN',
            },
          },
          {
            '@type': 'Place',
            name: 'LAMPAYA Lucknow',
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'Lucknow',
              addressRegion: 'Uttar Pradesh',
              addressCountry: 'IN',
            },
          },
          {
            '@type': 'Place',
            name: 'LAMPAYA Prayagraj',
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'Prayagraj',
              addressRegion: 'Uttar Pradesh',
              addressCountry: 'IN',
            },
          },
        ],
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'customer service',
            telephone: OFFICIAL_PHONE,
            email: OFFICIAL_EMAIL,
            areaServed: 'IN',
            availableLanguage: ['English', 'Hindi'],
          },
        ],
        sameAs: [...VERIFIED_SOCIAL_PROFILES],
      },
      {
        '@type': 'Person',
        '@id': founderId,
        name: 'Alok Chaturvedi',
        jobTitle: 'Founder',
        description: 'Founder of LAMPAYA.',
        worksFor: {
          '@id': orgId,
        },
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: `${origin}/`,
        name: SITE_NAME,
        description:
          'Where Brands Find Their Light. LAMPAYA creates brand identities, 3D websites, customised products, and memorable events for businesses across India.',
        publisher: {
          '@id': orgId,
        },
        inLanguage: 'en-IN',
      },
    ],
  };

  // Prevent accidental closing script tag sequences
  return JSON.stringify(schema).replace(/</g, '\\u003c');
}

export function buildRobotsTxt(origin: string): string {
  return [
    'User-agent: *',
    'Allow: /',
    'Allow: /about',
    'Allow: /explore',
    'Allow: /customised-bottles',
    'Disallow: /dashboard',
    'Disallow: /login',
    'Disallow: /register',
    'Disallow: /api/',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n');
}

export function buildSitemapXml(origin: string): string {
  const lastMod = new Date().toISOString().split('T')[0];
  const entries = Object.entries(ROUTE_SEO)
    .filter(([, meta]) => meta.indexable)
    .map(([routePath, meta]) => {
      const loc = routePath === '/' ? `${origin}/` : `${origin}${routePath}`;
      return [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${lastMod}</lastmod>`,
        `    <changefreq>${meta.changefreq}</changefreq>`,
        `    <priority>${meta.priority}</priority>`,
        '  </url>',
      ].join('\n');
    });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
}

/**
 * Injects route-accurate SEO metadata, canonical URL, Open Graph / Twitter cards,
 * optional Google Search Console verification tag, and single Schema.org JSON-LD graph
 * without adding any visible elements to the page body.
 */
export function injectSeoIntoHtml(html: string, origin: string, rawPathname: string): string {
  const canonicalPath = normalizeCanonicalPath(rawPathname);
  const meta = ROUTE_SEO[canonicalPath] || ROUTE_SEO['/'];
  const canonicalUrl = canonicalPath === '/' ? `${origin}/` : `${origin}${canonicalPath}`;
  const shareImageUrl = `${origin}${SITE_SHARE_IMAGE_PATH}`;

  const safeTitle = escapeHtmlAttr(meta.title);
  const safeDesc = escapeHtmlAttr(meta.description);
  const safeCanonical = escapeHtmlAttr(canonicalUrl);
  const safeImage = escapeHtmlAttr(shareImageUrl);
  const safeRobots = escapeHtmlAttr(meta.robots);

  const verificationToken = String(process.env.GOOGLE_SITE_VERIFICATION || '').trim();
  const verificationMeta =
    verificationToken && /^[A-Za-z0-9_-]{10,128}$/.test(verificationToken)
      ? `    <meta name="google-site-verification" content="${escapeHtmlAttr(verificationToken)}" />\n`
      : '';

  const seoHeadBlock = [
    `<title>${safeTitle}</title>`,
    `    <meta name="description" content="${safeDesc}" />`,
    `    <meta name="robots" content="${safeRobots}" />`,
    `    <link rel="canonical" href="${safeCanonical}" />`,
    `    <meta property="og:type" content="website" />`,
    `    <meta property="og:site_name" content="${SITE_NAME}" />`,
    `    <meta property="og:locale" content="en_IN" />`,
    `    <meta property="og:title" content="${safeTitle}" />`,
    `    <meta property="og:description" content="${safeDesc}" />`,
    `    <meta property="og:url" content="${safeCanonical}" />`,
    `    <meta property="og:image" content="${safeImage}" />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:title" content="${safeTitle}" />`,
    `    <meta name="twitter:description" content="${safeDesc}" />`,
    `    <meta name="twitter:image" content="${safeImage}" />`,
    `${verificationMeta}    <script type="application/ld+json" id="lampaya-schema-org">${buildSchemaOrgGraph(origin)}</script>`,
  ].join('\n');

  const markerRegex = /<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/;
  if (markerRegex.test(html)) {
    return html.replace(markerRegex, `<!-- SEO:START -->\n    ${seoHeadBlock}\n    <!-- SEO:END -->`);
  }
  return html;
}
