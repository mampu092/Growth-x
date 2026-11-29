/**
 * LAYER 1 — MARKET POTENTIAL (Section 1: Campaign brief).
 * Version 1 does not calculate geographic population or migration scores.
 * It structures the brief and returns a client-provided audience estimate
 * only when the client supplies one.
 */
import { INDUSTRIES, OBJECTIVES, CONVERSION_ACTIONS } from './assumptions.js';

export function marketPotential(brief) {
  const ind = INDUSTRIES[brief.industry];
  const obj = OBJECTIVES.find((o) => o.value === brief.objective);
  const action = CONVERSION_ACTIONS.find((a) => a.value === brief.conversionAction);
  const audience = Number(brief.addressableAudience) > 0
    ? { value: Number(brief.addressableAudience), source: 'Client-provided estimate' }
    : null;
  return {
    businessName: brief.businessName?.trim() || 'Your business',
    industryLabel: ind ? ind.label : '—',
    objectiveLabel: obj ? obj.label : '—',
    conversionLabel: action ? action.label : '—',
    location: brief.location?.trim() || '',
    targetAudience: brief.targetAudience?.trim() || '',
    product: brief.product?.trim() || '',
    campaignType: brief.campaignType || '',
    months: brief.months,
    audience,
    audienceNote: audience ? null : 'Not enough information — add your own estimate of how many people you can reach, or leave it for a GrowthX market review.',
  };
}
