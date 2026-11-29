import { ArrowUpRight } from 'lucide-react';
import Reveal from './ui/Reveal';
import { useUI } from '../context/UIContext';
import { useReveal } from '../hooks/useReveal';

const STEPS = [['Campaign brief', 'Who & why'], ['Budget', 'Where the money goes'], ['Performance', 'Reach, clicks, leads'], ['ROI', 'Revenue & contribution'], ['Summary', 'Download or request a quote']];

export default function PlannerTeaser() {
  const { openCalculator } = useUI();
  const ref = useReveal();
  return (
    <section ref={ref} className="sec teaser stage-sec" id="planner">
      <div className="wrap">
        <div>
          <Reveal as="h2" className="h2">Discover what your marketing budget <em>could achieve.</em></Reveal>
          <Reveal as="p" d={1}>Five short steps. Every assumption is visible and editable, results are labelled as estimates, and all campaign costs are counted — so the numbers are realistic, not flattering.</Reveal>
          <Reveal d={2} style={{ marginTop: 28, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button className="btn btn-red" onClick={() => openCalculator({ from: 'teaser' })}>Calculate your marketing ROI <ArrowUpRight size={16} className="ar" /></button>
          </Reveal>
        </div>
        <Reveal as="ol" d={2} className="steps5">
          {STEPS.map(([a, b], i) => (
            <li key={a}><b>{i + 1}</b><span>{a}</span><small>{b}</small></li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
