import { useState } from 'react';
import { ArrowUpRight, Check, Receipt, Wallet, BadgePercent, ChevronDown } from 'lucide-react';
import Reveal from './ui/Reveal';
import { PLANS, PLAN_COMPARE } from '../content/site';
import { useUI } from '../context/UIContext';
import { inr } from '../services/format';

export default function Pricing() {
  const { openModal, openCalculator, bookCall } = useUI();
  const [q, setQ] = useState(false);
  const [cmp, setCmp] = useState(false);
  return (
    <section className="sec pricing" id="pricing">
      <div className="wrap">
        <div className="ph-row">
          <div>
            <Reveal as="h2" className="h2">Plans that grow <em>with you.</em></Reveal>
            <Reveal as="p" d={1} className="subt">Management fees, before 18% GST. Media spend is billed at cost, with no hidden mark-up.</Reveal>
          </div>
          <Reveal d={2} className={`toggle${q ? ' q' : ''}`} role="group" aria-label="Billing period">
            <span className="knob" />
            <button className={!q ? 'on' : ''} aria-pressed={!q} onClick={() => setQ(false)}>Monthly</button>
            <button className={q ? 'on' : ''} aria-pressed={q} onClick={() => setQ(true)}>Quarterly <small>−10%</small></button>
          </Reveal>
        </div>
        <div className="plans">
          {PLANS.map((p, i) => (
            <Reveal as="article" d={i + 1} key={p.name} className={`plan${p.hot ? ' hot' : ''}`}>
              <div className="pt">{p.name}{p.hot && <span className="badge2">MOST POPULAR</span>}</div>
              <p className="pd">{p.desc}</p>
              <div className="pr">{p.price ? <>{inr(q ? p.price * 0.9 : p.price)}<small> /mo</small></> : 'Custom'}</div>
              <p className="pn">{p.price ? (q ? `Billed ${inr(p.price * 0.9 * 3)} per quarter` : 'Billed monthly, cancel with 30 days’ notice') : 'Tailored to your goals and regions'}</p>
              <ul className="pf">{p.features.map((f) => <li key={f}><Check size={16} />{f}</li>)}</ul>
              <div className="acts">
                {p.price
                  ? <button className="btn btn-red btn-block" onClick={() => openModal('signup', { plan: p.name })}>Get started <ArrowUpRight size={16} className="ar" /></button>
                  : <button className="btn btn-red btn-block" onClick={bookCall}>Book a strategy call <ArrowUpRight size={16} className="ar" /></button>}
                {p.budget
                  ? <button className="btn btn-line btn-block" onClick={() => openCalculator({ from: `plan_${p.name}`, seed: { budget: p.budget }, step: 1 })}>Estimate my costs</button>
                  : <button className="btn btn-line btn-block" onClick={() => openModal('quote', { estimate: 'Plan interest: Scale (custom)' })}>Request custom quote</button>}
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal d={1} className="fee-note">
          <div><Wallet size={20} /><span><b>Ad spend</b>Paid directly to media at cost — shown separately in every estimate.</span></div>
          <div><Receipt size={20} /><span><b>Management fee</b>Strategy, buying, creative coordination and reporting.</span></div>
          <div><BadgePercent size={20} /><span><b>GST</b>18% GST applies to fees; prices above are before tax.</span></div>
        </Reveal>
        <div className="cmp-wrap">
          <button className="btn btn-line btn-sm" aria-expanded={cmp} onClick={() => setCmp(!cmp)}>Compare plans <ChevronDown size={14} style={{ transform: cmp ? 'rotate(180deg)' : 'none', transition: 'transform .3s' }} /></button>
          {cmp && (
            <div className="cmp-scroll">
              <table className="cmp"><thead><tr><th>Feature</th>{PLANS.map((p) => <th key={p.name}>{p.name}</th>)}</tr></thead>
                <tbody>{PLAN_COMPARE.map((r) => <tr key={r[0]}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody></table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
