import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { useUI } from '../context/UIContext';

export function InApp() {
  return (
    <>
      <div className="pg">
        <img src="/images/work/poster.webp" alt="Poster for a fitness app reading Your Gym. Your Rules. Anywhere." loading="lazy" decoding="async" />
        <div className="side"><div className="ph"><img src="/images/work/phone.webp" alt="Hand holding a phone showing a fitness app progress screen" loading="lazy" decoding="async" /></div><p>Ads, video and campaign assets sized for every placement.</p></div>
      </div>
      <div className="wide"><img src="/images/work/banner-orange.webp" alt="Orange web banner reading Let's Get In Touch" loading="lazy" decoding="async" /></div>
    </>
  );
}
export function Branding() {
  return (
    <div className="mock">
      <div className="wordmarks"><div style={{ color: '#0d3b2a' }}>northe.</div><div style={{ background: '#0d3b2a', color: '#fff' }}>NORTHE</div><div style={{ color: '#e63b2a', fontStyle: 'italic' }}>n/e</div></div>
      <div className="swatches">{['#0d3b2a', '#1f9a3e', '#2fe04e', '#e63b2a', '#f2efe6'].map((c) => <i key={c} style={{ background: c }} />)}</div>
      <div className="kpis"><div><b>Logo</b><span>wordmark + mark</span></div><div><b>Voice</b><span>tone &amp; messaging</span></div><div><b>System</b><span>type, colour, grid</span></div></div>
    </div>
  );
}
export function Seo({ active }) {
  const [up, setUp] = useState(false);
  useEffect(() => { setUp(false); if (!active) return undefined; const t = setTimeout(() => setUp(true), 500); return () => clearTimeout(t); }, [active]);
  const rows = [
    { k: 'a', s: 'competitor-one.in', t: 'Logistics Services | Competitor One', d: 'Freight, storage and last-mile across the North East…' },
    { k: 'b', s: 'directory.example', t: 'Top 10 logistics companies', d: 'Compare providers, prices and reviews…' },
    { k: 'me', s: 'yourbrand.com', t: 'Warehouse & Logistics in Guwahati | Your Brand', d: 'Same-day dispatch, 40,000 sq ft and live tracking…' },
  ];
  const order = up ? ['me', 'a', 'b'] : ['a', 'b', 'me'];
  return (
    <div className="mock">
      <div className="serp">
        <div className="q"><Search size={14} /> warehouse logistics partner guwahati</div>
        <div className="serp-list">
          {rows.map((r) => <div key={r.k} className={`r${r.k === 'me' ? ' me' : ''}`} style={{ order: order.indexOf(r.k), transform: `translateY(0)` }}><small>{r.s}</small><b>{r.t}</b><span>{r.d}</span></div>)}
        </div>
      </div>
      <div className="kpis"><div><b>#1</b><span>target position</span></div><div><b>Local</b><span>maps & search</span></div><div><b>90 days</b><span>typical ramp</span></div></div>
    </div>
  );
}
export function Scratch({ active }) {
  const ref = useRef(null);
  const { toast } = useUI();
  useEffect(() => {
    if (!active) return undefined;
    const c = ref.current, r = c.getBoundingClientRect();
    if (!r.width) return undefined;
    const dpr = window.devicePixelRatio || 1;
    c.width = r.width * dpr; c.height = r.height * dpr;
    const x = c.getContext('2d'); x.scale(dpr, dpr);
    const g = x.createLinearGradient(0, 0, r.width, r.height); g.addColorStop(0, '#b8c2bc'); g.addColorStop(0.5, '#e3e8e5'); g.addColorStop(1, '#9aa69f');
    x.fillStyle = g; x.fillRect(0, 0, r.width, r.height);
    x.fillStyle = '#4b5a52'; x.font = '600 15px Inter, Arial'; x.textAlign = 'center'; x.fillText('SCRATCH HERE ✦', r.width / 2, r.height / 2 + 5);
    x.globalCompositeOperation = 'destination-out';
    c.style.opacity = 1;
    let down = false, n = 0;
    const draw = (e) => { if (!down) return; const b = c.getBoundingClientRect(); x.beginPath(); x.arc(e.clientX - b.left, e.clientY - b.top, 20, 0, 7); x.fill(); if (++n === 40) { c.style.opacity = 0; toast('Revealed! That’s how in-app rewards drive action.'); } };
    const dn = (e) => { down = true; c.setPointerCapture(e.pointerId); draw(e); };
    const upF = () => { down = false; };
    c.addEventListener('pointerdown', dn); c.addEventListener('pointermove', draw); c.addEventListener('pointerup', upF); c.addEventListener('pointercancel', upF);
    return () => { c.removeEventListener('pointerdown', dn); c.removeEventListener('pointermove', draw); c.removeEventListener('pointerup', upF); c.removeEventListener('pointercancel', upF); };
  }, [active, toast]);
  return (
    <div className="mock center">
      <div className="scratch"><div><b>20% OFF</b><br /><span>Your first order · code GROWX20</span></div><canvas ref={ref} aria-label="Scratch card demo: drag to reveal" /></div>
      <p className="mock-note">Drag to scratch. Built for in-app placements with tracking on every reveal.</p>
    </div>
  );
}
export function Push({ active }) {
  const items = [['YOUR BRAND', 'now', 'Your cart misses you. 10% off ends tonight.'], ['SMS', '2m', 'Bihu offer: free delivery on orders above ₹999.'], ['MAIL', '5m', 'New arrivals picked for you. Tap to see.']];
  return (
    <div className="mock center">
      <div className={`lock${active ? ' play' : ''}`}><div className="tm">9:41</div><div className="dt">Friday, festive week</div>
        {items.map(([a, b, c], i) => <div key={a} className="ntf" style={{ transitionDelay: `${0.2 + i * 0.38}s` }}><b><span>{a}</span><span>{b}</span></b>{c}</div>)}
      </div>
    </div>
  );
}
export function Truck() {
  return (
    <div className="mock bare"><div className="road"><div className="dash" />
      <svg className="truck" viewBox="0 0 400 150" role="img" aria-label="Truck carrying a brand banner"><rect x="10" y="20" width="270" height="100" rx="6" fill="#0d3b2a" /><text x="30" y="62" fill="#fff" fontSize="26" fontWeight="700" fontFamily="Inter,Arial">Your brand,</text><text x="30" y="92" fill="#2fe04e" fontSize="26" fontWeight="700" fontFamily="Inter,Arial">400 km a day.</text><rect x="210" y="40" width="54" height="54" rx="6" fill="#fff" /><path d="M218 48h14v14h-14zM242 48h14v14h-14zM218 72h14v14h-14zM244 74h4v4h-4zM250 80h6v6h-6z" fill="#0d3b2a" /><path d="M285 50h60l35 35v35h-95z" fill="#e63b2a" /><path d="M300 60h40l22 25h-62z" fill="#cfe9f5" />{[70, 230, 340].map((cx) => <g key={cx}><circle cx={cx} cy="125" r="18" fill="#222" /><circle cx={cx} cy="125" r="7" fill="#999" /></g>)}</svg>
    </div><div className="kpis"><div><b>QR</b><span>trackable scans</span></div><div><b>GPS</b><span>route reports</span></div><div><b>B2B</b><span>own-fleet ready</span></div></div></div>
  );
}
export function Airport() {
  return (
    <div className="mock bare"><div className="term"><div className="lb"><b>Landed in Guwahati?<br />Your new office is 12 min away.</b><span>Scan to book a site visit</span></div><div className="fl2" /><div className="pp" /><div className="pp" style={{ animationDelay: '-3s', height: 34 }} /><div className="pp" style={{ animationDelay: '-6s' }} /></div>
      <div className="kpis"><div><b>Arrivals</b><span>&amp; departures</span></div><div><b>Digital</b><span>lightboxes</span></div><div><b>Premium</b><span>high-intent reach</span></div></div></div>
  );
}
export function B2B({ active }) {
  const f = [['Target accounts', 500, 100], ['Engaged', 212, 84], ['MQLs', 74, 66], ['Demos', 26, 48]];
  return (
    <div className="mock b2b">
      <div className="post"><div className="who"><i>X</i><div><b>Your Brand</b><span>Promoted</span></div></div><div className="ptxt">Ops leaders: cut dispatch delays this quarter.</div><div className="img">Book a 15-min demo →</div></div>
      <div className="funnel">{f.map(([l, v, w], i) => <div key={l} style={{ width: active ? `${w}%` : '20%', background: i === 3 ? '#e63b2a' : undefined }}>{l}<b>{v}</b></div>)}<small>Illustrative funnel</small></div>
    </div>
  );
}
export function Perf() {
  return (
    <div className="mock"><svg viewBox="0 0 400 150" className="chart" role="img" aria-label="Illustrative chart of rising leads and falling cost per lead"><path d="M0 120 C60 115 90 100 140 90 S240 50 290 40 360 20 400 14" fill="none" stroke="#1f9a3e" strokeWidth="3" /><path d="M0 30 C60 40 100 60 150 70 S260 100 310 104 370 110 400 112" fill="none" stroke="#e63b2a" strokeWidth="3" strokeDasharray="6 5" /><text x="300" y="30" fill="#1f9a3e" fontWeight="700" fontSize="12">Leads ↑</text><text x="270" y="130" fill="#e63b2a" fontWeight="700" fontSize="12">Cost per lead ↓</text></svg>
      <div className="kpis"><div><b>ROAS</b><span>tracked weekly</span></div><div><b>CPL</b><span>by channel</span></div><div><b>A/B</b><span>always testing</span></div></div></div>
  );
}
export function Digital() {
  return <div className="mock"><div className="grid-tiles">{[['Reels', '#0d3b2a'], ['Festive drop', '#e63b2a'], ['UGC', '#1f9a3e'], ['Stories', '#ff9a3d'], ['Carousels', '#167058'], ['Live', '#0f2219']].map(([t, c]) => <div key={t} style={{ background: c }}>{t}</div>)}</div></div>;
}
