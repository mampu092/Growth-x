import { Info } from 'lucide-react';
import { Metric, NumInput, SourceSelect, Slider, EstLabel } from './fields';
import { CHANNELS } from '../services/calculatorService';
import { inr, numShort, num } from '../services/format';

/** Section 3 — Delivery & response estimate (Layer 2). */
export default function DeliveryEstimator({ delivery: d, budget, brief, assumptions: a, setA }) {
  const obj = brief.objective;
  const setCh = (key, patch) => setA({ channels: { ...a.channels, [key]: { ...a.channels[key], ...patch } } });
  const used = budget.allocation.map((x) => x.key);
  const maxStage = Math.max(d.impressions, 1);
  const funnel = [
    { l: 'Impressions', v: d.impressions, show: d.impressions > 0 },
    { l: 'Clicks', v: d.clicks, show: d.clicks > 0 },
    { l: 'Offline interactions', v: d.interactions, show: d.interactions > 0 },
    { l: 'Leads', v: d.leads, show: d.showLeads && d.leads != null },
    { l: obj === 'leads' ? 'Customers' : 'Orders', v: d.orders, show: d.showOrders && d.orders != null },
  ].filter((x) => x.show);
  return (
    <div className="cstep">
      <h3>What the budget could deliver</h3>
      <p className="cstep-sub">Media spend turned into a simple funnel, using only the stages that matter for <b>{obj === 'awareness' ? 'brand awareness' : obj === 'traffic' ? 'website traffic' : obj === 'leads' ? 'lead generation' : 'sales'}</b>. Not every impression becomes a customer.</p>
      <EstLabel />
      <div className="mts">
        <Metric big label="Estimated impressions" value={d.impressions} format={numShort} sub="Measured digital views / sends" />
        {d.reach != null && <Metric big label="Estimated unique reach" value={d.reach} format={numShort} sub={`At ${a.frequency}× average frequency`} />}
        {d.ots > 0 && <Metric big label="Opportunities to see" value={d.ots} format={numShort} sub="Offline estimate — not measured impressions" />}
        <Metric big label="Estimated clicks" value={d.clicks} format={numShort} sub={d.cpc ? `${inr(d.cpc)} per click` : 'Digital channels only'} />
        {d.interactions > 0 && <Metric label="Offline interactions" value={d.interactions} format={numShort} sub="QR scans / calls (your rate)" />}
        {d.showLeads && <Metric big tone="g" label="Estimated leads" value={d.leads} format={num} sub={d.cpl ? `${inr(d.cpl)} media cost per lead` : ''} />}
        {d.showOrders && <Metric big tone="g" label={obj === 'leads' ? 'Estimated customers' : 'Estimated orders'} value={d.orders} format={num} sub={d.mediaCpa ? `${inr(d.mediaCpa)} media cost each` : ''} note={d.ordersNote} na="Not enough information" />}
      </div>
      {!d.showOrders && <p className="cnote"><Info size={14} /> {d.ordersNote}</p>}

      {funnel.length > 1 && (
        <div className="funnel2" aria-label="Funnel">
          {funnel.map((f) => (
            <div key={f.l}><span>{f.l}</span><i style={{ width: `${Math.max(2, (Math.log10((f.v || 0) + 1) / Math.log10(maxStage + 1)) * 100)}%` }} /><b>{num(f.v)}</b></div>
          ))}
          <small>Bar lengths use a log scale so small stages stay visible.</small>
        </div>
      )}

      {(obj === 'leads' || obj === 'sales') && (
        <div className="ccard">
          <span className="cf-label">Conversion assumptions</span>
          {obj === 'leads' && (
            <>
              <div className="as-row"><span>Lead conversion rate <small>leads ÷ visits &amp; interactions</small></span><NumInput kind="pct" label="Lead conversion rate" value={a.leadRate} onChange={(v) => setA({ leadRate: v, sources: { ...a.sources, leadRate: { ...a.sources.leadRate, sourceType: 'user_input' } } })} /><SourceSelect label="lead rate" source={a.sources.leadRate} onChange={(s) => setA({ sources: { ...a.sources, leadRate: s } })} /></div>
              <div className="as-row"><span>Lead-to-customer rate <small>customers ÷ leads — from your sales team</small></span><NumInput kind="pct" allowEmpty placeholder="e.g. 10" label="Lead-to-customer rate" value={a.leadToCustomer} onChange={(v) => setA({ leadToCustomer: v })} /><span className="src-fixed">Client-provided</span></div>
            </>
          )}
          {obj === 'sales' && (
            <div className="as-row"><span>Purchase rate <small>purchases ÷ visits &amp; interactions</small></span><NumInput kind="pct" label="Purchase rate" value={a.purchaseRate} onChange={(v) => setA({ purchaseRate: v, sources: { ...a.sources, purchaseRate: { ...a.sources.purchaseRate, sourceType: 'user_input' } } })} /><SourceSelect label="purchase rate" source={a.sources.purchaseRate} onChange={(s) => setA({ sources: { ...a.sources, purchaseRate: s } })} /></div>
          )}
        </div>
      )}

      <details className="adv">
        <summary>Advanced assumptions <small>media rates, click-through and reach</small></summary>
        <p className="cnote"><Info size={14} /> Defaults are illustrative planning values, not verified local benchmarks. Replace them with vendor quotes or your own data and mark the source.</p>
        <div className="as-tbl" role="table">
          <div className="as-h" role="row"><span>Channel</span><span>Rate</span><span>CTR / interaction</span><span>Source</span></div>
          {used.map((k) => {
            const c = a.channels[k];
            return (
              <div className="as-r" role="row" key={k}>
                <span>{CHANNELS[k].label}<small>{c.pricingModel === 'cpm' ? `cost / 1,000 ${c.unit || 'impressions'}` : c.pricingModel === 'cpc' ? 'cost per click' : c.pricingModel === 'ots' ? 'cost / 1,000 opportunities to see' : c.pricingModel === 'fixed_fee' ? 'retainer — organic visits / month' : 'vendor-quoted'}</small></span>
                <span>
                  {(c.pricingModel === 'cpm' || c.pricingModel === 'ots') && <NumInput label={`${c.label} rate`} value={c.cpm} min={1} onChange={(v) => setCh(k, { cpm: v })} />}
                  {c.pricingModel === 'cpc' && <NumInput label={`${c.label} CPC`} value={c.cpc} min={0.5} onChange={(v) => setCh(k, { cpc: v })} />}
                  {c.pricingModel === 'fixed_fee' && <NumInput kind="num" label="Expected organic visits per month" value={c.organicVisits} onChange={(v) => setCh(k, { organicVisits: v })} />}
                  {c.pricingModel === 'quoted' && <em>No estimate</em>}
                </span>
                <span>
                  {c.pricingModel === 'cpm' && <NumInput kind="pct" label={`${c.label} CTR`} value={c.ctr} onChange={(v) => setCh(k, { ctr: v })} />}
                  {c.pricingModel === 'ots' && <NumInput kind="pct" label={`${c.label} interaction rate`} value={c.interactionRate} onChange={(v) => setCh(k, { interactionRate: v })} />}
                  {(c.pricingModel === 'cpc' || c.pricingModel === 'fixed_fee' || c.pricingModel === 'quoted') && <em>—</em>}
                </span>
                <span><SourceSelect label={c.label} source={c.source} onChange={(s) => setCh(k, { source: s })} /></span>
              </div>
            );
          })}
        </div>
        <Slider id="freq" label="Average frequency (to estimate unique reach)" kind="num" suffix="×" min={0} max={10} step={0.5} value={a.frequency} onChange={(v) => setA({ frequency: v })} hint="0 = don’t estimate reach. Reach = impressions ÷ frequency." />
      </details>
    </div>
  );
}
