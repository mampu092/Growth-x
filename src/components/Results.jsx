import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Reveal from './ui/Reveal';
import { CASES, TESTIMONIALS } from '../content/site';
import { useUI } from '../context/UIContext';

const FILTERS = ['All', 'Real estate', 'Logistics', 'Technology', 'Professional services'];

function Testimonials() {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % TESTIMONIALS.length), 5200); return () => clearInterval(t); }, [i]);
  return (
    <div className="tst-wrap">
      <div className="tst">
        {TESTIMONIALS.map((t, k) => (
          <div key={t.name} className={`tst-item${k === i ? ' on' : ''}`} aria-hidden={k !== i}>
            <div className="av" aria-hidden="true">{t.name[0]}</div>
            <blockquote>“{t.quote}”</blockquote>
            <cite>{t.name}, {t.role} · {t.company}</cite>
          </div>
        ))}
      </div>
      <div className="tst-nav">
        {TESTIMONIALS.map((t, k) => <button key={t.name} className={k === i ? 'on' : ''} aria-label={`Testimonial ${k + 1}`} onClick={() => setI(k)} />)}
        <span className="tst-note">Sample quotes — replace with verified clients</span>
      </div>
    </div>
  );
}

export default function Results() {
  const { openModal } = useUI();
  const [f, setF] = useState('All');
  const dim = useMemo(() => (c) => f !== 'All' && c.industry !== f, [f]);
  const [re, lo, te, ps] = CASES;
  const open = (id) => openModal('case', { id });
  const Card = ({ c, cls, children }) => (
    <article className={`bc ${cls}${dim(c) ? ' dim' : ''}`}>
      <button type="button" className="bc-hit" onClick={() => open(c.id)} aria-label={`${c.industry} case study: ${c.metric} ${c.metricLabel}. Illustrative example. Open details.`} />
      <span className="illus">Illustrative</span>
      {children}
    </article>
  );
  return (
    <section className="sec" id="work">
      <div className="wrap">
        <div className="work-head">
          <div>
            <Reveal as="h2" className="h2">Here’s what <em>growing on purpose</em> looks like.</Reveal>
            <Reveal as="p" d={1} className="subt">Example outcomes by industry. Figures are illustrative until verified client case studies are published.</Reveal>
          </div>
        </div>
        <Reveal d={1} className="filters" role="group" aria-label="Filter by industry">
          {FILTERS.map((x) => <button key={x} className={`chip${f === x ? ' on' : ''}`} aria-pressed={f === x} onClick={() => setF(x)}>{x}</button>)}
        </Reveal>
        <Reveal d={2} className="bento">
          <Card c={re} cls="b-re">
            <span className="tag">{re.industry}</span>
            <div className="inner"><div className="big">{re.metric}</div><p>{re.summary}</p><span className="more">View case <ArrowUpRight size={14} /></span></div>
          </Card>
          <Card c={lo} cls="b-lo">
            <span className="tag">{lo.industry}</span>
            <div className="big">{lo.metric}</div><p>{lo.summary}</p>
            <svg className="spark" viewBox="0 0 300 70" aria-hidden="true"><defs><linearGradient id="sg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1f9a3e" stopOpacity=".25" /><stop offset="1" stopColor="#1f9a3e" stopOpacity="0" /></linearGradient></defs><path d="M0 60 L40 55 L80 58 L120 44 L160 46 L200 30 L240 22 L300 6 L300 70 L0 70Z" fill="url(#sg)" /><path d="M0 60 L40 55 L80 58 L120 44 L160 46 L200 30 L240 22 L300 6" fill="none" stroke="#1f9a3e" strokeWidth="2.5" strokeLinecap="round" /></svg>
            <Testimonials />
          </Card>
          <Card c={te} cls="b-te"><span className="tag">{te.industry} &amp; SaaS</span><div><div className="big">{te.metric}</div><p>{te.summary}</p></div></Card>
          <Card c={ps} cls="b-ps"><span className="tag">{ps.industry}</span><div><div className="big">{ps.metric}</div><p>{ps.summary}</p></div></Card>
        </Reveal>
      </div>
    </section>
  );
}
