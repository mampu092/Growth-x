// Run with: npm test   (Node's built-in test runner, no extra dependencies)
import test from 'node:test';
import assert from 'node:assert/strict';
import { computeBudget, computeDelivery, computeOutcome, defaultAssumptions } from '../src/services/calculator/index.js';

const near = (a, b, eps = 0.01) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);
const baseBudget = { basis: 'total', amount: 100000, months: 1, gstEnabled: false, gstIncluded: false, gstRate: 0.18, feeType: 'percent', feePercent: 0.15, production: 0, other: 0, channels: [{ key: 'meta', pct: 1 }] };

test('budget: fee comes out of the total budget (no double counting)', () => {
  const b = computeBudget({ ...baseBudget, amount: 115000 });
  near(b.media, 100000); near(b.fee, 15000); near(b.media + b.fee, 115000);
});
test('budget: GST inclusive vs exclusive', () => {
  const inc = computeBudget({ ...baseBudget, amount: 118000, gstEnabled: true, gstIncluded: true, feePercent: 0 });
  near(inc.preTax, 100000); near(inc.gst, 18000); near(inc.totalOutlay, 118000);
  const exc = computeBudget({ ...baseBudget, amount: 100000, gstEnabled: true, gstIncluded: false, feePercent: 0 });
  near(exc.gst, 18000); near(exc.totalOutlay, 118000);
});
test('budget: monthly basis multiplies by months; costs reconcile', () => {
  const b = computeBudget({ ...baseBudget, basis: 'monthly', amount: 50000, months: 6, production: 30000, other: 10000 });
  near(b.preTax, 300000); near(b.media + b.fee + b.production + b.other, 300000);
});
test('budget: allocation must equal media budget, otherwise warns', () => {
  const ok = computeBudget({ ...baseBudget, channels: [{ key: 'meta', pct: 0.6 }, { key: 'google', pct: 0.4 }] });
  assert.equal(ok.warnings.length, 0);
  const under = computeBudget({ ...baseBudget, channels: [{ key: 'meta', pct: 0.6 }] });
  assert.equal(under.warnings.length, 1);
  const over = computeBudget({ ...baseBudget, channels: [{ key: 'meta', pct: 0.8 }, { key: 'google', pct: 0.4 }] });
  assert.match(over.warnings[0], /over-allocated/);
});
test('budget: costs above budget produce an error, media never negative', () => {
  const b = computeBudget({ ...baseBudget, amount: 10000, production: 20000 });
  assert.ok(b.errors.length > 0); assert.equal(b.media, 0);
});
test('delivery: impressions = spend / CPM × 1000, clicks = impressions × CTR', () => {
  const a = defaultAssumptions('retail');
  const b = computeBudget({ ...baseBudget, feePercent: 0 });
  const d = computeDelivery(b, a, 'traffic');
  near(d.impressions, 100000 / 120 * 1000, 0.5); near(d.clicks, d.impressions * 0.009, 0.5);
  assert.equal(d.leads, null); assert.equal(d.orders, null);
});
test('delivery: offline channels give opportunities-to-see, never fabricated clicks', () => {
  const a = defaultAssumptions('retail');
  const b = computeBudget({ ...baseBudget, feePercent: 0, channels: [{ key: 'truck', pct: 1 }] });
  const d = computeDelivery(b, a, 'leads');
  assert.ok(d.ots > 0); assert.equal(d.clicks, 0); assert.equal(d.interactions, 0); assert.equal(d.leads, 0);
});
test('delivery: leads campaign does not invent orders without lead-to-customer rate', () => {
  const a = defaultAssumptions('retail');
  const b = computeBudget({ ...baseBudget, feePercent: 0, channels: [{ key: 'google', pct: 1 }] });
  const d = computeDelivery(b, a, 'leads');
  near(d.clicks, 4000); near(d.leads, 160); assert.equal(d.orders, null);
  const d2 = computeDelivery(b, { ...a, leadToCustomer: 0.1 }, 'leads');
  near(d2.orders, 16);
});
test('outcome: formulas match the spec', () => {
  const o = computeOutcome({ orders: 100, aov: 2000, grossMargin: 0.4, refundRate: 0.1, media: 50000, fee: 10000, production: 5000, other: 5000 });
  near(o.grossRevenue, 200000); near(o.netRevenue, 180000); near(o.grossProfit, 72000);
  near(o.totalCost, 70000); near(o.netContribution, 2000); near(o.roas, 3.6);
  near(o.roi, 2000 / 70000 * 100); near(o.breakEvenOrders, 70000 / (2000 * 0.4 * 0.9)); near(o.cpa, 700);
});
test('outcome: zero media spend gives ROAS N/A', () => {
  const o = computeOutcome({ orders: 10, aov: 1000, grossMargin: 0.5, media: 0, fee: 1000 });
  assert.equal(o.roas, null);
});
test('outcome: zero orders and 100% refunds handled safely; contribution can be negative', () => {
  const z = computeOutcome({ orders: 0, aov: 1000, grossMargin: 0.5, media: 1000 });
  assert.equal(z.cpa, null); assert.ok(z.netContribution < 0);
  const r = computeOutcome({ orders: 10, aov: 1000, grossMargin: 0.5, refundRate: 1, media: 1000 });
  near(r.netRevenue, 0); assert.equal(r.breakEvenOrders, null);
});
test('outcome: 0% margin → break-even N/A, all costs zero → ROI N/A', () => {
  assert.equal(computeOutcome({ orders: 10, aov: 1000, grossMargin: 0, media: 1000 }).breakEvenOrders, null);
  assert.equal(computeOutcome({ orders: 10, aov: 1000, grossMargin: 0.5 }).roi, null);
});
test('outcome: missing orders → insufficient information', () => {
  assert.equal(computeOutcome({ orders: null, aov: 1000 }).status, 'insufficient');
});
test('outcome: GST counted only when marked non-recoverable', () => {
  const a = computeOutcome({ orders: 10, aov: 1000, grossMargin: 0.5, media: 1000, gst: 180, gstAsCost: false });
  const b = computeOutcome({ orders: 10, aov: 1000, grossMargin: 0.5, media: 1000, gst: 180, gstAsCost: true });
  near(b.totalCost - a.totalCost, 180);
});
