import { useEffect, useId, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  MessageCircle,
  Phone,
  RefreshCw,
  Send,
} from 'lucide-react';
import {
  DELIVERY_AREA_OPTIONS,
  EQUIPMENT_OPTIONS,
  type DeliveryAreaOption,
  type EquipmentOption,
} from '../data/partyplus';
import {
  createBookingRecord,
  formatEquipmentDetailsForDb,
  generateReferenceCode,
  type EnquiryRecord,
} from '../data/dashboardStore';

export type EnquirySubmission = EnquiryRecord;

interface EnquiryFormProps {
  initialEquipment?: EquipmentOption[];
  initialArea?: DeliveryAreaOption | '';
  initialNotes?: string;
  prefillVersion?: number;
  compact?: boolean;
  onCloseModal?: () => void;
  onClearPrefill?: () => void;
  onUrgentChange?: (isUrgent: boolean) => void;
  onEnquiryCreated?: (record: EnquiryRecord) => void;
  onTrackBooking?: (referenceCode: string) => void;
}

interface FormErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  eventDate?: string;
  deliveryArea?: string;
  equipment?: string;
}

function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatReadableDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-NG', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function isEventWithin48Hours(isoDate: string): boolean {
  if (!isoDate) return false;
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return false;
  const eventStart = new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0, 0).getTime();
  const diffMs = eventStart - Date.now();
  return diffMs <= 48 * 60 * 60 * 1000 && diffMs >= -24 * 60 * 60 * 1000;
}

function getWeekendCutoffStatus(isoDate: string, notesText: string): {
  isSaturday: boolean;
  isFriday: boolean;
  hasFridayNightKeywords: boolean;
  isHighlighted: boolean;
} {
  let isSaturday = false;
  let isFriday = false;

  if (isoDate) {
    const parts = isoDate.split('-').map(Number);
    if (parts.length === 3 && !parts.some(Number.isNaN)) {
      const dayOfWeek = new Date(parts[0], parts[1] - 1, parts[2]).getDay();
      isFriday = dayOfWeek === 5;
      isSaturday = dayOfWeek === 6;
    }
  }

  const lowerNotes = notesText.toLowerCase();
  const hasFridayNightKeywords =
    lowerNotes.includes('friday night') ||
    lowerNotes.includes('friday evening') ||
    (lowerNotes.includes('friday') && lowerNotes.includes('night'));

  return {
    isSaturday,
    isFriday,
    hasFridayNightKeywords,
    isHighlighted: isSaturday || isFriday || hasFridayNightKeywords,
  };
}

const DEFAULT_TELEGRAM_BOT_TOKEN = '9286822076:AAGMMwqRXlfSbaSjK35qoOJJAYHTRlG1rnI';
const DEFAULT_TELEGRAM_CHAT_ID = '7196285542';

function resolveTelegramConfig(): { botToken: string; chatId: string } {
  const envToken =
    typeof import.meta.env.VITE_TELEGRAM_BOT_TOKEN === 'string'
      ? import.meta.env.VITE_TELEGRAM_BOT_TOKEN.trim().replace(/^['"]+|['"]+$/g, '').trim()
      : '';
  const envChatId =
    typeof import.meta.env.VITE_TELEGRAM_CHAT_ID === 'string'
      ? import.meta.env.VITE_TELEGRAM_CHAT_ID.trim().replace(/^['"]+|['"]+$/g, '').trim()
      : '';

  return {
    botToken: envToken || DEFAULT_TELEGRAM_BOT_TOKEN,
    chatId: envChatId || DEFAULT_TELEGRAM_CHAT_ID,
  };
}

function escapeTelegramHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildWhatsAppReplyUrl(phone: string): string | null {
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

function formatTelegramDispatchBriefHtml(submission: EnquirySubmission): string {
  const statusLabel = submission.isUrgent ? '🔴 URGENT (Under 48h)' : '🟢 STANDARD';
  const emailDisplay = submission.email ? escapeTelegramHtml(submission.email) : 'Not provided';

  const inventoryLines: string[] = submission.equipment.map(
    (item) => `• ${escapeTelegramHtml(item)}`
  );
  if (submission.notes) {
    inventoryLines.push('', 'Notes &amp; Quantities:', escapeTelegramHtml(submission.notes));
  }

  return [
    '<b>PARTYPLUS RENTALS — DISPATCH BRIEF</b>',
    `<b>Ref:</b> <code>${escapeTelegramHtml(submission.id)}</code>  |  <b>Status:</b> ${statusLabel}`,
    '',
    '<b>CLIENT DETAILS</b>',
    `Name: ${escapeTelegramHtml(submission.fullName)}`,
    `Phone / WhatsApp: <code>${escapeTelegramHtml(submission.phone)}</code>`,
    `Email: ${emailDisplay}`,
    '',
    '<b>EVENT LOGISTICS</b>',
    `Event Date: ${escapeTelegramHtml(formatReadableDate(submission.eventDate))}`,
    `Location: ${escapeTelegramHtml(submission.deliveryArea)}, Benin City`,
    '',
    '<b>REQUESTED INVENTORY</b>',
    `<blockquote>${inventoryLines.join('\n')}</blockquote>`,
    '',
    '<i>Action: Verify stock and confirm delivery window with client.</i>',
  ].join('\n');
}

async function forwardEnquiryToTelegram(submission: EnquirySubmission): Promise<boolean> {
  const { botToken, chatId } = resolveTelegramConfig();
  const endpoint = `https://api.telegram.org/bot${botToken}/sendMessage`;
  const messageHtml = formatTelegramDispatchBriefHtml(submission);
  const whatsappUrl = buildWhatsAppReplyUrl(submission.phone);

  const params = new URLSearchParams();
  params.set('chat_id', chatId);
  params.set('text', messageHtml);
  params.set('parse_mode', 'HTML');
  params.set('disable_web_page_preview', 'true');

  if (whatsappUrl) {
    params.set(
      'reply_markup',
      JSON.stringify({
        inline_keyboard: [[{ text: '💬 Reply via WhatsApp', url: whatsappUrl }]],
      })
    );
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
      },
      body: params.toString(),
    });

    const data = (await response.json().catch(() => null)) as {
      ok?: boolean;
      description?: string;
    } | null;

    if (response.ok && data?.ok === true) {
      console.log('Telegram sendMessage response:', {
        ok: data.ok,
        description: data.description ?? 'Message sent',
      });
      return true;
    }

    console.error('Telegram sendMessage error:', {
      ok: data?.ok ?? false,
      status: response.status,
      description: data?.description ?? `HTTP ${response.status}`,
    });
    return false;
  } catch (err) {
    console.error('Telegram sendMessage network error:', {
      ok: false,
      description: err instanceof Error ? err.message : 'Network request failed',
    });
    return false;
  }
}

function buildEnquirySummaryText(submission: EnquirySubmission): string {
  const lines: string[] = [
    submission.isUrgent
      ? 'URGENT PARTYPLUS RENTALS ENQUIRY (EVENT WITHIN 48 HOURS)'
      : 'PartyPlus Rentals — Item Request',
    '----------------------------------------',
    `Reference Code: ${submission.id}`,
    `Priority: ${submission.isUrgent ? 'URGENT (Within 48 Hours)' : 'Standard Booking'}`,
    `Name: ${submission.fullName}`,
    `Phone / WhatsApp: ${submission.phone}`,
  ];

  if (submission.email) {
    lines.push(`Email: ${submission.email}`);
  }

  lines.push(
    `Event Date: ${formatReadableDate(submission.eventDate)}`,
    `Benin City Location: ${submission.deliveryArea}, Benin City`,
    `Requested Equipment: ${submission.equipment.join(', ')}`
  );

  if (submission.notes) {
    lines.push('', 'Quantities & Event Notes:', submission.notes);
  }

  lines.push('', 'Logged for Mr. Ehi Osayande (Aduwawa, Benin City).');

  return lines.join('\n');
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function EnquiryForm({
  initialEquipment = [],
  initialArea = '',
  initialNotes = '',
  prefillVersion = 0,
  compact = false,
  onCloseModal,
  onClearPrefill,
  onUrgentChange,
  onEnquiryCreated,
  onTrackBooking,
}: EnquiryFormProps) {
  const formId = useId();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [estimatedGuests, setEstimatedGuests] = useState('');
  const [deliveryArea, setDeliveryArea] = useState<DeliveryAreaOption | ''>(initialArea);
  const [equipment, setEquipment] = useState<EquipmentOption[]>(initialEquipment);
  const [notes, setNotes] = useState(initialNotes);
  const [isUrgent, setIsUrgent] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [telegramStatus, setTelegramStatus] = useState<'idle' | 'forwarded' | 'failed'>('idle');
  const [retryingTelegram, setRetryingTelegram] = useState(false);
  const [submitted, setSubmitted] = useState<EnquirySubmission | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);

  const autoUrgentByDate = isEventWithin48Hours(eventDate);
  const effectiveUrgent = isUrgent || autoUrgentByDate;
  const weekendStatus = getWeekendCutoffStatus(eventDate, notes);

  const equipmentKey = initialEquipment.join('|');

  useEffect(() => {
    setEquipment(initialEquipment);
    setErrors((prev) => ({ ...prev, equipment: undefined }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [equipmentKey, prefillVersion]);

  useEffect(() => {
    setDeliveryArea(initialArea);
    setErrors((prev) => ({ ...prev, deliveryArea: undefined }));
  }, [initialArea, prefillVersion]);

  useEffect(() => {
    setNotes(initialNotes);
    if (initialNotes) {
      setSubmitted(null);
    }
  }, [initialNotes, prefillVersion]);

  useEffect(() => {
    onUrgentChange?.(effectiveUrgent);
  }, [effectiveUrgent, onUrgentChange]);

  const toggleEquipment = (item: EquipmentOption) => {
    setEquipment((current) =>
      current.includes(item) ? current.filter((existing) => existing !== item) : [...current, item]
    );
    setErrors((prev) => ({ ...prev, equipment: undefined }));
  };

  const handleToggleUrgent = () => {
    setIsUrgent((prev) => !prev);
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }

    const digitsOnly = phone.replace(/\D/g, '');
    if (!phone.trim() || digitsOnly.length < 7) {
      nextErrors.phone = 'Please enter a valid phone or WhatsApp number.';
    }

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address or leave this field blank.';
    }

    if (!eventDate) {
      nextErrors.eventDate = 'Please select your event date.';
    }

    if (!deliveryArea) {
      nextErrors.deliveryArea = 'Please choose your delivery area in Benin City.';
    }

    if (equipment.length === 0) {
      nextErrors.equipment = 'Please select at least one equipment category.';
    }

    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const guestTag = estimatedGuests.trim() ? `Expected Guests: ~${estimatedGuests.trim()}\n` : '';
    const combinedNotes = `${guestTag}${notes.trim()}`.trim();
    const referenceCode = generateReferenceCode();

    const newSubmission: EnquiryRecord = {
      id: referenceCode,
      submittedAt: new Date().toISOString(),
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      eventDate,
      deliveryArea: deliveryArea as DeliveryAreaOption,
      equipment,
      equipmentDetailsText: formatEquipmentDetailsForDb(equipment, combinedNotes),
      notes: combinedNotes,
      isUrgent: isUrgent || isEventWithin48Hours(eventDate),
      status: 'Pending Review',
      quoteAmountNgn: '',
      dispatchNotes: '',
    };

    setSubmitting(true);
    setErrors({});

    const [savedResult, forwarded] = await Promise.all([
      createBookingRecord(newSubmission),
      forwardEnquiryToTelegram(newSubmission),
    ]);

    onEnquiryCreated?.(savedResult.record);
    setSubmitting(false);
    setCopied(false);
    setCopiedRef(false);
    setTelegramStatus(forwarded ? 'forwarded' : 'failed');
    setSubmitted(savedResult.record);
  };

  const handleReset = () => {
    setFullName('');
    setPhone('');
    setEmail('');
    setEventDate('');
    setEstimatedGuests('');
    setDeliveryArea('');
    setEquipment([]);
    setNotes('');
    setIsUrgent(false);
    setErrors({});
    setSubmitting(false);
    setTelegramStatus('idle');
    setRetryingTelegram(false);
    setCopied(false);
    setCopiedRef(false);
    setSubmitted(null);
    onClearPrefill?.();
  };

  if (submitted) {
    const summaryText = buildEnquirySummaryText(submitted);
    const shareOrigin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : 'https://partyplusrentals.com';
    const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(
      shareOrigin
    )}&text=${encodeURIComponent(summaryText)}`;
    const whatsappHref = `https://wa.me/?text=${encodeURIComponent(summaryText)}`;

    const handleCopySummary = async () => {
      const success = await copyTextToClipboard(summaryText);
      if (success) {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2600);
      }
    };

    const handleCopyReferenceCode = async () => {
      const success = await copyTextToClipboard(submitted.id);
      if (success) {
        setCopiedRef(true);
        window.setTimeout(() => setCopiedRef(false), 2600);
      }
    };

    const handleRetryTelegram = async () => {
      if (retryingTelegram) return;
      setRetryingTelegram(true);
      const forwarded = await forwardEnquiryToTelegram(submitted);
      setRetryingTelegram(false);
      if (forwarded) {
        setTelegramStatus('forwarded');
      }
    };

    return (
      <div
        role="status"
        aria-live="polite"
        className={`rounded-lg border p-5 sm:p-7 ${
          submitted.isUrgent
            ? 'border-[#D9421E]/40 bg-[#FDF1ED]'
            : 'border-[#E5DDD2] bg-[#F4EFE8]'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            {telegramStatus === 'failed' ? (
              <AlertCircle
                className="mt-0.5 h-6 w-6 shrink-0 text-[#C43616]"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="mt-0.5 h-6 w-6 shrink-0 text-[#D9421E]"
                aria-hidden="true"
              />
            )}
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-[#C43616] uppercase">
                {telegramStatus === 'forwarded'
                  ? `Forwarded to Mr. Ehi · Ref ${submitted.id}`
                  : `Enquiry Saved · Ref ${submitted.id}`}
              </p>
              <h3 className="mt-1 font-serif text-2xl font-semibold text-[#181715]">
                {telegramStatus === 'forwarded'
                  ? 'Booking Enquiry Forwarded to Mr. Ehi Osayande'
                  : 'Enquiry Saved — Use WhatsApp or Direct Call Fallback'}
              </h3>
            </div>
          </div>

          {submitted.isUrgent && (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#D9421E] px-3 py-1 text-xs font-bold tracking-wide text-[#FAF7F2] uppercase whitespace-nowrap">
              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Urgent 48H</span>
            </span>
          )}
        </div>

        {telegramStatus === 'forwarded' ? (
          <p className="mt-4 text-[15px] leading-[1.7] text-[#1E1D1B]">
            Thank you! Your booking enquiry has been saved and forwarded directly to Mr. Ehi
            Osayande on Telegram. We will review stock availability and reach out with your exact
            Naira quote and schedule.
          </p>
        ) : (
          <div className="mt-4 rounded-md border border-[#D9421E]/35 bg-white p-4 text-sm leading-relaxed text-[#1E1D1B]">
            <p className="font-semibold text-[#C43616]">
              Network Delivery Notice — Fallback Options Ready
            </p>
            <p className="mt-1 text-[13px] leading-[1.65] text-[#5C5852]">
              We saved your booking enquiry (Ref{' '}
              <span className="font-semibold text-[#181715]">{submitted.id}</span>), but automatic
              Telegram forwarding could not complete over the network right now. Please tap{' '}
              <span className="font-semibold text-[#181715]">Send via WhatsApp</span> below, copy
              your summary to call or message Mr. Ehi Osayande directly, or retry forwarding.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleRetryTelegram}
                disabled={retryingTelegram}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-[#181715] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#181715] hover:bg-[#F4EFE8] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 shrink-0 ${retryingTelegram ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{retryingTelegram ? 'Retrying…' : 'Retry Automatic Forward'}</span>
              </button>
              <span className="inline-flex items-center gap-1.5 text-xs text-[#5C5852]">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#D9421E]" aria-hidden="true" />
                <span>You may also call Mr. Ehi Osayande with Ref {submitted.id}</span>
              </span>
            </div>
          </div>
        )}

        {/* Prominent Booking Reference Code & Live Tracking Instructions */}
        <div className="mt-4 rounded-md border border-[#1E1D1B]/15 bg-white p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[#5C5852] uppercase">
                Your Booking Reference Code
              </p>
              <p className="mt-0.5 font-mono text-xl font-bold tracking-wider text-[#181715] tabular-nums">
                {submitted.id}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyReferenceCode}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-[#181715] bg-white px-3.5 py-2 text-xs font-semibold text-[#181715] hover:bg-[#F4EFE8] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E]"
              >
                {copiedRef ? (
                  <>
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#D9421E]" aria-hidden="true" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Copy Reference Code</span>
                  </>
                )}
              </button>

              {onTrackBooking && (
                <button
                  type="button"
                  onClick={() => onTrackBooking(submitted.id)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#181715] px-3.5 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#2B2825] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E]"
                >
                  Track My Booking
                </button>
              )}
            </div>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-[#5C5852]">
            Save this reference code and enter it in{' '}
            <span className="font-semibold text-[#181715]">Track My Booking</span> at any time to
            check Mr. Ehi&apos;s Naira (₦) quote and confirmed delivery status.
          </p>
        </div>

        <dl className="mt-5 divide-y divide-[#1E1D1B]/12 border-y border-[#1E1D1B]/12 text-sm">
          <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3 sm:gap-4">
            <dt className="font-medium text-[#5C5852]">Priority Status</dt>
            <dd className="font-semibold text-[#181715] sm:col-span-2">
              {submitted.isUrgent ? 'Urgent — Event Within 48 Hours' : 'Standard Booking'}
            </dd>
          </div>

          <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3 sm:gap-4">
            <dt className="font-medium text-[#5C5852]">Full Name</dt>
            <dd className="font-semibold text-[#1E1D1B] sm:col-span-2">{submitted.fullName}</dd>
          </div>

          <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3 sm:gap-4">
            <dt className="font-medium text-[#5C5852]">Phone / WhatsApp</dt>
            <dd className="font-semibold text-[#1E1D1B] tabular-nums sm:col-span-2">
              {submitted.phone}
            </dd>
          </div>

          {submitted.email && (
            <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3 sm:gap-4">
              <dt className="font-medium text-[#5C5852]">Email Address</dt>
              <dd className="font-medium text-[#1E1D1B] sm:col-span-2">{submitted.email}</dd>
            </div>
          )}

          <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3 sm:gap-4">
            <dt className="font-medium text-[#5C5852]">Event Date</dt>
            <dd className="font-semibold text-[#1E1D1B] sm:col-span-2">
              {formatReadableDate(submitted.eventDate)}
            </dd>
          </div>

          <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3 sm:gap-4">
            <dt className="font-medium text-[#5C5852]">Delivery Area</dt>
            <dd className="font-semibold text-[#1E1D1B] sm:col-span-2">
              {submitted.deliveryArea}, Benin City
            </dd>
          </div>

          <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3 sm:gap-4">
            <dt className="font-medium text-[#5C5852]">Equipment Needed</dt>
            <dd className="font-medium text-[#1E1D1B] sm:col-span-2">
              {submitted.equipment.join(' · ')}
            </dd>
          </div>

          {submitted.notes && (
            <div className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3 sm:gap-4">
              <dt className="font-medium text-[#5C5852]">Quantities &amp; Notes</dt>
              <dd className="whitespace-pre-line text-[#1E1D1B] sm:col-span-2">
                {submitted.notes}
              </dd>
            </div>
          )}
        </dl>

        {/* Direct WhatsApp / Telegram / Copy Fallback & Hand-Off Actions */}
        <div className="mt-6 space-y-3">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#5C5852] uppercase">
            {telegramStatus === 'failed'
              ? 'WhatsApp, Telegram & Direct Call Fallback'
              : 'Optional Follow-Up with Mr. Ehi Osayande'}
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={telegramStatus === 'failed' ? whatsappHref : telegramHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-md bg-[#D9421E] px-4 py-3 text-center text-sm font-semibold text-[#FAF7F2] hover:bg-[#C43616] active:scale-[0.99] transition-all duration-200 sm:whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181715]"
            >
              {telegramStatus === 'failed' ? (
                <>
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Send via WhatsApp to Mr. Ehi</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Share Summary on Telegram</span>
                </>
              )}
            </a>

            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md border border-[#1E1D1B]/25 bg-white px-5 py-3 text-sm font-semibold text-[#181715] hover:bg-[#FAF7F2] active:scale-[0.99] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E]"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 shrink-0 text-[#D9421E]" aria-hidden="true" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Copy Enquiry Summary</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#1E1D1B]/12 pt-4">
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[44px] text-sm font-semibold text-[#181715] underline underline-offset-4 hover:text-[#C43616] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E] rounded-xs"
          >
            Submit Another Request
          </button>

          {onCloseModal && (
            <button
              type="button"
              onClick={onCloseModal}
              className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#1E1D1B]/25 bg-white px-5 py-2 text-sm font-semibold text-[#181715] hover:bg-[#FAF7F2] transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9421E]"
            >
              Done
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={compact ? 'space-y-4' : 'space-y-5'}>
      {/* Prominent Form-Only Policy Callout Card */}
      <div
        role="note"
        aria-label="Weekend booking and dispatch policy"
        className={`rounded-lg border p-4 transition-colors duration-200 ${
          weekendStatus.isHighlighted
            ? 'border-[#C8963E] bg-[#FAF4E8]'
            : 'border-[#C8963E]/55 bg-[#FAF4E8]'
        }`}
      >
        <div className="flex items-start gap-3">
          <AlertTriangle
            className={`mt-0.5 h-5 w-5 shrink-0 ${
              weekendStatus.isHighlighted ? 'text-[#D9421E]' : 'text-[#9A6E22]'
            }`}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-sm bg-[#181715] px-2.5 py-0.5 text-[11px] font-bold tracking-[0.1em] text-[#FAF7F2] uppercase">
                WEEKEND BOOKING &amp; DISPATCH POLICY
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2">
              <span
                className={`inline-flex items-center rounded-md border px-3 py-1.5 text-[11px] sm:text-xs font-semibold leading-snug ${
                  weekendStatus.isSaturday
                    ? 'border-[#D9421E]/65 bg-[#F6DDD4] text-[#181715]'
                    : 'border-[#B8893A]/45 bg-[#ECE1CF] text-[#181715]'
                }`}
              >
                Saturday Events: Book by Thursday
              </span>
              <span
                className={`inline-flex items-center rounded-md border px-3 py-1.5 text-[11px] sm:text-xs font-semibold leading-snug ${
                  weekendStatus.isFriday || weekendStatus.hasFridayNightKeywords
                    ? 'border-[#D9421E]/65 bg-[#F6DDD4] text-[#181715]'
                    : 'border-[#B8893A]/45 bg-[#ECE1CF] text-[#181715]'
                }`}
              >
                Friday-Night Requests: Limited Stock &amp; Fleet
              </span>
              <span className="inline-flex items-center rounded-md border border-[#B8893A]/45 bg-[#ECE1CF] px-3 py-1.5 text-[11px] sm:text-xs font-semibold leading-snug text-[#181715]">
                Dispatch: Confirmed Upon Scheduling
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Urgent / Event Within 48 Hours Toggle */}
      <div
        className={`flex flex-col gap-3 rounded-lg border p-4 transition-colors duration-200 sm:flex-row sm:items-center sm:justify-between ${
          effectiveUrgent
            ? 'border-[#D9421E]/50 bg-[#FDF1ED]'
            : 'border-[#E5DDD2] bg-[#F4EFE8]'
        }`}
      >
        <div className="flex items-start gap-3">
          <Clock
            className={`mt-0.5 h-5 w-5 shrink-0 ${
              effectiveUrgent ? 'text-[#D9421E]' : 'text-[#5C5852]'
            }`}
            aria-hidden="true"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                id={`${formId}-urgent-label`}
                className="text-sm font-semibold text-[#181715]"
              >
                Urgent / Event Within 48 Hours
              </span>
              {effectiveUrgent && (
                <span className="inline-flex items-center rounded-sm bg-[#D9421E] px-2 py-0.5 text-[11px] font-bold tracking-wide text-[#FAF7F2] uppercase whitespace-nowrap">
                  {autoUrgentByDate && !isUrgent ? 'Auto-Flagged (<48H)' : 'Priority Flag Active'}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs leading-relaxed text-[#5C5852]">
              Toggle on if your event is today, tomorrow, or within 48 hours for immediate owner
              review.
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={effectiveUrgent}
          aria-labelledby={`${formId}-urgent-label`}
          onClick={handleToggleUrgent}
          className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181715] ${
            effectiveUrgent
              ? 'border-[#C43616] bg-[#D9421E]'
              : 'border-[#1E1D1B]/20 bg-[#E5DDD2]'
          }`}
        >
          <span
            aria-hidden="true"
            className={`inline-block h-6 w-6 rounded-full bg-white shadow-xs transition-transform duration-200 ${
              effectiveUrgent ? 'translate-x-7' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${formId}-name`}
            className="block text-sm font-semibold text-[#1E1D1B]"
          >
            Full Name <span className="text-[#D9421E]">*</span>
          </label>
          <input
            id={`${formId}-name`}
            name="fullName"
            type="text"
            required
            autoComplete="name"
            placeholder="e.g. Osaro Igbinovia"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
            }}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? `${formId}-name-error` : undefined}
            className={`mt-1.5 block min-h-[46px] w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-[#1E1D1B] placeholder:text-[#5C5852]/60 focus:outline-none focus:ring-2 focus:ring-[#D9421E]/25 ${
              errors.fullName
                ? 'border-red-700 focus:border-red-700'
                : 'border-[#1E1D1B]/20 focus:border-[#181715]'
            }`}
          />
          {errors.fullName && (
            <p
              id={`${formId}-name-error`}
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.fullName}</span>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${formId}-phone`}
            className="block text-sm font-semibold text-[#1E1D1B]"
          >
            Phone / WhatsApp Number <span className="text-[#D9421E]">*</span>
          </label>
          <input
            id={`${formId}-phone`}
            name="phone"
            type="tel"
            inputMode="tel"
            required
            autoComplete="tel"
            placeholder="e.g. 0803 000 0000"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
            }}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? `${formId}-phone-error` : undefined}
            className={`mt-1.5 block min-h-[46px] w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-[#1E1D1B] placeholder:text-[#5C5852]/60 focus:outline-none focus:ring-2 focus:ring-[#D9421E]/25 ${
              errors.phone
                ? 'border-red-700 focus:border-red-700'
                : 'border-[#1E1D1B]/20 focus:border-[#181715]'
            }`}
          />
          {errors.phone && (
            <p
              id={`${formId}-phone-error`}
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.phone}</span>
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor={`${formId}-email`}
            className="block text-sm font-semibold text-[#1E1D1B]"
          >
            Email <span className="text-xs font-normal text-[#5C5852]">(optional)</span>
          </label>
          <input
            id={`${formId}-email`}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${formId}-email-error` : undefined}
            className={`mt-1.5 block min-h-[46px] w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-[#1E1D1B] placeholder:text-[#5C5852]/60 focus:outline-none focus:ring-2 focus:ring-[#D9421E]/25 ${
              errors.email
                ? 'border-red-700 focus:border-red-700'
                : 'border-[#1E1D1B]/20 focus:border-[#181715]'
            }`}
          />
          {errors.email && (
            <p
              id={`${formId}-email-error`}
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${formId}-date`}
            className="block text-sm font-semibold text-[#1E1D1B]"
          >
            Event Date <span className="text-[#D9421E]">*</span>
          </label>
          <input
            id={`${formId}-date`}
            name="eventDate"
            type="date"
            required
            min={getTodayIsoDate()}
            value={eventDate}
            onChange={(e) => {
              setEventDate(e.target.value);
              if (errors.eventDate) setErrors((prev) => ({ ...prev, eventDate: undefined }));
            }}
            aria-invalid={Boolean(errors.eventDate)}
            aria-describedby={errors.eventDate ? `${formId}-date-error` : undefined}
            className={`mt-1.5 block min-h-[46px] w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-[#1E1D1B] focus:outline-none focus:ring-2 focus:ring-[#D9421E]/25 ${
              errors.eventDate
                ? 'border-red-700 focus:border-red-700'
                : 'border-[#1E1D1B]/20 focus:border-[#181715]'
            }`}
          />
          {errors.eventDate && (
            <p
              id={`${formId}-date-error`}
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.eventDate}</span>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${formId}-guests`}
            className="block text-sm font-semibold text-[#1E1D1B]"
          >
            Guest Count <span className="text-xs font-normal text-[#5C5852]">(approx.)</span>
          </label>
          <input
            id={`${formId}-guests`}
            name="estimatedGuests"
            type="number"
            inputMode="numeric"
            min={10}
            max={5000}
            placeholder="e.g. 200"
            value={estimatedGuests}
            onChange={(e) => setEstimatedGuests(e.target.value.replace(/[^\d]/g, ''))}
            className="mt-1.5 block min-h-[46px] w-full rounded-md border border-[#1E1D1B]/20 bg-white px-3.5 py-2.5 text-sm tabular-nums text-[#1E1D1B] placeholder:text-[#5C5852]/60 focus:border-[#181715] focus:outline-none focus:ring-2 focus:ring-[#D9421E]/25"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor={`${formId}-area`}
          className="block text-sm font-semibold text-[#1E1D1B]"
        >
          Delivery Area in Benin City <span className="text-[#D9421E]">*</span>
        </label>
        <select
          id={`${formId}-area`}
          name="deliveryArea"
          required
          value={deliveryArea}
          onChange={(e) => {
            setDeliveryArea(e.target.value as DeliveryAreaOption | '');
            if (errors.deliveryArea) setErrors((prev) => ({ ...prev, deliveryArea: undefined }));
          }}
          aria-invalid={Boolean(errors.deliveryArea)}
          aria-describedby={errors.deliveryArea ? `${formId}-area-error` : undefined}
          className={`mt-1.5 block min-h-[46px] w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-[#1E1D1B] focus:outline-none focus:ring-2 focus:ring-[#D9421E]/25 ${
            errors.deliveryArea
              ? 'border-red-700 focus:border-red-700'
              : 'border-[#1E1D1B]/20 focus:border-[#181715]'
          }`}
        >
          <option value="">Select delivery neighbourhood…</option>
          {DELIVERY_AREA_OPTIONS.map((area) => (
            <option key={area} value={area}>
              {area}
            </option>
          ))}
        </select>
        {errors.deliveryArea && (
          <p
            id={`${formId}-area-error`}
            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.deliveryArea}</span>
          </p>
        )}
      </div>

      <fieldset>
        <legend className="block text-sm font-semibold text-[#1E1D1B]">
          Equipment Needed <span className="text-[#D9421E]">*</span>
        </legend>
        <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {EQUIPMENT_OPTIONS.map((option) => {
            const isChecked = equipment.includes(option);
            return (
              <label
                key={option}
                className={`flex min-h-[46px] cursor-pointer items-center gap-3 rounded-md border px-3.5 py-2.5 text-sm font-medium transition-colors duration-200 ${
                  isChecked
                    ? 'border-[#D9421E] bg-[#FDF1ED] text-[#181715]'
                    : 'border-[#1E1D1B]/18 bg-white text-[#1E1D1B] hover:border-[#181715]/45'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleEquipment(option)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-xs border transition-colors ${
                    isChecked
                      ? 'border-[#D9421E] bg-[#D9421E] text-white'
                      : 'border-[#1E1D1B]/35 bg-white'
                  }`}
                >
                  {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
                <span className="leading-snug">{option}</span>
              </label>
            );
          })}
        </div>
        {errors.equipment && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.equipment}</span>
          </p>
        )}
      </fieldset>

      <div>
        <label
          htmlFor={`${formId}-notes`}
          className="block text-sm font-semibold text-[#1E1D1B]"
        >
          Estimated Quantities &amp; Event Notes
        </label>
        <textarea
          id={`${formId}-notes`}
          name="notes"
          rows={compact ? 4 : 5}
          placeholder="Example: 150 Chiavari chairs, 4 canopies, 15 round tables, 1 soundproof generator. Include street landmarks or compound instructions."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="mt-1.5 block w-full rounded-md border border-[#1E1D1B]/20 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#1E1D1B] placeholder:text-[#5C5852]/60 focus:border-[#181715] focus:outline-none focus:ring-2 focus:ring-[#D9421E]/25"
        />
      </div>

      <div className="pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#D9421E] px-6 py-3.5 text-sm sm:text-[15px] font-semibold text-[#FAF7F2] hover:bg-[#C43616] disabled:opacity-70 disabled:cursor-not-allowed active:scale-[0.99] transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181715]"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
              <span>Forwarding Request to Mr. Ehi…</span>
            </>
          ) : effectiveUrgent ? (
            'Submit Urgent Item Request'
          ) : (
            'Submit Item Request'
          )}
        </button>
      </div>
    </form>
  );
}
