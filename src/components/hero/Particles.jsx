import { useEffect, useRef } from 'react';

/** Lightweight drifting light motes. Pauses off-screen and when the tab is hidden. */
export default function Particles({ parallax }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext('2d');
    let w = 0, h = 0, dpr = 1, raf = 0, visible = true, parts = [];
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(64, Math.round((w * h) / 26000));
      parts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 0.6 + Math.random() * 1.8, vx: 0.08 + Math.random() * 0.22, vy: -0.05 - Math.random() * 0.18, ph: Math.random() * 6.28, z: 0.4 + Math.random() * 0.8 }));
    };
    const tick = (t) => {
      raf = 0;
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      const p = parallax?.current || { x: 0, y: 0 };
      for (const q of parts) {
        q.x += q.vx * q.z; q.y += q.vy * q.z + Math.sin(t / 1400 + q.ph) * 0.08;
        if (q.x > w + 10) q.x = -10; if (q.y < -10) { q.y = h + 10; q.x = Math.random() * w; }
        const a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t / 900 + q.ph));
        const x = q.x - p.x * 28 * q.z, y = q.y - p.y * 16 * q.z;
        const g = ctx.createRadialGradient(x, y, 0, x, y, q.r * 4);
        g.addColorStop(0, `rgba(255,246,214,${a})`); g.addColorStop(1, 'rgba(255,246,214,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, q.r * 4, 0, 6.283); ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    resize();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting && !document.hidden; if (visible && !raf) raf = requestAnimationFrame(tick); });
    io.observe(cv);
    const onVis = () => { visible = !document.hidden; if (visible && !raf) raf = requestAnimationFrame(tick); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', resize);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('resize', resize); };
  }, [parallax]);
  return <canvas ref={ref} className="particles" aria-hidden="true" />;
}
