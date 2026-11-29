import { AlertTriangle, Scale } from 'lucide-react';
import Donut from './Donut';
import { Slider, Seg, Toggle } from './fields';
import { CHANNELS } from '../services/calculatorService';
import { inr, inrShort } from '../services/format';

export const CH_COLORS = { google: '#1f9a3e', meta: '#2fb36a', instagram: '#7cd39a', linkedin: '#0d3b2a', inapp: '#167058', push: '#a9dcbc', smsEmail: '#5f8f7a', truck: '#ff9a3d', airport: '#c9a45c', seo: '#3c4a43', other: '#9aa69f' };

/** Section 2 — Budget planner (Layer 2: campaign potential). */
export default function BudgetPlanner({ input, set, budget, months }) {
  const selected = new Set(input.channels.map((c) => c.key));
  const toggleCh = (key) => {
    let ch = selected.has(key) ? input.channels.filter((c) => c.key !== key) : [...input.channels, { key, pct: 0 }];
    if (!selected.has(key) && ch.length) ch = ch.map((c) => ({ ...c, pct: 1 / ch.length })); // add → split evenly
    set({ channels: ch });
  };
  const setPct = (key, pct) => set({ channels: input.channels.map((c) => (c.key === key ? { ...c, pct } : c)) });
  const even = () => set({ channels: input.channels.map((c) => ({ ...c, pct: 1 / input.channels.length })) });
  const totalPct = input.channels.reduce((a, c) => a + c.pct, 0);
  const parts = [
    ...budget.allocation.map((a) => ({ value: a.amount, color: CH_COLORS[a.key], label: CHANNELS[a.key].label })),
    { value: budget.fee, color: '#e63b2a', label: 'GrowthX fee' },
    { value: budget.production, color: '#f4a59a', label: 'Production' },
    { value: budget.other, color: '#cfd8d2', label: 'Other costs' },
    { value: budget.gst, color: '#6b7670', label: 'GST' },
  ];
  return (
    <div className="cstep">
      <h3>Plan the budget</h3>
      <p className="cstep-sub">Enter what you can invest. GrowthX’s fee, production and other costs come out of this total, so nothing is counted twice.</p>
      <Seg label="Budget basis" value={input.basis} onChange={(v) => set({ basis: v })} options={[{ value: 'total', label: 'Total for the campaign' }, { value: 'monthly', label: 'Per month' }]} />
      <Slider id="bud_amt" label={input.basis === 'monthly' ? 'Monthly budget' : `Total budget (${months} month${months > 1 ? 's' : ''})`} min={10000} max={50000000} logScale value={input.amount} onChange={(v) => set({ amount: Math.round(v) })} hint={input.basis === 'monthly' ? `${inr(input.amount * months)} over ${months} months` : `${inr(input.amount / months)} per month`} />

      <div className="ccard">
        <Toggle id="gst_on" label="Apply GST" desc="Shown separately in every total." checked={input.gstEnabled} onChange={(v) => set({ gstEnabled: v })} />
        {input.gstEnabled && (
          <div className="gst-row">
            <Seg label="GST treatment" value={input.gstIncluded ? 'inc' : 'exc'} onChange={(v) => set({ gstIncluded: v === 'inc' })} options={[{ value: 'exc', label: 'GST is extra' }, { value: 'inc', label: 'Budget includes GST' }]} />
            <Slider id="gst_r" label="GST rate" kind="pct" min={0} max={0.28} step={0.01} value={input.gstRate} onChange={(v) => set({ gstRate: v })} />
          </div>
        )}
      </div>

      <div className="ccard">
        <span className="cf-label">GrowthX service fee</span>
        <Seg label="Fee type" value={input.feeType} onChange={(v) => set({ feeType: v })} options={[{ value: 'percent', label: '% of media spend' }, { value: 'fixed', label: 'Fixed monthly fee' }]} />
        {input.feeType === 'percent'
          ? <Slider id="fee_p" label="Fee as % of media" kind="pct" min={0} max={0.4} step={0.01} value={input.feePercent} onChange={(v) => set({ feePercent: v })} />
          : <Slider id="fee_m" label="Fee per month" min={0} max={1000000} step={5000} value={input.feeMonthly} onChange={(v) => set({ feeMonthly: Math.round(v) })} />}
        <div className="cgrid">
          <Slider id="prod" label="Production / creative / printing" min={0} max={5000000} step={5000} value={input.production} onChange={(v) => set({ production: Math.round(v) })} hint="One-time, whole campaign" />
          <Slider id="oth" label="Other vendor or operating costs" min={0} max={5000000} step={5000} value={input.other} onChange={(v) => set({ other: Math.round(v) })} hint="Whole campaign" />
        </div>
      </div>

      <span className="cf-label">Marketing channels</span>
      <div className="chs">
        {Object.entries(CHANNELS).map(([k, c]) => (
          <button type="button" key={k} className={`chip${selected.has(k) ? ' on' : ''}`} aria-pressed={selected.has(k)} onClick={() => toggleCh(k)}><i className="cdot" style={{ background: CH_COLORS[k] }} />{c.label}</button>
        ))}
      </div>

      {input.channels.length > 0 && (
        <div className="alloc">
          <div className="alloc-h"><span>Split of media budget ({inr(budget.media)})</span><button type="button" className="link" onClick={even}><Scale size={14} /> Split evenly</button></div>
          {input.channels.map((c) => {
            const a = budget.allocation.find((x) => x.key === c.key);
            return (
              <div className="alloc-r" key={c.key}>
                <span className="ar-l"><i style={{ background: CH_COLORS[c.key] }} />{CHANNELS[c.key].label}</span>
                <input type="range" min={0} max={100} step={1} value={Math.round(c.pct * 100)} style={{ '--p': `${c.pct * 100}%`, '--c': CH_COLORS[c.key] }} onChange={(e) => setPct(c.key, +e.target.value / 100)} aria-label={`${CHANNELS[c.key].label} share`} />
                <span className="ar-p">{Math.round(c.pct * 100)}%</span>
                <span className="ar-v">{inrShort(a?.amount || 0)}</span>
              </div>
            );
          })}
          <div className={`alloc-t${Math.abs(totalPct - 1) < 0.001 ? ' ok' : ' warn'}`}>Allocated: {Math.round(totalPct * 1000) / 10}% of media</div>
        </div>
      )}
      {[...budget.errors, ...budget.warnings].map((w) => <p key={w} className="cwarn"><AlertTriangle size={15} /> {w}</p>)}

      <div className="bud-sum">
        <Donut parts={parts} size={180} stroke={24} center={inrShort(budget.totalOutlay)} sub="total outlay" />
        <ul>
          <li><i style={{ background: '#1f9a3e' }} />Media spend<b>{inr(budget.media)}</b></li>
          <li><i style={{ background: '#e63b2a' }} />GrowthX fee<b>{inr(budget.fee)}</b></li>
          <li><i style={{ background: '#f4a59a' }} />Production<b>{inr(budget.production)}</b></li>
          <li><i style={{ background: '#cfd8d2' }} />Other costs<b>{inr(budget.other)}</b></li>
          <li><i style={{ background: '#6b7670' }} />GST {budget.gstRate ? `(${Math.round(budget.gstRate * 100)}%${budget.gstIncluded ? ', included' : ', extra'})` : ''}<b>{inr(budget.gst)}</b></li>
          <li className="tot">Total client outlay<b>{inr(budget.totalOutlay)}</b></li>
        </ul>
      </div>
    </div>
  );
}
