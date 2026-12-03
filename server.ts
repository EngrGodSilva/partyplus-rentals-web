import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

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
  const now = Date.now();
  const diffMs = eventStart - now;
  return diffMs <= 48 * 60 * 60 * 1000 && diffMs >= -24 * 60 * 60 * 1000;
}

interface ParsedEnquiryPayload {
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
  if (!body || typeof body !== 'object') return null;
  const raw = body as Record<string, unknown>;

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

function formatTelegramMessage(enquiry: ParsedEnquiryPayload): string {
  const lines: string[] = [];

  if (enquiry.isUrgent) {
    lines.push('🚨 URGENT BOOKING — EVENT LESS THAN 48 HOURS AWAY 🚨', '');
  }

  lines.push(
    'PartyPlus Rentals — New Website Booking Enquiry',
    `Reference: ${enquiry.id}`,
    '----------------------------------------',
    `Customer Name: ${enquiry.fullName}`,
    `Phone / WhatsApp: ${enquiry.phone}`
  );

  if (enquiry.email) {
    lines.push(`Email: ${enquiry.email}`);
  }

  lines.push(
    '',
    `Event Date: ${formatReadableEventDate(enquiry.eventDate)} (${enquiry.eventDate})`,
    `Location: ${enquiry.deliveryArea}, Benin City`,
    `Urgent Booking Flag: ${enquiry.isUrgent ? 'YES — Urgent (< 48 Hours)' : 'No (Standard Booking)'}`,
    '',
    'Selected Equipment / Package:',
    ...enquiry.equipment.map((item) => `• ${item}`)
  );

  lines.push(
    '',
    'Additional Notes & Quantities:',
    enquiry.notes || 'None provided',
    '',
    'Action: Please review stock and confirm delivery schedule manually via driver coordination.'
  );

  return lines.join('\n');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  // Outgoing Telegram Bot API sendMessage proxy (never calls getUpdates or setWebhook)
  app.post('/api/enquiries/telegram', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        ok: false,
        forwarded: false,
        reason: 'rate_limited',
      });
      return;
    }

    const enquiry = parseEnquiryPayload(req.body);
    if (!enquiry) {
      res.status(400).json({
        ok: false,
        forwarded: false,
        reason: 'invalid_payload',
      });
      return;
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
    const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

    if (
      !botToken ||
      !chatId ||
      !/^\d+:[A-Za-z0-9_-]+$/.test(botToken) ||
      !/^-?\d+$/.test(chatId)
    ) {
      res.status(503).json({
        ok: false,
        forwarded: false,
        reason: 'not_configured',
      });
      return;
    }

    const messageText = formatTelegramMessage(enquiry);
    const endpoint = `https://api.telegram.org/bot${botToken}/sendMessage`;

    try {
      const telegramResponse = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: messageText,
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(10000),
      });

      const payload = (await telegramResponse.json().catch(() => null)) as {
        ok?: boolean;
      } | null;

      if (!telegramResponse.ok || !payload?.ok) {
        res.status(502).json({
          ok: false,
          forwarded: false,
          reason: 'delivery_failed',
        });
        return;
      }

      res.status(200).json({
        ok: true,
        forwarded: true,
        isUrgent: enquiry.isUrgent,
      });
    } catch {
      res.status(502).json({
        ok: false,
        forwarded: false,
        reason: 'network_error',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PartyPlus Rentals server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err instanceof Error ? err.message : 'Unknown error');
  process.exit(1);
});
