/**
 * Frontend data models, shaped like the planned database tables
 * (GrowthX Calculator & Backend Requirements v1.0 + website entities).
 * Rates are DECIMALS (0.025 = 2.5%). Money in INR. Timestamps ISO-8601 UTC.
 * These are plain factories so the app works without any backend today.
 */

/** @typedef {{id?:string,business_name:string,industry:string,contact_email?:string,created_at?:string}} Client */
/** @typedef {{id?:string,client_id?:string,name:string,objective:'awareness'|'traffic'|'leads'|'sales',product_name?:string,target_audience?:string,location?:string,start_date?:string,duration_days:number,status:string}} Campaign */

export const newId = () => (crypto?.randomUUID ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`);

export function toEstimateRecords(state, result) {
  const { brief, budgetInput, assumptions, roiInput } = state;
  const estimateId = newId();
  const campaignId = newId();
  const now = result.createdAt;
  const client = { id: newId(), business_name: brief.businessName || null, industry: brief.industry, created_at: now };
  const campaign = {
    id: campaignId, client_id: client.id, name: brief.product || brief.businessName || 'Campaign',
    objective: brief.objective, product_name: brief.product || null, target_audience: brief.targetAudience || null,
    location: brief.location || null, duration_days: Math.round((brief.months || 1) * 30.4), status: 'estimate',
    campaign_type: brief.campaignType || null, conversion_action: brief.conversionAction || null,
  };
  const estimate = {
    id: estimateId, campaign_id: campaignId, version: 1, currency: 'INR',
    budget_basis: budgetInput.basis, gst_rate: result.budget.gstRate, gst_included: result.budget.gstIncluded,
    engine_version: result.engineVersion, assumption_version: result.assumptionVersion, created_at: now, created_by: 'website',
  };
  const channels = result.delivery.rows.map((r) => {
    const c = assumptions.channels[r.key] || {};
    return { id: newId(), estimate_id: estimateId, channel: r.key, media_budget: round2(r.spend), pricing_model: c.pricingModel, cpm: c.cpm ?? null, cpc: c.cpc ?? null, ctr: c.ctr ?? null, interaction_rate: c.interactionRate ?? null, allocation_pct: (budgetInput.channels.find((x) => x.key === r.key) || {}).pct ?? null };
  });
  const b = result.budget;
  const costs = [
    ['media', 'Media spend', b.media], ['growthx_fee', 'GrowthX service fee', b.fee],
    ['production', 'Production / creative', b.production], ['other', 'Other campaign costs', b.other],
  ].map(([cost_type, description, amount]) => ({ id: newId(), estimate_id: estimateId, cost_type, description, amount: round2(amount), taxable: true }));
  const d = result.delivery;
  const funnel = { id: newId(), estimate_id: estimateId, impressions: round0(d.impressions), estimated_reach: d.reach == null ? null : round0(d.reach), clicks: round0(d.clicks), interactions: round0(d.interactions), leads: d.leads == null ? null : round0(d.leads), orders: result.outcome.orders ?? null, aov: assumptions.aov, gross_margin_pct: assumptions.grossMargin, refund_rate_pct: assumptions.refundRate, orders_source: result.ordersSource };
  const sources = result.assumptionList.map((a) => ({ id: newId(), estimate_id: estimateId, metric_name: a.metric, value: a.value, source_type: a.sourceType, source_name: a.sourceName, source_date: a.sourceDate || null, confidence_label: a.confidence || 'unvalidated' }));
  const o = result.outcome;
  const results = o.status === 'ok'
    ? { id: newId(), estimate_id: estimateId, gross_revenue: round2(o.grossRevenue), net_revenue: round2(o.netRevenue), gross_profit: round2(o.grossProfit), media_spend: round2(o.media), growthx_fee: round2(o.fee), production_cost: round2(o.production), other_costs: round2(o.other), tax_amount: round2(b.gst), total_campaign_cost: round2(o.totalCost), net_contribution: round2(o.netContribution), roas: o.roas, cpa: o.cpa, break_even_orders: o.breakEvenOrders, gst_counted_as_cost: Boolean(roiInput.gstAsCost) }
    : { id: newId(), estimate_id: estimateId, status: 'insufficient_information', media_spend: round2(b.media), growthx_fee: round2(b.fee), tax_amount: round2(b.gst) };
  return { client, campaign, estimate, channels, costs, funnel, sources, results };
}

/** Contact enquiry / studio records (future tables contact_enquiries, studio_uploads, generated_banners). */
export const newEnquiry = (type, payload) => ({ id: newId(), type, payload, created_at: new Date().toISOString() });
export const newStudioUpload = (file) => ({ id: newId(), file_name: file?.name, mime_type: file?.type, size_bytes: file?.size, created_at: new Date().toISOString() });
export const newGeneratedBanner = (brief, mode) => ({ id: newId(), brief, mode, created_at: new Date().toISOString() });

const round2 = (n) => (n == null ? null : Math.round(n * 100) / 100);
const round0 = (n) => (n == null ? null : Math.round(n));
