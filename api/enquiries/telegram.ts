interface MinimalRequest {
  method?: string;
  body?: unknown;
  ip?: string;
  headers?: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

interface MinimalResponse {
  status: (code: number) => MinimalResponse;
  json: (body: unknown) => unknown;
  setHeader?: (name: string, value: string) => unknown;
}

// Lightweight per-IP rate limiter for public enquiry forwarding
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 10;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  if (rateBuckets.size > 1000) {
    for (const [key, entry] of rateBuckets.entries()) {
      if (entry.resetAt <= now) {
        rateBuckets.delete(key);
      }
    }
  }

  const current = rateBuckets.get(clientKey);
  if (!current || current.resetAt <= now) {
    rateBuckets.set(clientKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }

  if (current.count >= RATE_MAX_REQUESTS) {
    return false;
  }

  current.count += 1;
  return true;
}

function sanitizeLine(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

function sanitizeMultiline(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r\n/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function isIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function formatReadableEventDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12, 0, 0));
  return date.toLocaleDateString('en-NG', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function isDateWithin48Hours(isoDate: string): boolean {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return false;
  const eventStart = new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0, 0).getTime();
  const diffMs = eventStart - Date.now();
  return diffMs <= 48 * 60 * 60 * 1000 && diffMs >= -24 * 60 * 60 * 1000;
}

export function buildWhatsAppReplyUrl(phone: string): string | null {
  let digits = phone.replace(/\D/g, '');
  if (!digits) return null;

  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length >= 10) {
    digits = `234${digits.slice(1)}`;
  } else if (digits.length === 10 && /^[789]/.test(digits)) {
    digits = `234${digits}`;
  }

  if (!/^\d{10,15}$/.test(digits)) {
    return null;
  }

  return `https://wa.me/${digits}`;
}

export interface ParsedEnquiryPayload {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  eventDate: string;
  deliveryArea: string;
  equipment: string[];
  notes: string;
  isUrgent: boolean;
}

function parseEnquiryPayload(body: unknown): ParsedEnquiryPayload | null {
  const parsed =
    typeof body === 'string'
      ? (() => {
          try {
            return JSON.parse(body);
          } catch {
            return null;
          }
        })()
      : body;

  if (!parsed || typeof parsed !== 'object') return null;
  const raw = parsed as Record<string, unknown>;

  const id = sanitizeLine(raw.id, 40) || `PP-${Date.now().toString(36).toUpperCase()}`;
  const fullName = sanitizeLine(raw.fullName, 120);
  const phone = sanitizeLine(raw.phone, 40);
  const email = sanitizeLine(raw.email, 160);
  const eventDate = sanitizeLine(raw.eventDate, 20);
  const deliveryArea = sanitizeLine(raw.deliveryArea, 80);
  const notes = sanitizeMultiline(raw.notes, 2000);
  const manualUrgent = raw.isUrgent === true;

  if (fullName.length < 2) return null;
  if (phone.replace(/\D/g, '').length < 7) return null;
  if (!isIsoDate(eventDate)) return null;
  if (!deliveryArea) return null;

  if (!Array.isArray(raw.equipment) || raw.equipment.length === 0) return null;
  const equipment = raw.equipment
    .slice(0, 10)
    .map((item) => sanitizeLine(item, 80))
    .filter(Boolean);
  if (equipment.length === 0) return null;

  const isUrgent = manualUrgent || isDateWithin48Hours(eventDate);

  return {
    id,
    fullName,
    phone,
    email,
    eventDate,
    deliveryArea,
    equipment,
    notes,
    isUrgent,
  };
}

export function formatTelegramDispatchBriefHtml(enquiry: ParsedEnquiryPayload): string {
  const statusLabel = enquiry.isUrgent ? '🔴 URGENT (Under 48h)' : '🟢 STANDARD';
  const emailDisplay = enquiry.email ? escapeHtml(enquiry.email) : 'Not provided';

  const inventoryLines: string[] = enquiry.equipment.map((item) => `• ${escapeHtml(item)}`);
  if (enquiry.notes) {
    inventoryLines.push('', 'Notes &amp; Quantities:', escapeHtml(enquiry.notes));
  }

  return [
    '<b>PARTYPLUS RENTALS — DISPATCH BRIEF</b>',
    `<b>Ref:</b> <code>${escapeHtml(enquiry.id)}</code>  |  <b>Status:</b> ${statusLabel}`,
    '',
    '<b>CLIENT DETAILS</b>',
    `Name: ${escapeHtml(enquiry.fullName)}`,
    `Phone / WhatsApp: <code>${escapeHtml(enquiry.phone)}</code>`,
    `Email: ${emailDisplay}`,
    '',
    '<b>EVENT LOGISTICS</b>',
    `Event Date: ${escapeHtml(formatReadableEventDate(enquiry.eventDate))}`,
    `Location: ${escapeHtml(enquiry.deliveryArea)}, Benin City`,
    '',
    '<b>REQUESTED INVENTORY</b>',
    `<blockquote>${inventoryLines.join('\n')}</blockquote>`,
    '',
    '<i>Action: Verify stock and confirm delivery window with client.</i>',
  ].join('\n');
}

export interface TelegramDispatchResult {
  httpStatus: number;
  body: {
    ok: boolean;
    forwarded: boolean;
    isUrgent?: boolean;
    reason?: string;
    description?: string;
  };
}

function getClientKey(req: MinimalRequest): string {
  const forwardedFor = req.headers?.['x-forwarded-for'];
  if (typeof forwardedFor === 'string' && forwardedFor.trim()) {
    return forwardedFor.split(',')[0].trim();
  }
  if (Array.isArray(forwardedFor) && forwardedFor[0]) {
    return forwardedFor[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

export async function dispatchTelegramEnquiry(
  body: unknown,
  clientKey: string
): Promise<TelegramDispatchResult> {
  if (!checkRateLimit(clientKey)) {
    return {
      httpStatus: 429,
      body: {
        ok: false,
        forwarded: false,
        reason: 'rate_limited',
        description: 'Too many requests. Please wait a few minutes and try again.',
      },
    };
  }

  const enquiry = parseEnquiryPayload(body);
  if (!enquiry) {
    return {
      httpStatus: 400,
      body: {
        ok: false,
        forwarded: false,
        reason: 'invalid_payload',
        description: 'Missing or invalid booking details.',
      },
    };
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (
    !botToken ||
    !chatId ||
    !/^\d+:[A-Za-z0-9_-]+$/.test(botToken) ||
    !/^-?\d+$/.test(chatId)
  ) {
    return {
      httpStatus: 503,
      body: {
        ok: false,
        forwarded: false,
        reason: 'not_configured',
        description: 'TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not configured on the server.',
      },
    };
  }

  const messageHtml = formatTelegramDispatchBriefHtml(enquiry);
  const whatsappUrl = buildWhatsAppReplyUrl(enquiry.phone);

  const sendMessagePayload: Record<string, unknown> = {
    chat_id: chatId,
    text: messageHtml,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
  };

  if (whatsappUrl) {
    sendMessagePayload.reply_markup = {
      inline_keyboard: [[{ text: '💬 Reply via WhatsApp', url: whatsappUrl }]],
    };
  }

  // Strictly calls Telegram sendMessage only (never getUpdates or setWebhook)
  const endpoint = `https://api.telegram.org/bot${botToken}/sendMessage`;

  try {
    const telegramResponse = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(sendMessagePayload),
      signal: AbortSignal.timeout(10000),
    });

    const payload = (await telegramResponse.json().catch(() => null)) as {
      ok?: boolean;
      description?: string;
    } | null;

    if (!telegramResponse.ok || !payload?.ok) {
      const safeDescription =
        typeof payload?.description === 'string'
          ? payload.description.replace(botToken, '[REDACTED]').slice(0, 200)
          : `Telegram API HTTP ${telegramResponse.status}`;

      return {
        httpStatus: 502,
        body: {
          ok: false,
          forwarded: false,
          reason: 'delivery_failed',
          description: safeDescription,
        },
      };
    }

    return {
      httpStatus: 200,
      body: {
        ok: true,
        forwarded: true,
        isUrgent: enquiry.isUrgent,
        description: 'Forwarded to Telegram',
      },
    };
  } catch {
    return {
      httpStatus: 502,
      body: {
        ok: false,
        forwarded: false,
        reason: 'network_error',
        description: 'Network error contacting Telegram API.',
      },
    };
  }
}

// Vercel Serverless Function handler for POST /api/enquiries/telegram
export default async function handler(req: MinimalRequest, res: MinimalResponse) {
  if (req.method !== 'POST') {
    res.setHeader?.('Allow', 'POST');
    res.status(405).json({
      ok: false,
      forwarded: false,
      reason: 'method_not_allowed',
      description: 'Method not allowed. Use POST.',
    });
    return;
  }

  const result = await dispatchTelegramEnquiry(req.body, getClientKey(req));
  res.status(result.httpStatus).json(result.body);
}
