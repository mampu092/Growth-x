import { useEffect, useState } from 'react';
import { ArrowUpRight, ArrowDown, ArrowRight, Star } from 'lucide-react';
import ScrollSequenceHero from './hero/ScrollSequenceHero';
import CinematicScene from './hero/CinematicScene';
import { HERO } from '../content/site';
import { useUI } from '../context/UIContext';
import { track } from '../services/analytics';

function Rating() {
  const r = HERO.rating;
  if (!r.score) {
    return import.meta.env.DEV ? <div className="rating placeholder">Rating row hidden — add score, count and source in src/content/site.js</div> : null;
  }
  return (
    <div className="rating" aria-label={`Rated ${r.score} from ${r.count} reviews on ${r.source}`}>
      <b>{r.score}</b>
      <span className="stars" aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <Star key={i} size={16} fill="currentColor" strokeWidth={0} />)}</span>
      <span>{r.count} reviews · {r.source}</span>
    </div>
  );
}

function SlideCard() {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % HERO.slides.length), 4200); return () => clearInterval(t); }, [i]);
  const s = HERO.slides[i];
  return (
    <div className="gcard gc2" aria-roledescription="carousel" aria-label="Campaign highlights">
      <small>GROWTHX / CREATIVE IN MOTION</small>
      <div className="slides">
        {HERO.slides.map((x, k) => (
          <div key={x.title} className={`slide${k === i ? ' on' : ''}`} aria-hidden={k !== i}><h3>{x.title}</h3><p>{x.text}</p></div>
        ))}
      </div>
      <div className="meta"><span>{s.label}</span><span>•</span><span>0{i + 1} / 0{HERO.slides.length}</span>
        <div className="dots">{HERO.slides.map((x, k) => <button key={x.title} className={k === i ? 'on' : ''} aria-label={`Slide ${k + 1}`} onClick={() => setI(k)} />)}</div>
      </div>
    </div>
  );
}

/**
 * Page usage of <ScrollSequenceHero />. When `npm run frames` has produced
 * frames from public/bg.mp4, the canvas sequence scrubs on scroll; until then
 * the layered landscape is shown (no pinning).
 */
export default function Hero() {
  const { openModal, setMenuOpen } = useUI();
  return (
    <ScrollSequenceHero
      framePath="/frames/"
      mobileFramePath="/frames-mobile/"
      scrollLength={2500}
      className="hero"
      fallback={<CinematicScene />}
      onMenu={() => setMenuOpen(true)}
    >
      <div className="wrap">
        <div className="hero-copy">
          <span className="hero-badge"><i aria-hidden="true">{HERO.badge.mark}</i>{HERO.badge.text}</span>
          <h1><span><i>{HERO.titleA}</i></span><span><i>{HERO.titleB}</i></span></h1>
          <p className="lead">{HERO.lead}</p>
          <Rating />
          <div className="ctas">
            <button className="btn btn-black" onClick={() => { track('cta_click', { cta: 'start_journey', location: 'hero' }); openModal('signup'); }}>Start the journey <ArrowUpRight className="ar" size={16} /></button>
            <a href="#studio" className="btn btn-white" onClick={() => track('cta_click', { cta: 'explore_studio', location: 'hero' })}>Explore the studio <ArrowDown size={16} /></a>
          </div>
        </div>
        <div className="hero-cards">
          <a href="#process" className="gcard gc1"><small>FROM IDEA TO</small><strong>IMPACT <ArrowRight size={22} /></strong><span>That’s the GrowthX effect.</span></a>
          <SlideCard />
        </div>
      </div>
    </ScrollSequenceHero>
  );
}
