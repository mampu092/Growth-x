import { Compass, Rocket, LineChart } from 'lucide-react';
import Reveal from './ui/Reveal';
import { PILLARS, INDUSTRY_TAGS } from '../content/site';

const ICONS = { Compass, Rocket, LineChart };

export default function WhatWeDo() {
  return (
    <section className="sec about" id="about">
      <div className="wrap">
        <div className="about-grid">
          <Reveal as="h2" className="h2">Marketing decisions, <span className="serif">backed by data.</span></Reveal>
          <Reveal as="p" d={1} className="subt">GrowthX combines strategy, creative execution and transparent performance estimates, so you know what you are investing in and what to expect before a rupee is spent.</Reveal>
        </div>
        <div className="pillars">
          {PILLARS.map((p, i) => {
            const I = ICONS[p.icon];
            return (
              <Reveal key={p.title} d={i + 1} className="pillar">
                <span className="n">{p.n}</span>
                <span className="pi"><I size={22} /></span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </Reveal>
            );
          })}
        </div>
        <Reveal d={2} className="tags" aria-label="Who we work with">
          {INDUSTRY_TAGS.map((t) => <span key={t}>{t}</span>)}
        </Reveal>
      </div>
    </section>
  );
}
