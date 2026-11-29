/**
 * Default assumptions. EVERY value here is ILLUSTRATIVE: a starting point for
 * planning, not a verified local market benchmark. The UI shows the source and
 * date next to each value and lets the user replace it.
 *
 * Rates are stored as DECIMALS (0.012 = 1.2%). Money is INR.
 */
export const ASSUMPTION_VERSION = '2026-11-v1';
export const DEFAULT_SOURCE = { sourceType: 'illustrative', sourceName: 'GrowthX planning default', sourceDate: '2026-11', confidence: 'unvalidated' };

export const SOURCE_TYPES = [
  { value: 'illustrative', label: 'Illustrative default' },
  { value: 'user_input', label: 'Client-provided' },
  { value: 'vendor_quote', label: 'Vendor quote' },
  { value: 'internal_benchmark', label: 'GrowthX historical data' },
];

/**
 * pricingModel:
 *  cpm        cost per 1,000 measured digital impressions (or sends)
 *  cpc        cost per click
 *  ots        cost per 1,000 estimated opportunities-to-see (offline, NOT measured impressions)
 *  fixed_fee  retainer with no media delivery (SEO); organic visits are user-entered
 *  quoted     vendor-quoted, no delivery estimate
 */
export const CHANNELS = {
  google:    { label: 'Google Ads',         group: 'digital', pricingModel: 'cpc', cpc: 25 },
  meta:      { label: 'Meta Ads',           group: 'digital', pricingModel: 'cpm', cpm: 120, ctr: 0.009 },
  instagram: { label: 'Instagram',          group: 'digital', pricingModel: 'cpm', cpm: 140, ctr: 0.008 },
  linkedin:  { label: 'LinkedIn',           group: 'digital', pricingModel: 'cpm', cpm: 450, ctr: 0.005 },
  inapp:     { label: 'In-app advertising', group: 'digital', pricingModel: 'cpm', cpm: 110, ctr: 0.012 },
  push:      { label: 'Push notifications', group: 'digital', pricingModel: 'cpm', cpm: 200, ctr: 0.03, unit: 'sends' },
  smsEmail:  { label: 'SMS and email',      group: 'digital', pricingModel: 'cpm', cpm: 250, ctr: 0.015, unit: 'messages' },
  truck:     { label: 'Truck advertising',  group: 'offline', pricingModel: 'ots', cpm: 45, interactionRate: 0 },
  airport:   { label: 'Airport advertising',group: 'offline', pricingModel: 'ots', cpm: 320, interactionRate: 0 },
  seo:       { label: 'SEO',                group: 'organic', pricingModel: 'fixed_fee', organicVisits: 0 },
  other:     { label: 'Other channels',     group: 'other',   pricingModel: 'quoted' },
};

export const OBJECTIVES = [
  { value: 'awareness', label: 'Brand awareness', hint: 'Be seen by more of the right people' },
  { value: 'traffic',   label: 'Website traffic', hint: 'Bring visitors to your site or store' },
  { value: 'leads',     label: 'Lead generation', hint: 'Enquiries, calls and sign-ups' },
  { value: 'sales',     label: 'Sales & conversions', hint: 'Orders and purchases' },
];

export const CONVERSION_ACTIONS = [
  { value: 'click', label: 'Click / visit' },
  { value: 'enquiry', label: 'Enquiry' },
  { value: 'qualified_lead', label: 'Qualified lead' },
  { value: 'booking', label: 'Booking' },
  { value: 'purchase', label: 'Purchase' },
];

export const CAMPAIGN_TYPES = ['Product or service launch', 'Always-on growth', 'Seasonal / festive', 'Promotion or offer', 'Brand building', 'Store or site opening'];
export const BUSINESS_CATEGORIES = ['Product brand', 'Service business', 'Retail store', 'Online store', 'B2B company', 'Institution'];

/**
 * Industry presets ONLY prefill editable assumptions. They are not facts and
 * are always shown with the "Illustrative" label.
 * aov ₹, grossMargin, leadRate (leads ÷ visits), purchaseRate (purchases ÷ visits)
 */
export const INDUSTRIES = {
  retail:      { label: 'Retail & lifestyle',         aov: 2500,   grossMargin: 0.40, leadRate: 0.04, purchaseRate: 0.02 },
  fmcg:        { label: 'FMCG, food & beverage',      aov: 600,    grossMargin: 0.25, leadRate: 0.03, purchaseRate: 0.025 },
  realEstate:  { label: 'Real estate',                aov: 5000000,grossMargin: 0.15, leadRate: 0.03, purchaseRate: 0.001 },
  education:   { label: 'Education',                  aov: 60000,  grossMargin: 0.45, leadRate: 0.05, purchaseRate: 0.004 },
  healthcare:  { label: 'Healthcare & wellness',      aov: 1500,   grossMargin: 0.35, leadRate: 0.05, purchaseRate: 0.015 },
  technology:  { label: 'Technology & SaaS',          aov: 30000,  grossMargin: 0.70, leadRate: 0.04, purchaseRate: 0.005 },
  logistics:   { label: 'Logistics & B2B services',   aov: 150000, grossMargin: 0.20, leadRate: 0.03, purchaseRate: 0.002 },
  hospitality: { label: 'Hospitality & travel',       aov: 8000,   grossMargin: 0.30, leadRate: 0.04, purchaseRate: 0.01 },
  services:    { label: 'Professional services',      aov: 40000,  grossMargin: 0.50, leadRate: 0.05, purchaseRate: 0.004 },
  other:       { label: 'Other',                      aov: 2000,   grossMargin: 0.30, leadRate: 0.04, purchaseRate: 0.015 },
};

export const GST_RATE_DEFAULT = 0.18;

/** Build the editable assumption set for a given industry. */
export function defaultAssumptions(industryKey = 'retail') {
  const ind = INDUSTRIES[industryKey] || INDUSTRIES.other;
  const channels = {};
  for (const [key, c] of Object.entries(CHANNELS)) {
    channels[key] = { ...c, source: { ...DEFAULT_SOURCE } };
  }
  return {
    version: ASSUMPTION_VERSION,
    channels,
    frequency: 0,                 // 0 = do not estimate unique reach
    leadRate: ind.leadRate,       // leads ÷ eligible visits/interactions
    leadToCustomer: null,         // must be supplied by the client (never invented)
    purchaseRate: ind.purchaseRate, // purchases ÷ eligible visits
    aov: ind.aov,
    grossMargin: ind.grossMargin,
    refundRate: 0,
    sources: {
      leadRate: { ...DEFAULT_SOURCE },
      purchaseRate: { ...DEFAULT_SOURCE },
      aov: { ...DEFAULT_SOURCE },
      grossMargin: { ...DEFAULT_SOURCE },
      leadToCustomer: { sourceType: 'user_input', sourceName: 'Client', sourceDate: '', confidence: 'unvalidated' },
    },
  };
}
