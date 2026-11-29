/**
 * Calculator service — the ONLY module the UI uses to calculate or save
 * estimates. Saving goes to Supabase when configured, otherwise to this
 * browser. Server-side recalculation (Phase 2) should import ./calculator
 * unchanged and treat browser totals as non-authoritative.
 */
import { getSupabase, isSupabaseConfigured, TABLES } from '../lib/supabase';
import { storage } from './storage';
import { runEstimate } from './calculator/index.js';
import { toEstimateRecords } from '../models';

export * from './calculator/index.js';

export function estimate(state) {
  return runEstimate(state);
}

export async function saveEstimate(state, result) {
  const records = toEstimateRecords(state, result);
  if (isSupabaseConfigured) {
    const sb = await getSupabase();
    if (sb) {
      // Phase 2: insert campaign → estimate → children inside an Edge Function / RPC.
      const { error } = await sb.from(TABLES.estimates).insert(records.estimate);
      if (!error) return { ok: true, mode: 'supabase' };
      console.warn('[GrowthX] Supabase save failed, keeping a local copy', error);
    }
  }
  const saved = storage.get('gx_estimates', []);
  saved.push(records);
  storage.set('gx_estimates', saved.slice(-10));
  return { ok: true, mode: 'local' };
}

/** Share link: the full planner state, encoded in the URL hash. */
export function encodeShare(state) {
  try {
    return btoa(unescape(encodeURIComponent(JSON.stringify(state))));
  } catch { return ''; }
}
export function decodeShare(str) {
  try {
    return JSON.parse(decodeURIComponent(escape(atob(str))));
  } catch { return null; }
}
