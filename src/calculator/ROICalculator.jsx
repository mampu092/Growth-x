import { Info, RotateCcw } from 'lucide-react';
import { Slider, Toggle, NumInput, SourceSelect, EstLabel } from './fields';
import { inr, inrShort, num, x } from '../services/format';

/** Section 4 — Simple ROI calculator (Layer 3: business outcome). */
export default function ROICalculator({ outcome: o, delivery, budget, assumptions: a, setA, roi, setRoi, objective }) {
  const ordersFromEstimate = delivery.orders;
  const overridden = roi.ordersOverride !== '' && roi.ordersOverride != null;
  const ok = o.status === 'ok';
  const pos = ok && o.netContribution >= 0;
  return (
    <div className="cstep">
      <h3>What it could mean financially</h3>
      <p className="cstep-sub">The fewest inputs needed for an honest estimate. Every campaign cost is deducted — media, GrowthX fee, production and other costs.</p>
      <div className="ccard">
        <div className="as-row">
          <span>Estimated {objective === 'leads' ? 'customers' : 'orders'} <small>{overridden ? 'your figure' : ordersFromEstimate != null ? 'from the delivery estimate' : 'not estimated for this objective — enter your own'}</small></span>
          <NumInput kind="num" allowEmpty label="Estimated orders" placeholder={ordersFromEstimate != null ? String(Math.round(ordersFromEstimate)) : 'e.g. 120'} value={overridden ? roi.ordersOverride : (ordersFromEstimate != null ? Math.round(ordersFromEstimate) : null)} onChange={(v) => setRoi({ ordersOverride: v == null ? '' : v })} />
          {overridden ? <button type="button" className="link" onClick={() => setRoi({ ordersOverride: '' })}><RotateCcw size={13} /> Use estimate</button> : <span />}
        </div>
        <Slider id="aov" label="Average order / deal value" min={50} max={50000000} logScale value={a.aov} onChange={(v) => setA({ aov: Math.round(v), sources: { ...a.sources, aov: { ...a.sources.aov, sourceType: 'user_input' } } })} />
        <div className="src-line">Source: <SourceSelect label="order value" source={a.sources.aov} onChange={(s) => setA({ sources: { ...a.sources, aov: s } })} /></div>
        <Slider id="gm" label="Gross margin" kind="pct" min={0} max={0.95} step={0.01} value={a.grossMargin} onChange={(v) => setA({ grossMargin: v, sources: { ...a.sources, grossMargin: { ...a.sources.grossMargin, sourceType: 'user_input' } } })} />
        <div className="src-line">Source: <SourceSelect label="gross margin" source={a.sources.grossMargin} onChange={(s) => setA({ sources: { ...a.sources, grossMargin: s } })} /></div>
        <Slider id="rf" label="Refunds / cancellations (optional)" kind="pct" min={0} max={1} step={0.01} value={a.refundRate} onChange={(v) => setA({ refundRate: v })} />
        <div className="cost-lines">
          <span>Media spend <b>{inr(budget.media)}</b></span><span>GrowthX fee <b>{inr(budget.fee)}</b></span>
          <span>Production <b>{inr(budget.production)}</b></span><span>Other costs <b>{inr(budget.other)}</b></span>
          <small>From the budget step</small>
        </div>
        {budget.gst > 0 && <Toggle id="gst_cost" label="Count GST as a cost" desc="Turn on only if you cannot claim input tax credit." checked={roi.gstAsCost} onChange={(v) => setRoi({ gstAsCost: v })} />}
      </div>

      <EstLabel />
      {!ok ? (
        <div className="fin insuff"><Info size={18} /><p>{o.message}</p></div>
      ) : (
        <div className={`fin ${pos ? 'pos' : 'neg'}`}>
          <div className="fin-top">
            <div><span>You invest</span><b>{inr(o.totalCost)}</b></div>
            <div><span>Estimated revenue</span><b>{inr(o.netRevenue)}</b>{o.refund > 0 && <small>{inr(o.grossRevenue)} before refunds</small>}</div>
            <div><span>Gross profit</span><b>{inr(o.grossProfit)}</b><small>at {Math.round(o.margin * 100)}% margin</small></div>
          </div>
          <div className="fin-mid"><span>Net contribution after all campaign costs</span><b>{inr(o.netContribution)}</b><small>{pos ? 'Estimated to cover its costs' : 'Estimated not to cover its costs at these inputs'}</small></div>
          <div className="fin-bot">
            <div><span>Advertising ROAS</span><b>{x(o.roas)}</b><small>revenue ÷ media spend</small></div>
            <div><span>Campaign ROI</span><b>{o.roi == null ? 'N/A' : `${o.roi.toFixed(1)}%`}</b><small>contribution ÷ total cost</small></div>
            <div><span>Break-even</span><b>{o.breakEvenOrders == null ? 'N/A' : num(Math.ceil(o.breakEvenOrders))}</b><small>{objective === 'leads' ? 'customers' : 'orders'} needed</small></div>
            <div><span>Cost per acquisition</span><b>{o.cpa == null ? 'N/A' : inrShort(o.cpa)}</b><small>all costs ÷ {objective === 'leads' ? 'customers' : 'orders'}</small></div>
          </div>
        </div>
      )}

      <details className="adv">
        <summary>How is this calculated?</summary>
        <ul className="formulas">
          <li><b>Gross revenue</b> = orders × average order value {ok && <em>= {num(o.orders)} × {inr(o.aov)} = {inr(o.grossRevenue)}</em>}</li>
          <li><b>Net revenue</b> = gross revenue × (1 − refund rate) {ok && <em>= {inr(o.netRevenue)}</em>}</li>
          <li><b>Gross profit</b> = net revenue × gross margin {ok && <em>= {inr(o.grossProfit)}</em>}</li>
          <li><b>Total campaign cost</b> = media + GrowthX fee + production + other{roi.gstAsCost ? ' + GST' : ''} <em>= {inr(o.totalCost)}</em></li>
          <li><b>Net contribution</b> = gross profit − total campaign cost {ok && <em>= {inr(o.netContribution)}</em>}</li>
          <li><b>Advertising ROAS</b> = net revenue ÷ media spend (N/A when media spend is zero)</li>
          <li><b>Campaign ROI</b> = net contribution ÷ total campaign cost × 100</li>
          <li><b>Break-even</b> = total cost ÷ (order value × margin × (1 − refund rate))</li>
        </ul>
        <p className="cnote">Gross profit is not net profit: overheads, salaries and taxes on profit are not included. Estimates are not guarantees.</p>
      </details>
    </div>
  );
}
