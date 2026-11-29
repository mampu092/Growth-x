import { useState } from 'react';
import Reveal from './ui/Reveal';
import { FAQS } from '../content/site';

export default function FAQ() {
  const [open, setOpen] = useState(-1);
  return (
    <section className="sec" id="faq">
      <div className="wrap faq">
        <Reveal as="h2" className="h2">Good questions. <em>Straight answers.</em></Reveal>
        <div>
          {FAQS.map(([q, a], i) => (
            <Reveal key={q} d={Math.min(i, 4)} className={`qa${open === i ? ' open' : ''}`}>
              <button aria-expanded={open === i} aria-controls={`faq${i}`} onClick={() => setOpen(open === i ? -1 : i)}>{q}<i aria-hidden="true" /></button>
              <div className="ans" id={`faq${i}`} role="region"><div><p>{a}</p></div></div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
