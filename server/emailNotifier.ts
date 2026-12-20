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
  placeName?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  latitude?: number;
  longitude?: number;
  hasCoordinates?: boolean;
  locationSource?: 'geolocation' | 'manual';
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
  servicesEmail: string;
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
  const rawServicesEmail = (
    process.env.CONSULTATION_NOTIFICATION_EMAIL || 'lampaya.services@gmail.com'
  ).trim();
  return {
    host,
    port: Number.isFinite(port) && port > 0 ? port : 587,
    secure: port === 465,
    user,
    pass,
    from: (process.env.SMTP_FROM || 'LAMPAYA <lampayaofficial@gmail.com>').trim(),
    adminEmail: (process.env.ADMIN_NOTIFICATION_EMAIL || 'lampaya.admin@gmail.com').trim(),
    servicesEmail: isValidEmailAddress(rawServicesEmail)
      ? rawServicesEmail
      : 'lampaya.services@gmail.com',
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

function formatCurrentIstTimestamp(): string {
  try {
    const formatted = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
    return `${formatted} IST`;
  } catch {
    return `${new Date().toISOString()} UTC`;
  }
}

function buildBookingTableRow(label: string, valueHtml: string, isLast = false): string {
  const borderStyle = isLast ? '' : 'border-bottom: 1px solid #e2e8f0;';
  return `
    <tr>
      <td style="padding: 9px 12px; width: 36%; color: #64748b; font-size: 13px; vertical-align: top; ${borderStyle}">${escapeHtml(label)}</td>
      <td style="padding: 9px 12px; color: #0f172a; font-size: 13px; font-weight: 500; vertical-align: top; ${borderStyle}">${valueHtml}</td>
    </tr>
  `;
}

function buildBookingSectionHeader(indexLabel: string, title: string): string {
  return `
    <div style="margin: 22px 0 8px 0; font-size: 11px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: #ea580c;">
      ${escapeHtml(indexLabel)} · ${escapeHtml(title)}
    </div>
  `;
}

function buildSafeTelHref(phone: string): string | null {
  const cleaned = String(phone || '').replace(/[^\d+]/g, '');
  if (cleaned.replace(/\D/g, '').length < 8) return null;
  return `tel:${cleaned}`;
}

function buildSafeWhatsAppHref(phone: string, bookingId: string, fullName: string, service: string): string | null {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length < 10) return null;
  const waNumber = digits.length === 10 ? `91${digits}` : digits;
  const text = `Hello ${fullName}, thank you for booking a LAMPAYA consultation (${bookingId}) for ${service}.`;
  return `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
}

export async function notifyNewBooking(
  booking: BookingNotificationPayload
): Promise<EmailDispatchResult> {
  const ctx = getMailerContext();
  if (!ctx) {
    return {
      active: false,
      emailDispatched: false,
      message: 'Booking saved in database. Automated SMTP delivery to lampaya.services@gmail.com is inactive until SMTP credentials are configured.',
    };
  }

  if (!isValidEmailAddress(booking.email)) {
    return {
      active: true,
      emailDispatched: false,
      message: 'Booking saved in database, but recipient email format was invalid.',
    };
  }

  const submittedAtIst = formatCurrentIstTimestamp();
  const hasCoords =
    Boolean(booking.hasCoordinates) &&
    Number.isFinite(booking.latitude) &&
    Number.isFinite(booking.longitude);
  const coordsLabel = hasCoords
    ? `${Number(booking.latitude).toFixed(6)}, ${Number(booking.longitude).toFixed(6)}`
    : '';
  const mapsUrl = hasCoords
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${Number(booking.latitude)},${Number(booking.longitude)}`)}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(booking.businessLocation || '')}`;
  const locationSourceLabel =
    booking.locationSource === 'geolocation' ? 'GPS Coordinates (Auto-detected)' : 'Manual Address Entry';
  const cityStatePin = [booking.city, booking.state, booking.pinCode].filter(Boolean).join(', ');
  const telHref = buildSafeTelHref(booking.phone);
  const waHref = buildSafeWhatsAppHref(booking.phone, booking.bookingId, booking.fullName, booking.service);
  const clientNameLine = booking.brandName
    ? `${booking.fullName} — ${booking.brandName}`
    : booking.fullName;

  const companyEmailHtml = `
    <div style="background: #fff7ed; border: 1px solid #fed7aa; border-radius: 12px; padding: 14px 16px; margin-bottom: 18px;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="vertical-align: top;">
            <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #9a3412;">Consultation Reference</div>
            <div style="font-size: 18px; font-weight: 800; color: #0f172a; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; margin-top: 2px;">${escapeHtml(booking.bookingId)}</div>
          </td>
          <td style="text-align: right; vertical-align: top;">
            <span style="display: inline-block; padding: 5px 11px; background: #0f172a; color: #fbbf24; border-radius: 999px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em;">Pending Confirmation</span>
            <div style="font-size: 11px; color: #7c2d12; margin-top: 6px;">Received: ${escapeHtml(submittedAtIst)}</div>
          </td>
        </tr>
      </table>
    </div>

    ${buildBookingSectionHeader('01', 'Client & Contact Details')}
    <table style="width: 100%; border-collapse: collapse; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      ${buildBookingTableRow('Full Name', `<strong>${escapeHtml(booking.fullName)}</strong>`)}
      ${buildBookingTableRow('Business / Brand', booking.brandName ? escapeHtml(booking.brandName) : '<span style="color:#94a3b8;">Not provided</span>')}
      ${buildBookingTableRow('Email Address', `<a href="mailto:${escapeHtml(booking.email)}" style="color: #ea580c; text-decoration: none; font-weight: 600;">${escapeHtml(booking.email)}</a>`)}
      ${buildBookingTableRow(
        'Phone / WhatsApp',
        telHref
          ? `<a href="${escapeHtml(telHref)}" style="color: #0f172a; text-decoration: none; font-weight: 600;">${escapeHtml(booking.phone)}</a>`
          : escapeHtml(booking.phone),
        true
      )}
    </table>

    ${buildBookingSectionHeader('02', 'Consultation Request & Schedule')}
    <table style="width: 100%; border-collapse: collapse; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      ${buildBookingTableRow('Service Requested', `<strong style="color: #ea580c;">${escapeHtml(booking.service)}</strong>`)}
      ${buildBookingTableRow('Preferred Date', `<strong>${escapeHtml(booking.preferredDate)}</strong>`)}
      ${buildBookingTableRow('Preferred Time (IST)', `<strong>${escapeHtml(booking.preferredTime)} IST</strong>`, true)}
    </table>

    ${buildBookingSectionHeader('03', 'Business Location Details')}
    <table style="width: 100%; border-collapse: collapse; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      ${buildBookingTableRow('Full Address', escapeHtml(booking.businessLocation))}
      ${booking.placeName ? buildBookingTableRow('Place / Landmark', escapeHtml(booking.placeName)) : ''}
      ${buildBookingTableRow('City / State / PIN', cityStatePin ? escapeHtml(cityStatePin) : '<span style="color:#94a3b8;">Not specified</span>')}
      ${buildBookingTableRow('Location Source', escapeHtml(locationSourceLabel), !hasCoords)}
      ${hasCoords ? buildBookingTableRow('GPS Coordinates', `<span style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace;">${escapeHtml(coordsLabel)}</span>`, true) : ''}
    </table>

    ${buildBookingSectionHeader('04', 'Project Brief & Requirements')}
    <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #f97316; border-radius: 8px; padding: 14px 16px; font-size: 13px; color: #1e293b; white-space: pre-wrap; line-height: 1.65;">${escapeHtml(booking.projectDescription)}</div>

    <div style="margin-top: 22px; padding-top: 16px; border-top: 1px solid #e2e8f0;">
      <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b; margin-bottom: 10px;">Quick Actions for LAMPAYA Team</div>
      <a href="mailto:${escapeHtml(booking.email)}?subject=${escapeHtml(encodeURIComponent(`Re: LAMPAYA Consultation ${booking.bookingId} — ${booking.service}`))}" style="display: inline-block; margin: 0 8px 8px 0; padding: 9px 14px; background: #0f172a; color: #ffffff; text-decoration: none; border-radius: 8px; font-size: 12px; font-weight: 700;">Reply to Client</a>
      ${telHref ? `<a href="${escapeHtml(telHref)}" style="display: inline-block; margin: 0 8px 8px 0; padding: 9px 14px; background: #ea580c; color: #ffffff; text-decoration: none; border-radius: 8px; font-size: 12px; font-weight: 700;">Call Client</a>` : ''}
      ${waHref ? `<a href="${escapeHtml(waHref)}" style="display: inline-block; margin: 0 8px 8px 0; padding: 9px 14px; background: #059669; color: #ffffff; text-decoration: none; border-radius: 8px; font-size: 12px; font-weight: 700;">WhatsApp Client</a>` : ''}
      <a href="${escapeHtml(mapsUrl)}" style="display: inline-block; margin: 0 0 8px 0; padding: 9px 14px; background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; text-decoration: none; border-radius: 8px; font-size: 12px; font-weight: 700;">Open Google Maps</a>
    </div>
  `;

  const companyEmailText = [
    `LAMPAYA — NEW CONSULTATION BOOKING`,
    `========================================`,
    `Booking Reference : ${sanitizeHeaderValue(booking.bookingId, 40)}`,
    `Status            : Pending Confirmation`,
    `Submitted At      : ${submittedAtIst}`,
    ``,
    `01. CLIENT & CONTACT DETAILS`,
    `----------------------------------------`,
    `Full Name         : ${sanitizeHeaderValue(booking.fullName, 100)}`,
    `Business / Brand  : ${sanitizeHeaderValue(booking.brandName || 'Not provided', 120)}`,
    `Email Address     : ${sanitizeHeaderValue(booking.email, 120)}`,
    `Phone / WhatsApp  : ${sanitizeHeaderValue(booking.phone, 20)}`,
    ``,
    `02. CONSULTATION REQUEST & SCHEDULE`,
    `----------------------------------------`,
    `Service Requested : ${sanitizeHeaderValue(booking.service, 100)}`,
    `Preferred Date    : ${sanitizeHeaderValue(booking.preferredDate, 20)}`,
    `Preferred Time    : ${sanitizeHeaderValue(booking.preferredTime, 10)} IST`,
    ``,
    `03. BUSINESS LOCATION DETAILS`,
    `----------------------------------------`,
    `Address           : ${sanitizeHeaderValue(booking.businessLocation, 250)}`,
    ...(booking.placeName ? [`Place / Landmark  : ${sanitizeHeaderValue(booking.placeName, 140)}`] : []),
    `City / State / PIN: ${sanitizeHeaderValue(cityStatePin || 'Not specified', 180)}`,
    `Location Source   : ${locationSourceLabel}`,
    ...(hasCoords ? [`GPS Coordinates   : ${coordsLabel}`] : []),
    `Google Maps Link  : ${mapsUrl}`,
    ``,
    `04. PROJECT BRIEF & REQUIREMENTS`,
    `----------------------------------------`,
    String(booking.projectDescription || '').trim().slice(0, 1500),
    ``,
    `Reply directly to this email to respond to ${sanitizeHeaderValue(booking.fullName, 100)}.`,
  ].join('\n');

  const customerSummaryHtml = `
    <p>Dear ${escapeHtml(booking.fullName)},</p>
    <p>Thank you for booking a consultation with <strong>LAMPAYA</strong>. Our team has received your request and will reach out to confirm your slot.</p>
    <table style="width: 100%; border-collapse: collapse; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; margin: 16px 0;">
      ${buildBookingTableRow('Booking Reference', `<strong>${escapeHtml(booking.bookingId)}</strong>`)}
      ${buildBookingTableRow('Service Requested', `<strong style="color: #ea580c;">${escapeHtml(booking.service)}</strong>`)}
      ${buildBookingTableRow('Preferred Slot (IST)', `${escapeHtml(booking.preferredDate)} at ${escapeHtml(booking.preferredTime)} IST`)}
      ${buildBookingTableRow('Location', escapeHtml(booking.businessLocation), true)}
    </table>
    <p style="font-size: 13px; color: #475569;"><strong>Your Project Brief:</strong><br/>${escapeHtml(booking.projectDescription)}</p>
    <p style="font-size: 13px; color: #64748b;">Need to update your request? Reply to <a href="mailto:${escapeHtml(ctx.config.servicesEmail)}" style="color: #ea580c;">${escapeHtml(ctx.config.servicesEmail)}</a> and mention reference <strong>${escapeHtml(booking.bookingId)}</strong>.</p>
  `;

  try {
    await Promise.all([
      ctx.transporter.sendMail({
        from: sanitizeHeaderValue(ctx.config.from),
        to: sanitizeHeaderValue(ctx.config.servicesEmail, 120),
        replyTo: sanitizeHeaderValue(booking.email, 120),
        subject: sanitizeHeaderValue(
          `[LAMPAYA Consultation] ${booking.service} | ${clientNameLine} | Ref: ${booking.bookingId}`
        ),
        text: companyEmailText,
        html: wrapBrandedEmail(`New Consultation Booking — ${booking.service}`, companyEmailHtml),
      }),
      ctx.transporter.sendMail({
        from: sanitizeHeaderValue(ctx.config.from),
        to: sanitizeHeaderValue(booking.email, 120),
        replyTo: sanitizeHeaderValue(ctx.config.servicesEmail, 120),
        subject: sanitizeHeaderValue(
          `Consultation Request Received (${booking.bookingId}) — LAMPAYA`
        ),
        text: `Dear ${sanitizeHeaderValue(booking.fullName, 100)}, we received your LAMPAYA consultation request (${sanitizeHeaderValue(booking.bookingId, 40)}) for ${sanitizeHeaderValue(booking.service, 100)}. Preferred slot: ${sanitizeHeaderValue(booking.preferredDate, 20)} at ${sanitizeHeaderValue(booking.preferredTime, 10)} IST. Our team at ${ctx.config.servicesEmail} will confirm shortly.`,
        html: wrapBrandedEmail(
          `Consultation Received — ${booking.bookingId}`,
          customerSummaryHtml
        ),
      }),
    ]);

    return {
      active: true,
      emailDispatched: true,
      message: `Consultation details systematically emailed to ${ctx.config.servicesEmail} and confirmation sent to client.`,
    };
  } catch (err) {
    console.error('[emailNotifier] New booking email error:', err);
    return {
      active: true,
      emailDispatched: false,
      message: `Booking saved in database, but automated SMTP delivery to ${ctx.config.servicesEmail} failed.`,
    };
  }
}
