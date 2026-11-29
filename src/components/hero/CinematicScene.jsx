import { useEffect, useRef } from 'react';
import Particles from './Particles';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const src = (n) => `/images/hero/${n}-1080.webp 1080w, /images/hero/${n}-1920.webp 1920w, /images/hero/${n}-3840.webp 3840w`;

/**
 * Layered landscape (background + cut-out foreground) with drifting mist,
 * shifting sunlight, light motes, slow camera move and pointer parallax.
 * Used as the hero background until a video image sequence is provided.
 * Inherits --ssp (0–1 scroll progress) from <ScrollSequenceHero>.
 */
export default function CinematicScene() {
  const reduced = useReducedMotion();
  const root = useRef(null);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (reduced || !window.matchMedia('(hover: hover)').matches) return undefined;
    const el = root.current;
    const target = { x: 0, y: 0 };
    let raf = 0;
    const loop = () => {
      const p = pointer.current;
      p.x += (target.x - p.x) * 0.06; p.y += (target.y - p.y) * 0.06;
      el.style.setProperty('--mx', p.x.toFixed(4)); el.style.setProperty('--my', p.y.toFixed(4));
      raf = Math.abs(target.x - p.x) + Math.abs(target.y - p.y) > 0.001 ? requestAnimationFrame(loop) : 0;
    };
    const onMove = (e) => {
      target.x = (e.clientX / window.innerWidth) * 2 - 1; target.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => { window.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf); };
  }, [reduced]);

  return (
    <div ref={root} className={`scene${reduced ? ' static' : ''}`}>
      <div className="cam"><div className="cam-k">
        <div className="layer l-bg"><img srcSet={src('bg')} sizes="(max-aspect-ratio: 1/1) 160vh, 108vw" src="/images/hero/bg-1920.webp" alt="" fetchpriority="high" decoding="async" /></div>
        <div className="layer l-mist"><div className="mist m1" /><div className="mist m2" /></div>
        <div className="layer l-fg"><img srcSet={src('fg')} sizes="(max-aspect-ratio: 1/1) 160vh, 108vw" src="/images/hero/fg-1920.webp" alt="" decoding="async" /></div>
      </div></div>
      <div className="light" />
      <div className="grade" />
      {!reduced && <Particles parallax={pointer} />}
      <div className="shade" />
    </div>
  );
}
