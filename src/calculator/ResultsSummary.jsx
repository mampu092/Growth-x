import { Copy, Download, FileText, CalendarDays, Link2, Save } from 'lucide-react';
import { CHANNELS } from '../services/calculatorService';
import { inr, num, numShort, x } from '../services/format';

export const DISCLAIMER = 'These figures are scenario-based estimates derived from the inputs and assumptions provided. Actual campaign performance may vary and is not guaranteed.';

export function summaryText(r, brief) {
  const { market: m, budget: b, delivery: d, outcome: o } = r;
  const L = [];
  L.push('GROWTHX CAMPAIGN ESTIMATE');
  L.push(`${m.businessName} · ${m.industryLabel} · ${m.objectiveLabel} · ${brief.months} month(s)${m.location ? ` · ${m.location}` : ''}`);
  L.push('', 'Budget');
  L.push(`Total outlay ${inr(b.totalOutlay)} (media ${inr(b.media)}, GrowthX fee ${inr(b.fee)}, production ${inr(b.production)}, other ${inr(b.other)}, GST ${inr(b.gst)})`);
  b.allocation.forEach((a) => L.push(`  • ${CHANNELS[a.key].label}: ${inr(a.amount)} (${Math.round(a.pct * 100)}%)`));
  L.push('', 'Estimated performance');
  L.push(`Impressions ${num(d.impressions)}${d.reach != null ? ` · reach ${num(d.reach)}` : ''}${d.ots ? ` · offline opportunities to see ${num(d.ots)}` : ''} · clicks ${num(d.clicks)}`);
  if (d.showLeads) L.push(`Leads ${num(d.leads)}`);
  if (d.showOrders) L.push(`${brief.objective === 'leads' ? 'Customers' : 'Orders'} ${d.orders == null ? 'not enough information' : num(d.orders)}`);
  L.push('', 'Financial estimate');
  if (o.status === 'ok') {
    L.push(`Revenue ${inr(o.netRevenue)} · gross profit ${inr(o.grossProfit)} · total campaign cost ${inr(o.totalCost)}`);
    L.push(`Net contribution ${inr(o.netContribution)} · ROAS ${x(o.roas)} · ROI ${o.roi == null ? 'N/A' : `${o.roi.toFixed(1)}%`}`);
  } else L.push(o.message);
  L.push('', `Assumptions: ${r.assumptionList.filter((a) => a.sourceType === 'illustrative').length} illustrative defaults, engine v${r.engineVersion}, ${new Date(r.createdAt).toLocaleString('en-IN')}`);
  L.push(DISCLAIMER);
  return L.join('\n');
}

/** Section 5 — Results summary & quote. */
export default function ResultsSummary({ result: r, brief, onCopy, onPrint, onShare, onQuote, onBook, onSave }) {
  const { market: m, budget: b, delivery: d, outcome: o } = r;
  return (
    <div className="cstep cprint">
      <h3>Your campaign estimate</h3>
      <p className="cstep-sub">One shareable summary. Prepared {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} · engine v{r.engineVersion} · assumptions {r.assumptionVersion}</p>
      <div className="sum-grid">
        <section><h4>Campaign overview</h4>
          <dl><dt>Business</dt><dd>{m.businessName}</dd><dt>Industry</dt><dd>{m.industryLabel}</dd><dt>Objective</dt><dd>{m.objectiveLabel}</dd><dt>Duration</dt><dd>{brief.months} month{brief.months > 1 ? 's' : ''}</dd><dt>Location</dt><dd>{m.location || '—'}</dd>{m.targetAudience && <><dt>Audience</dt><dd>{m.targetAudience}</dd></>}</dl>
        </section>
        <section><h4>Budget overview</h4>
          <dl><dt>Total investment</dt><dd><b>{inr(b.totalOutlay)}</b></dd><dt>Media spend</dt><dd>{inr(b.media)}</dd><dt>GrowthX fee</dt><dd>{inr(b.fee)}</dd><dt>Production & other</dt><dd>{inr(b.production + b.other)}</dd><dt>GST</dt><dd>{inr(b.gst)}</dd></dl>
          <ul className="sum-ch">{b.allocation.map((a) => <li key={a.key}>{CHANNELS[a.key].label}<span>{inr(a.amount)}</span></li>)}</ul>
        </section>
        <section><h4>Campaign performance <em>estimated</em></h4>
          <dl><dt>Impressions</dt><dd>{numShort(d.impressions)}</dd>{d.reach != null && <><dt>Unique reach</dt><dd>{numShort(d.reach)}</dd></>}{d.ots > 0 && <><dt>Offline opportunities to see</dt><dd>{numShort(d.ots)}</dd></>}<dt>Clicks / interactions</dt><dd>{num(d.clicks)} / {d.interactions ? num(d.interactions) : 'not measured'}</dd>{d.showLeads && <><dt>Leads</dt><dd>{num(d.leads)}</dd></>}{d.showOrders && <><dt>{brief.objective === 'leads' ? 'Customers' : 'Orders'}</dt><dd>{d.orders == null ? 'Not enough information' : num(d.orders)}</dd></>}</dl>
        </section>
        <section><h4>Financial overview <em>estimated</em></h4>
          {o.status === 'ok' ? (
            <dl><dt>Estimated revenue</dt><dd>{inr(o.netRevenue)}</dd><dt>Gross profit</dt><dd>{inr(o.grossProfit)}</dd><dt>Net contribution</dt><dd className={o.netContribution >= 0 ? 'pos' : 'neg'}><b>{inr(o.netContribution)}</b></dd><dt>Advertising ROAS</dt><dd>{x(o.roas)}</dd><dt>Campaign ROI</dt><dd>{o.roi == null ? 'N/A' : `${o.roi.toFixed(1)}%`}</dd></dl>
          ) : <p className="cnote">{o.message}</p>}
        </section>
      </div>
      <details className="adv" open>
        <summary>Assumptions used</summary>
        <div className="as-list">
          <div className="as-lh"><span>Assumption</span><span>Value</span><span>Source</span><span>Confidence</span></div>
          {r.assumptionList.map((a) => <div key={a.metric}><span>{a.metric}</span><span>{a.value}</span><span>{a.sourceLabel}{a.sourceDate ? ` · ${a.sourceDate}` : ''}</span><span>{a.confidence}</span></div>)}
        </div>
      </details>
      <p className="disc">{DISCLAIMER}</p>
      <div className="sum-acts noprint">
        <button type="button" className="btn btn-red" onClick={onQuote}><FileText size={16} /> Request a formal quotation</button>
        <button type="button" className="btn btn-dark" onClick={onBook}><CalendarDays size={16} /> Book a strategy call</button>
        <button type="button" className="btn btn-line" onClick={onPrint}><Download size={16} /> Download PDF</button>
        <button type="button" className="btn btn-line" onClick={onCopy}><Copy size={16} /> Copy summary</button>
        <button type="button" className="btn btn-line" onClick={onShare}><Link2 size={16} /> Share link</button>
        <button type="button" className="btn btn-line" onClick={onSave}><Save size={16} /> Save estimate</button>
      </div>
    </div>
  );
}
