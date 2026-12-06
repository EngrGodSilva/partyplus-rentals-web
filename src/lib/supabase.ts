import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function stripWrappingQuotes(value: string): string {
  return value.trim().replace(/^['"]+|['"]+$/g, '').trim();
}

export function normalizeSupabaseUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  let cleaned = stripWrappingQuotes(raw);
  if (!cleaned) return '';

  if (!/^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(cleaned)) {
    cleaned = `https://${cleaned}`;
  }

  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return '';
    }

    const pathname = parsed.pathname.replace(/\/+$/, '');
    const isSupabaseHost =
      parsed.hostname.endsWith('.supabase.co') ||
      parsed.hostname.endsWith('.supabase.in');
    const hasSupabaseServicePrefix =
      /^\/(rest|auth|storage|realtime|functions|graphql)(\/v\d+)?\b/i.test(pathname);

    if (!pathname || isSupabaseHost || hasSupabaseServicePrefix) {
      return parsed.origin;
    }

    return `${parsed.origin}${pathname}`;
  } catch {
    return '';
  }
}

const rawUrl = import.meta.env.VITE_SUPABASE_URL;
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const supabaseUrl = normalizeSupabaseUrl(rawUrl);
const supabaseAnonKey =
  typeof rawAnonKey === 'string' ? stripWrappingQuotes(rawAnonKey) : '';

export const isSupabaseConfigured =
  supabaseUrl.length > 0 && supabaseAnonKey.length > 0;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      db: {
        schema: 'public',
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;
