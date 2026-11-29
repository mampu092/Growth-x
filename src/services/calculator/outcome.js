/**
 * LAYER 3 — BUSINESS OUTCOME (Section 4: Simple ROI).
 *   Gross revenue   = orders × AOV
 *   Net revenue     = gross revenue × (1 − refund rate)
 *   Gross profit    = net revenue × gross margin
 *   Campaign cost   = media + GrowthX fee + production + other (+ GST only if not recoverable)
 *   Net contribution= gross profit − campaign cost
 *   ROAS            = net (attributed) revenue ÷ media spend        (N/A if media = 0)
 *   ROI %           = net contribution ÷ campaign cost × 100        (N/A if cost = 0)
 *   Break-even      = campaign cost ÷ (AOV × margin × (1 − refund)) (N/A if denominator = 0)
 *   CPA             = campaign cost ÷ orders                         (N/A if orders = 0)
 */
export function computeOutcome(o) {
  const orders = o.orders == null || o.orders === '' ? null : Math.max(0, Number(o.orders));
  const aov = o.aov == null || o.aov === '' ? null : Math.max(0, Number(o.aov));
  const margin = Math.min(1, Math.max(0, Number(o.grossMargin) || 0));
  const refund = Math.min(1, Math.max(0, Number(o.refundRate) || 0));
  const media = Math.max(0, Number(o.media) || 0);
  const fee = Math.max(0, Number(o.fee) || 0);
  const production = Math.max(0, Number(o.production) || 0);
  const other = Math.max(0, Number(o.other) || 0);
  const gst = o.gstAsCost ? Math.max(0, Number(o.gst) || 0) : 0;
  const totalCost = media + fee + production + other + gst;

  if (orders == null || aov == null || aov === 0) {
    return {
      status: 'insufficient',
      message: orders == null
        ? 'Not enough information — this objective does not estimate orders yet. Enter an expected number of orders to see revenue.'
        : 'Not enough information — enter your average order value.',
      totalCost, media, fee, production, other, gst,
    };
  }
  const grossRevenue = orders * aov;
  const netRevenue = grossRevenue * (1 - refund);
  const grossProfit = netRevenue * margin;
  const netContribution = grossProfit - totalCost;
  const unitProfit = aov * margin * (1 - refund);
  return {
    status: 'ok',
    orders, aov, margin, refund,
    grossRevenue, netRevenue, grossProfit,
    media, fee, production, other, gst, totalCost,
    netContribution,
    roas: media > 0 ? netRevenue / media : null,
    roi: totalCost > 0 ? (netContribution / totalCost) * 100 : null,
    breakEvenOrders: unitProfit > 0 ? totalCost / unitProfit : null,
    cpa: orders > 0 ? totalCost / orders : null,
  };
}
