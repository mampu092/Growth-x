import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Menu } from 'lucide-react';
import { useImageSequence } from '../../hooks/useImageSequence';
import { useReducedMotion } from '../../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

/** Draw an image into a box with object-fit: cover behaviour. */
function drawCover(ctx, img, w, h, focusX = 0.5, focusY = 0.5) {
  const ir = img.naturalWidth / img.naturalHeight, br = w / h;
  let sw, sh, sx, sy;
  if (ir > br) { sh = img.naturalHeight; sw = sh * br; sx = (img.naturalWidth - sw) * focusX; sy = 0; }
  else { sw = img.naturalWidth; sh = sw / br; sx = 0; sy = (img.naturalHeight - sh) * focusY; }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
}

const useIsMobile = (q = '(max-width: 767px)') => {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q), on = () => setM(mq.matches);
    mq.addEventListener ? mq.addEventListener('change', on) : mq.addListener(on);
    return () => (mq.removeEventListener ? mq.removeEventListener('change', on) : mq.removeListener(on));
  }, [q]);
  return m;
};

/**
 * Pinned, scroll-scrubbed image-sequence hero.
 *
 * Props
 *  frameCount       number | undefined — read from manifest.json when omitted
 *  framePath        desktop frames folder (default '/frames/')
 *  mobileFramePath  mobile frames folder (<768px) (default '/frames-mobile/')
 *  scrollLength     pinned scroll distance in px (default 2500)
 *  scrub            ScrollTrigger scrub smoothing in seconds (default 0.5)
 *  ease             tween ease (default 'none' — linear frame mapping)
 *  poster           first-frame placeholder (default '/poster.webp')
 *  fallback         background shown when no frames exist (e.g. layered parallax scene)
 *  focus            [x, y] cover crop focus, 0–1 (default [0.6, 0.5])
 *  showPill         floating loader / progress pill (default true)
 *  onMenu           Menu button handler in the pill
 *  children         hero overlay content
 */
export default function ScrollSequenceHero({
  frameCount, framePath = '/frames/', mobileFramePath = '/frames-mobile/', scrollLength = 2500, scrub = 0.5, ease = 'none',
  poster = '/poster.webp', fallback = null, focus = [0.6, 0.5], showPill = true, onMenu, id = 'top', className = '', children,
}) {
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();
  const seq = useImageSequence({ frameCount, framePath: isMobile ? mobileFramePath : framePath, enabled: !reduced });
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const view = useRef({ w: 0, h: 0, target: 0, drawn: -1, drawnExact: false, raf: 0 });
  const [drawnOnce, setDrawnOnce] = useState(false);
  const [posterOk, setPosterOk] = useState(true);
  const [pageProgress, setPageProgress] = useState(0);

  const mode = reduced ? 'poster' : seq.status === 'unavailable' ? 'fallback' : seq.status === 'ready' || seq.status === 'complete' ? 'sequence' : 'loading';

  // --- canvas drawing (only when the frame index changes) ---
  const draw = () => {
    const v = view.current, cv = canvasRef.current;
    v.raf = 0;
    if (!cv) return;
    const imgs = seq.images.current;
    let i = v.target, img = imgs[i];
    if (!img) { // nearest loaded frame while the rest stream in
      for (let d = 1; d < imgs.length + seq.count && !img; d++) img = imgs[i - d] || imgs[i + d];
    }
    if (!img) return;
    const exact = img === imgs[v.target];
    if (v.drawn === v.target && v.drawnExact && exact) return;
    drawCover(cv.getContext('2d'), img, cv.width, cv.height, focus[0], focus[1]);
    v.drawn = v.target; v.drawnExact = exact;
    if (!drawnOnce) setDrawnOnce(true);
  };
  const schedule = () => { if (!view.current.raf) view.current.raf = requestAnimationFrame(draw); };

  // --- size canvas to viewport (DPR aware) ---
  useLayoutEffect(() => {
    if (mode !== 'sequence') return undefined;
    const cv = canvasRef.current;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth, h = window.innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      view.current.drawn = -1;
      schedule();
    };
    resize();
    window.addEventListener('resize', resize);
    return () => { window.removeEventListener('resize', resize); cancelAnimationFrame(view.current.raf); view.current.raf = 0; };
  }, [mode]);

  // --- redraw when more frames arrive (replaces a nearest-frame stand-in) ---
  useEffect(() => { if (mode === 'sequence') schedule(); }, [seq.loaded, mode]);

  // --- GSAP ScrollTrigger: pin + scrub frames ---
  useLayoutEffect(() => {
    if (mode !== 'sequence' || !seq.count) return undefined;
    const section = sectionRef.current;
    const state = { frame: 0 };
    const ctx = gsap.context(() => {
      gsap.to(state, {
        frame: seq.count - 1,
        ease,
        scrollTrigger: {
          trigger: section, start: 'top top', end: `+=${scrollLength}`, pin: true, scrub, anticipatePin: 1,
          onUpdate: (self) => section.style.setProperty('--ssp', self.progress.toFixed(4)),
        },
        onUpdate: () => {
          const i = Math.round(state.frame);
          if (i !== view.current.target) { view.current.target = i; schedule(); }
        },
      });
    }, section);
    return () => ctx.revert(); // kills tween + ScrollTrigger + pin spacer
  }, [mode, seq.count, scrollLength, scrub, ease]);

  // --- fallback / poster modes: fade content over the hero height (no pin) ---
  useEffect(() => {
    if (mode === 'sequence') return undefined;
    const section = sectionRef.current;
    let raf = 0;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const p = Math.min(1, Math.max(0, window.scrollY / (section.offsetHeight || 1)));
        section.style.setProperty('--ssp', p.toFixed(4));
      });
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, [mode]);

  // --- page scroll progress for the pill ---
  useEffect(() => {
    let raf = 0;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setPageProgress(max > 0 ? Math.round((window.scrollY / max) * 100) : 0);
      });
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);

  const loading = mode === 'loading' || (mode === 'sequence' && seq.status !== 'complete');
  const pillValue = loading ? seq.progress : pageProgress;
  const showPoster = (mode === 'poster' || mode === 'loading' || (mode === 'sequence' && !drawnOnce)) && posterOk;

  return (
    <section ref={sectionRef} id={id} className={`ssh ${className} ssh-${mode}`} aria-label="Introduction">
      <div className="ssh-bg" aria-hidden="true">
        {(mode === 'fallback' || (!posterOk && mode !== 'sequence')) && fallback}
        {mode === 'sequence' && <canvas ref={canvasRef} className="ssh-canvas" />}
        {showPoster && <img className="ssh-poster" src={poster} alt="" onError={() => setPosterOk(false)} fetchpriority="high" />}
      </div>
      <div className="ssh-content">{children}</div>
      {showPill && createPortal(
        <div className="ssh-pill" role="status" aria-live="polite">
          <span className="ssh-logo" aria-hidden="true">X</span>
          <span className="ssh-pct"><b>{pillValue}%</b><small>{loading ? 'Loading' : 'Scrolled'}</small></span>
          <span className="ssh-sep" />
          <button type="button" className="ssh-menu" onClick={onMenu}><Menu size={18} strokeWidth={1.8} /> Menu</button>
          <i className="ssh-bar" style={{ transform: `scaleX(${pillValue / 100})` }} />
        </div>,
        document.body,
      )}
    </section>
  );
}
