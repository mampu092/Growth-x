import { useEffect, useState } from 'react';
import { Search, Compass, PenTool, Rocket, SlidersHorizontal, BarChart3, Check, MoreHorizontal } from 'lucide-react';
import Reveal from './ui/Reveal';
import { PROCESS, KPIS } from '../content/site';
import { useReducedMotion } from '../hooks/useReducedMotion';

const ICONS = { Search, Compass, PenTool, Rocket, SlidersHorizontal, BarChart3 };
const DUR = 7000;

export default function Process() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (paused || reduced) return undefined;
    const t = setTimeout(() => setI((x) => (x + 1) % PROCESS.length), DUR);
    return () => clearTimeout(t);
  }, [i, paused, reduced]);
  const s = PROCESS[i];
  const I = ICONS[s.icon];
  const next = PROCESS[(i + 1) % PROCESS.length];
  return (
    <section className="sec" id="process">
      <div className="wrap">
        <Reveal as="h2" className="h2">From idea to <em>impact</em>, step by step.</Reveal>
        <Reveal as="p" d={1} className="subt">One team from first brief to final report, so nothing gets lost between agencies. Tap a step to see what happens and what we need from you.</Reveal>
        <div className={`proc${paused ? ' paused' : ''}`} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
          <Reveal d={1} className="proc-tabs" role="tablist" aria-label="Process steps">
            {PROCESS.map((p, k) => (
              <button key={p.title} role="tab" aria-selected={k === i} className={`proc-tab${k === i ? ' on' : ''}`} onClick={() => setI(k)} style={{ '--dur': `${DUR}ms` }}>
                {String(k + 1).padStart(2, '0')} · {p.title}<span className="pf" key={`${i}-${k}`} />
              </button>
            ))}
          </Reveal>
          <Reveal d={2} className="proc-card" role="tabpanel" aria-live="polite">
            <div className="proc-l" key={`l${i}`}>
              <span className="ico"><I size={22} /></span>
              <span className="time">{s.time}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <div className="dl">{s.deliverables.map((d) => <span key={d}><Check size={14} /> {d}</span>)}</div>
              <p className="you"><b>Your part:</b> {s.you}</p>
            </div>
            <div className="proc-r" aria-hidden="true">
              <div className="pcard back"><h4>{next.card.title}<MoreHorizontal size={16} /></h4></div>
              <div className="pcard" key={`c${i}`}>
                <h4>{s.card.title}<MoreHorizontal size={16} /></h4>
                {s.card.chips && s.card.chips.map((c) => <span key={c} className="pc-chip">{c}</span>)}
                {s.card.checks && s.card.checks.map((c) => <div key={c} className="pc-row"><i><Check size={12} /></i>{c}</div>)}
              </div>
            </div>
          </Reveal>
        </div>
        <Reveal d={2} className="kpi-strip" aria-label="Reporting cadence and KPIs">
          {KPIS.map((k) => <div key={k.k}><b>{k.k}</b><span>{k.v}</span></div>)}
        </Reveal>
      </div>
    </section>
  );
}
