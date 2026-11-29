import { Metric, EstLabel } from './fields';
import { inr, inrShort, numShort, num, x } from '../services/format';

/** Live key metrics beside the current step (below it on mobile). */
export default function ResultsPanel({ result: r, objective }) {
  const { budget: b, delivery: d, outcome: o } = r;
  return (
    <aside className="rp" aria-live="polite" aria-label="Live estimate">
      <EstLabel>Live scenario estimate</EstLabel>
      <div className="rp-inv"><span>Total client outlay</span><b>{inr(b.totalOutlay)}</b><small>{inrShort(b.media)} media · {inrShort(b.fee)} fee · {inrShort(b.production + b.other)} other{b.gst ? ` · ${inrShort(b.gst)} GST` : ''}</small></div>
      <div className="rp-grid">
        <Metric label="Impressions" value={d.impressions} format={numShort} />
        <Metric label="Clicks" value={d.clicks} format={numShort} />
        {d.showLeads && <Metric label="Leads" value={d.leads} format={num} />}
        {d.showOrders && <Metric label={objective === 'leads' ? 'Customers' : 'Orders'} value={o.status === 'ok' ? o.orders : d.orders} format={num} na="—" />}
        {d.ots > 0 && <Metric label="Offline opportunities to see" value={d.ots} format={numShort} />}
        {d.reach != null && <Metric label="Unique reach" value={d.reach} format={numShort} />}
      </div>
      {o.status === 'ok' ? (
        <div className={`rp-fin ${o.netContribution >= 0 ? 'pos' : 'neg'}`}>
          <div><span>Revenue</span><b>{inrShort(o.netRevenue)}</b></div>
          <div><span>Net contribution</span><b>{inrShort(o.netContribution)}</b></div>
          <div><span>ROAS</span><b>{x(o.roas)}</b></div>
          <div><span>ROI</span><b>{o.roi == null ? 'N/A' : `${o.roi.toFixed(0)}%`}</b></div>
        </div>
      ) : <p className="rp-na">{o.message}</p>}
      {(b.warnings.length > 0 || b.errors.length > 0) && <p className="rp-warn">{b.errors[0] || b.warnings[0]}</p>}
    </aside>
  );
}
