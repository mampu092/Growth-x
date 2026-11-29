/**
 * LAYER 2 — CAMPAIGN POTENTIAL (Sections 2 and 3: Budget + Delivery).
 * Pure functions. Money in INR, rates as decimals.
 */
const r2 = (n) => Math.round(n * 100) / 100;

/**
 * Budget split. The entered budget is the TOTAL client budget, so the
 * GrowthX fee, production and other costs come out of it (no double counting).
 *
 * @param {object} b
 *  basis 'total'|'monthly', amount, months,
 *  gstEnabled, gstIncluded, gstRate,
 *  feeType 'percent'|'fixed', feePercent (decimal of media), feeMonthly,
 *  production, other,
 *  channels: [{ key, pct }]  pct as decimal of media
 */
export function computeBudget(b) {
  const months = Math.max(1, Number(b.months) || 1);
  const entered = Math.max(0, Number(b.amount) || 0);
  const campaignAmount = b.basis === 'monthly' ? entered * months : entered;
  const rate = b.gstEnabled ? Math.max(0, Number(b.gstRate) || 0) : 0;
  const preTax = b.gstEnabled && b.gstIncluded ? campaignAmount / (1 + rate) : campaignAmount;
  const gst = preTax * rate;
  const production = Math.max(0, Number(b.production) || 0);
  const other = Math.max(0, Number(b.other) || 0);
  const available = preTax - production - other;

  let media, fee;
  if (b.feeType === 'fixed') {
    fee = Math.max(0, Number(b.feeMonthly) || 0) * months;
    media = available - fee;
  } else {
    const p = Math.max(0, Number(b.feePercent) || 0);
    media = available / (1 + p);
    fee = media * p;
  }

  const errors = [];
  if (entered <= 0) errors.push('Enter a budget greater than zero.');
  if (media < 0) errors.push('Fees, production and other costs are larger than the budget. Lower them or raise the budget.');
  media = Math.max(0, media);

  const totalPct = (b.channels || []).reduce((a, c) => a + (Number(c.pct) || 0), 0);
  const allocation = (b.channels || []).map((c) => ({ key: c.key, pct: Number(c.pct) || 0, amount: media * (Number(c.pct) || 0) }));
  const allocated = allocation.reduce((a, c) => a + c.amount, 0);
  const diffPct = Math.round((totalPct - 1) * 1000) / 10; // percentage points
  const warnings = [];
  if (!b.channels || b.channels.length === 0) warnings.push('Select at least one marketing channel.');
  else if (Math.abs(diffPct) >= 0.1) {
    warnings.push(diffPct > 0
      ? `Channels are over-allocated by ${diffPct}% (${Math.round(allocated - media).toLocaleString('en-IN')} ₹ more than the media budget).`
      : `${Math.abs(diffPct)}% of the media budget (₹${Math.round(media - allocated).toLocaleString('en-IN')}) is not allocated to a channel.`);
  }

  return {
    months,
    campaignAmount: r2(campaignAmount),
    preTax: r2(preTax),
    media: r2(media),
    fee: r2(fee),
    production: r2(production),
    other: r2(other),
    gst: r2(gst),
    gstRate: rate,
    gstIncluded: Boolean(b.gstEnabled && b.gstIncluded),
    totalOutlay: r2(preTax + gst),
    allocation,
    allocatedMedia: r2(allocated),
    allocationBalanced: warnings.length === 0,
    errors,
    warnings,
  };
}

/**
 * Delivery & response estimate. Only stages relevant to the objective are returned.
 * Digital clicks and offline interactions are kept separate.
 */
export function computeDelivery(budget, assumptions, objective) {
  const rows = [];
  let impressions = 0, ots = 0, clicks = 0, interactions = 0, organicVisits = 0;
  let clickSpend = 0;
  for (const a of budget.allocation) {
    const c = assumptions.channels[a.key];
    if (!c) continue;
    const row = { key: a.key, label: c.label, spend: a.amount, pricingModel: c.pricingModel, impressions: null, ots: null, clicks: null, interactions: null, organicVisits: null, measured: true };
    if (c.pricingModel === 'cpm') {
      row.impressions = c.cpm > 0 ? (a.amount / c.cpm) * 1000 : 0;
      row.clicks = row.impressions * (c.ctr || 0);
      clickSpend += a.amount;
    } else if (c.pricingModel === 'cpc') {
      row.clicks = c.cpc > 0 ? a.amount / c.cpc : 0;
      clickSpend += a.amount;
    } else if (c.pricingModel === 'ots') {
      row.ots = c.cpm > 0 ? (a.amount / c.cpm) * 1000 : 0;
      row.interactions = c.interactionRate > 0 ? row.ots * c.interactionRate : null; // not measured unless a rate is given
      row.measured = c.interactionRate > 0;
    } else if (c.pricingModel === 'fixed_fee') {
      row.organicVisits = (Number(c.organicVisits) || 0) * budget.months;
    } else {
      row.measured = false;
    }
    impressions += row.impressions || 0;
    ots += row.ots || 0;
    clicks += row.clicks || 0;
    interactions += row.interactions || 0;
    organicVisits += row.organicVisits || 0;
    rows.push(row);
  }

  const freq = Number(assumptions.frequency) || 0;
  const reach = freq >= 1 ? impressions / freq : null;
  const visits = clicks + interactions + organicVisits; // eligible visits/interactions
  let leads = null, orders = null, ordersNote = null;

  if (objective === 'leads') {
    leads = visits * (assumptions.leadRate || 0);
    if (assumptions.leadToCustomer != null && assumptions.leadToCustomer !== '') {
      orders = leads * Number(assumptions.leadToCustomer);
    } else {
      ordersNote = 'Add your lead-to-customer rate to estimate customers.';
    }
  } else if (objective === 'sales') {
    orders = visits * (assumptions.purchaseRate || 0);
  } else {
    ordersNote = objective === 'awareness' ? 'Awareness campaigns are not measured in orders.' : 'Traffic campaigns are not measured in orders.';
  }

  const media = budget.media;
  return {
    rows,
    impressions, ots, reach, clicks, interactions, organicVisits, visits,
    leads, orders, ordersNote,
    cpc: clicks > 0 ? clickSpend / clicks : null,
    cpl: leads > 0 ? media / leads : null,
    mediaCpa: orders > 0 ? media / orders : null,
    showLeads: objective === 'leads',
    showOrders: objective === 'leads' || objective === 'sales',
  };
}
