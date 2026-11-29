import { Megaphone, MousePointerClick, UserPlus, ShoppingBag } from 'lucide-react';
import { Text, Select, Slider } from './fields';
import { INDUSTRIES, OBJECTIVES, CONVERSION_ACTIONS, CAMPAIGN_TYPES, BUSINESS_CATEGORIES } from '../services/calculatorService';
import { num } from '../services/format';

const OBJ_ICONS = { awareness: Megaphone, traffic: MousePointerClick, leads: UserPlus, sales: ShoppingBag };
const DEFAULT_ACTION = { awareness: 'click', traffic: 'click', leads: 'enquiry', sales: 'purchase' };
const PLACES = ['Guwahati, Assam', 'Assam (statewide)', 'North East India', 'Shillong, Meghalaya', 'Kolkata, West Bengal', 'Pan-India', 'Online only'];

/** Section 1 — Campaign brief (Layer 1: market potential). */
export default function CampaignBrief({ brief, set, errors, market, onIndustry }) {
  return (
    <div className="cstep">
      <h3>Tell us about the campaign</h3>
      <p className="cstep-sub">A few basics so the estimate fits your business. Your industry only pre-fills assumptions you can see and edit later.</p>
      <div className="cgrid">
        <Text id="b_name" label="Business or brand name" optional value={brief.businessName} onChange={(v) => set({ businessName: v })} placeholder="e.g. Brahmaputra Tea Co." />
        <Text id="b_prod" label="Product or service to promote" optional value={brief.product} onChange={(v) => set({ product: v })} placeholder="e.g. Festive gift boxes" />
        <Select id="b_ind" label="Industry" value={brief.industry} onChange={onIndustry} error={errors.industry} options={Object.entries(INDUSTRIES).map(([value, x]) => ({ value, label: x.label }))} />
        <Select id="b_cat" label="Business category" value={brief.category} onChange={(v) => set({ category: v })} options={BUSINESS_CATEGORIES} />
        <Text id="b_loc" label="Campaign location" value={brief.location} onChange={(v) => set({ location: v })} placeholder="City, region or ‘Online only’" error={errors.location} list="gx-places" />
        <datalist id="gx-places">{PLACES.map((p) => <option key={p} value={p} />)}</datalist>
        <Select id="b_type" label="Campaign type" value={brief.campaignType} onChange={(v) => set({ campaignType: v })} options={CAMPAIGN_TYPES} />
      </div>

      <span className="cf-label" id="obj-l">Campaign objective</span>
      <div className="objs" role="radiogroup" aria-labelledby="obj-l">
        {OBJECTIVES.map((o) => {
          const I = OBJ_ICONS[o.value];
          return (
            <button type="button" key={o.value} role="radio" aria-checked={brief.objective === o.value} className={`obj${brief.objective === o.value ? ' on' : ''}`} onClick={() => set({ objective: o.value, conversionAction: DEFAULT_ACTION[o.value] })}>
              <I size={22} /><b>{o.label}</b><small>{o.hint}</small>
            </button>
          );
        })}
      </div>
      {errors.objective && <span className="cf-err">{errors.objective}</span>}

      <div className="cgrid">
        <Text id="b_aud" label="Target customer" value={brief.targetAudience} onChange={(v) => set({ targetAudience: v })} placeholder="e.g. Working professionals, 25–45, Guwahati" maxLength={160} />
        <Select id="b_conv" label="Primary conversion action" value={brief.conversionAction} onChange={(v) => set({ conversionAction: v })} options={CONVERSION_ACTIONS} />
      </div>
      <Slider id="b_months" label="Campaign duration" kind="num" suffix=" months" min={1} max={24} step={1} value={brief.months} onChange={(v) => set({ months: Math.round(v) })} />
      <div className="cgrid">
        <Text id="b_aud_n" label="Estimated addressable audience" optional value={brief.addressableAudience} onChange={(v) => set({ addressableAudience: v.replace(/[^\d]/g, '') })} placeholder="e.g. 250000" error={errors.addressableAudience} hint="Your own estimate of people you could reach. Not calculated by GrowthX in this version." />
        <div className="cf"><label>Currency &amp; tax</label><div className="cf-static">INR (₹) · GST treatment is set in the next step</div></div>
      </div>

      <div className="brief-card" aria-live="polite">
        <span className="est-label">Market potential · campaign brief</span>
        <p><b>{market.businessName}</b>{market.product ? ` — ${market.product}` : ''} · {market.industryLabel} · {market.objectiveLabel} · {market.months} month{market.months > 1 ? 's' : ''}{market.location ? ` · ${market.location}` : ''}</p>
        <p>{market.targetAudience ? `Audience: ${market.targetAudience}. ` : ''}Success is measured as: {market.conversionLabel.toLowerCase()}.</p>
        <p className="aud">{market.audience ? <>Addressable audience: <b>{num(market.audience.value)}</b> people <em>({market.audience.source})</em></> : market.audienceNote}</p>
      </div>
    </div>
  );
}
