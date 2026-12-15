import { createClient, SupabaseClient } from '@supabase/supabase-js';

const RAW_SUPABASE_URL: string =
  import.meta.env.VITE_SUPABASE_URL || 'https://mddfuabcmmcpxnpnoxmf.supabase.co';

export const SUPABASE_URL: string = RAW_SUPABASE_URL.trim()
  .replace(/\/rest\/v1\/?$/i, '')
  .replace(/\/+$/, '');

export const SUPABASE_ANON_KEY: string =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_yqQB1apb2FIgNFbHNnuqYQ_pLmMzxBN';

export function isSupabaseConfigured(): boolean {
  const url = SUPABASE_URL.trim();
  const key = SUPABASE_ANON_KEY.trim();

  if (!url || !key) return false;
  if (url === 'PEGA_AQUI_TU_PROJECT_URL' || key === 'PEGA_AQUI_TU_ANON_KEY') {
    return false;
  }

  return /^https?:\/\/.+/i.test(url);
}

export const supabase: SupabaseClient | null = isSupabaseConfigured()
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY.trim())
  : null;
