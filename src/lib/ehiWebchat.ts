export const BOTPRESS_CLIENT_ID = 'e6986a68-ff06-45b0-b8be-06aedcfc509b';
export const EHI_CHAT_TRIGGER_ID = 'ask-ehi-chat-trigger';

interface BotpressWebchatApi {
  open?: () => void;
  close?: () => void;
  toggle?: () => void;
  on?: (event: string, handler: (payload?: unknown) => void) => void;
  isInitialized?: () => boolean;
}

declare global {
  interface Window {
    botpress?: BotpressWebchatApi;
  }
}

let noiseFilterInstalled = false;

const TRANSIENT_NETWORK_RE = /network error|failed to fetch|load failed|connection to conversation lost|errorininputstream/i;

function extractErrorMessage(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object') {
    const record = value as { message?: unknown; error?: unknown };
    if (typeof record.message === 'string') return record.message;
    if (record.error && typeof record.error === 'object') {
      const nested = (record.error as { message?: unknown }).message;
      if (typeof nested === 'string') return nested;
    }
  }
  return '';
}

function isTransientBotpressSseError(args: unknown[]): boolean {
  if (args.length === 0) return false;
  const first = args[0];

  if (typeof first === 'string' && first.includes('[bp:webchat]')) {
    return args.some((arg) => {
      if (typeof arg === 'string') {
        const lower = arg.toLowerCase();
        return lower.includes('connection error') || TRANSIENT_NETWORK_RE.test(arg);
      }
      if (arg && typeof arg === 'object') {
        const msg = extractErrorMessage(arg);
        if (TRANSIENT_NETWORK_RE.test(msg)) return true;
        return 'conversationId' in arg && 'error' in arg;
      }
      return false;
    });
  }

  if (typeof first === 'string' && first.startsWith('An error occurred:')) {
    if (TRANSIENT_NETWORK_RE.test(first)) return true;
    return args.slice(1).some((payload) => {
      const msg = extractErrorMessage(payload);
      if (TRANSIENT_NETWORK_RE.test(msg)) return true;
      return Boolean(payload && typeof payload === 'object' && 'isTrusted' in payload);
    });
  }

  return false;
}

/**
 * Prevents Botpress Webchat's 3-second SSE reconnect keepalive retries
 * (e.g. after background tab idle or temporary network drops) from flooding
 * console.error and runtime error monitors, while preserving all genuine app errors.
 */
export function installBotpressConnectionNoiseFilter(): void {
  if (typeof window === 'undefined' || noiseFilterInstalled) return;
  noiseFilterInstalled = true;

  const originalError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    if (isTransientBotpressSseError(args)) {
      console.warn(...args);
      return;
    }
    originalError(...args);
  };

  window.addEventListener('unhandledrejection', (event) => {
    const msg = extractErrorMessage(event.reason);
    if (/connection to conversation lost/i.test(msg)) {
      event.preventDefault();
      console.warn('[bp:webchat] deferred reconnect:', msg);
    }
  });
}

function tryOpenNow(): boolean {
  const bp = window.botpress;
  if (bp && typeof bp.open === 'function') {
    bp.open();
    return true;
  }
  if (bp && typeof bp.toggle === 'function') {
    bp.toggle();
    return true;
  }
  return false;
}

/**
 * Opens the single embedded Botpress "Ehi" Webchat assistant.
 * The persistent button with id="ask-ehi-chat-trigger" is bound natively
 * by Botpress Webchat v3.7 via toggleChatId, while secondary "Ask Ehi" triggers
 * call window.botpress.open() directly to prevent double-toggle conflicts.
 */
export function openEhiWebchat(): void {
  if (typeof window === 'undefined') return;
  if (tryOpenNow()) return;

  let attempts = 0;
  const maxAttempts = 20;
  const timer = window.setInterval(() => {
    attempts += 1;
    if (tryOpenNow() || attempts >= maxAttempts) {
      window.clearInterval(timer);
    }
  }, 125);
}
