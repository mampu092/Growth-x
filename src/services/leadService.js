/**
 * Lead capture service: contact briefs, sign-ups, bookings, quotes, newsletter
 * and studio leads. Order of delivery:
 *   1. Supabase (when configured)  → table contact_enquiries
 *   2. VITE_FORM_ENDPOINT          → JSON POST
 *   3. Local fallback              → stored in this browser (demo mode)
 * UI components call these functions only; they never talk to a database.
 */
import { getSupabase, isSupabaseConfigured, TABLES } from '../lib/supabase';
import { storage } from './storage';
import { track } from './analytics';

const ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT || '';
const lastSent = {};
export const leadMode = isSupabaseConfigured ? 'supabase' : ENDPOINT ? 'endpoint' : 'local';

export async function submitLead(type, data) {
  const { website, ...clean } = data || {};
  if (website) return { ok: true, mode: 'dropped' }; // honeypot filled → bot

  const now = Date.now();
  if (lastSent[type] && now - lastSent[type] < 8000) {
    return { ok: false, error: 'Please wait a few seconds before sending again.' };
  }
  lastSent[type] = now;

  const payload = { type, ...clean, page: window.location.href, created_at: new Date().toISOString() };
  try {
    if (isSupabaseConfigured) {
      const sb = await getSupabase();
      if (sb) {
        const { error } = await sb.from(TABLES.enquiries).insert({ type, payload });
        if (error) throw error;
        track('lead_submit', { type, mode: 'supabase' });
        return { ok: true, mode: 'supabase' };
      }
    }
    if (ENDPOINT) {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      track('lead_submit', { type, mode: 'endpoint' });
      return { ok: true, mode: 'endpoint' };
    }
    const q = storage.get('gx_leads', []);
    q.push(payload);
    storage.set('gx_leads', q.slice(-30));
    track('lead_submit', { type, mode: 'local' });
    return { ok: true, mode: 'local' };
  } catch (err) {
    console.error('[GrowthX] lead submit failed', err);
    return { ok: false, error: 'We could not send that right now. Please email hello@growthx.studio.' };
  }
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
