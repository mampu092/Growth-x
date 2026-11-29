/**
 * Calculation engine facade — independent of React so it can run in tests,
 * in the browser, or server-side (e.g. a Supabase Edge Function) unchanged.
 */
import { marketPotential } from './market.js';
import { computeBudget, computeDelivery } from './campaign.js';
import { computeOutcome } from './outcome.js';
import { ASSUMPTION_VERSION, CHANNELS, SOURCE_TYPES } from './assumptions.js';

export const ENGINE_VERSION = '1.0.0';
export * from './assumptions.js';
export { marketPotential, computeBudget, computeDelivery, computeOutcome };
export * from './validate.js';

/**
 * Runs all three layers and returns a versioned, timestamped snapshot that
 * maps onto the planned database tables (see src/models).
 */
export function runEstimate(state) {
  const { brief, budgetInput, assumptions, roiInput } = state;
  const market = marketPotential(brief);
  const budget = computeBudget({ ...budgetInput, months: brief.months });
  const delivery = computeDelivery(budget, assumptions, brief.objective);
  const ordersUsed = roiInput.ordersOverride != null && roiInput.ordersOverride !== ''
    ? Number(roiInput.ordersOverride)
    : delivery.orders;
  const outcome = computeOutcome({
    orders: ordersUsed,
    aov: assumptions.aov,
    grossMargin: assumptions.grossMargin,
    refundRate: assumptions.refundRate,
    media: budget.media,
    fee: budget.fee,
    production: budget.production,
    other: budget.other,
    gst: budget.gst,
    gstAsCost: roiInput.gstAsCost,
  });
  return {
    engineVersion: ENGINE_VERSION,
    assumptionVersion: ASSUMPTION_VERSION,
    createdAt: new Date().toISOString(),
    market, budget, delivery, outcome,
    ordersSource: roiInput.ordersOverride != null && roiInput.ordersOverride !== '' ? 'user_override' : 'delivery_estimate',
    assumptionList: listAssumptions(assumptions, budgetInput),
  };
}

const pct = (v) => (v == null ? '—' : `${+(v * 100).toFixed(2)}%`);
const label = (t) => (SOURCE_TYPES.find((s) => s.value === t) || {}).label || t;

/** Flat list of every assumption actually used, with provenance. */
export function listAssumptions(a, budgetInput) {
  const list = [];
  const used = new Set((budgetInput.channels || []).map((c) => c.key));
  for (const key of used) {
    const c = a.channels[key];
    if (!c) continue;
    const s = c.source || {};
    if (c.pricingModel === 'cpm') list.push({ metric: `${c.label} — cost per 1,000 ${c.unit || 'impressions'}`, value: `₹${c.cpm}`, ...s }, { metric: `${c.label} — click-through rate`, value: pct(c.ctr), ...s });
    if (c.pricingModel === 'cpc') list.push({ metric: `${c.label} — cost per click`, value: `₹${c.cpc}`, ...s });
    if (c.pricingModel === 'ots') list.push({ metric: `${c.label} — cost per 1,000 opportunities to see`, value: `₹${c.cpm}`, ...s }, { metric: `${c.label} — interaction rate (QR / calls)`, value: c.interactionRate ? pct(c.interactionRate) : 'Not measured', ...s });
    if (c.pricingModel === 'fixed_fee') list.push({ metric: `${c.label} — expected organic visits / month`, value: c.organicVisits ? Number(c.organicVisits).toLocaleString('en-IN') : 'Not estimated', ...s });
  }
  const src = (k) => a.sources?.[k] || {};
  list.push({ metric: 'Lead conversion rate (leads ÷ visits/interactions)', value: pct(a.leadRate), ...src('leadRate') });
  list.push({ metric: 'Lead-to-customer rate', value: a.leadToCustomer == null || a.leadToCustomer === '' ? 'Not supplied' : pct(a.leadToCustomer), ...src('leadToCustomer') });
  list.push({ metric: 'Purchase rate (purchases ÷ visits)', value: pct(a.purchaseRate), ...src('purchaseRate') });
  list.push({ metric: 'Average order value', value: `₹${Number(a.aov || 0).toLocaleString('en-IN')}`, ...src('aov') });
  list.push({ metric: 'Gross margin', value: pct(a.grossMargin), ...src('grossMargin') });
  list.push({ metric: 'Refund / cancellation rate', value: pct(a.refundRate), sourceType: 'user_input', sourceName: 'Default 0%', sourceDate: '', confidence: 'unvalidated' });
  if (a.frequency >= 1) list.push({ metric: 'Average frequency (for unique reach)', value: `${a.frequency}×`, sourceType: 'illustrative', sourceName: 'Planner input', sourceDate: '', confidence: 'unvalidated' });
  return list.map((x) => ({ ...x, sourceLabel: label(x.sourceType) }));
}

export { CHANNELS };
