/**
 * Supabase integration — PLACEHOLDER (Phase 2).
 *
 * The website runs fully without Supabase. When the project is ready:
 *   1. npm install @supabase/supabase-js
 *   2. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local
 *   3. getSupabase() will start returning a real client; the service layer
 *      (src/services/*) already checks isSupabaseConfigured before using it.
 *
 * Never put the service-role key in frontend code. Row Level Security must be
 * enabled on every table before the anon key is used in production.
 */
const url = import.meta.env.VITE_SUPABASE_URL || '';
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(url && anonKey);

let clientPromise = null;

/** Returns a Supabase client, or null when not configured / not installed. */
export async function getSupabase() {
  if (!isSupabaseConfigured) return null;
  if (!clientPromise) {
    const pkg = '@supabase/supabase-js';
    clientPromise = import(/* @vite-ignore */ pkg)
      .then(({ createClient }) => createClient(url, anonKey))
      .catch((err) => {
        console.warn('[GrowthX] Supabase is configured but @supabase/supabase-js is not installed.', err);
        return null;
      });
  }
  return clientPromise;
}

/** Table names from docs (see supabase/schema.sql). Keep in one place. */
export const TABLES = {
  clients: 'clients',
  campaigns: 'campaigns',
  estimates: 'calculator_estimates',
  estimateChannels: 'estimate_channels',
  estimateCosts: 'estimate_costs',
  estimateFunnel: 'estimate_funnel',
  assumptionSources: 'assumption_sources',
  estimateResults: 'estimate_results',
  enquiries: 'contact_enquiries',
  studioUploads: 'studio_uploads',
  generatedBanners: 'generated_banners',
};
