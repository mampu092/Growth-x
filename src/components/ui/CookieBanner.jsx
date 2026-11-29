import { useEffect, useState } from 'react';
import { storage } from '../../services/storage';
import { initAnalytics } from '../../services/analytics';
import { useUI } from '../../context/UIContext';

export default function CookieBanner() {
  const { openModal, toast } = useUI();
  const [show, setShow] = useState(false);
  useEffect(() => { if (!storage.get('gx_cookie')) { const t = setTimeout(() => setShow(true), 1400); return () => clearTimeout(t); } return undefined; }, []);
  useEffect(() => {
    const h = (e) => choose(e.detail);
    window.addEventListener('gx-cookie', h);
    return () => window.removeEventListener('gx-cookie', h);
  });
  const choose = (v) => {
    storage.set('gx_cookie', { v, t: Date.now() });
    setShow(false);
    initAnalytics(v);
    toast(v === 'all' ? 'Thanks! Cookie preferences saved.' : 'Only essential cookies will be used.');
  };
  return (
    <div className={`cookie${show ? ' show' : ''}`} role="region" aria-label="Cookie consent">
      <h4>A quick word on cookies</h4>
      <p>We use essential cookies to run this site and, with your permission, analytics to improve it. <button className="link" onClick={() => openModal('legal', { doc: 'cookies' })}>Learn more</button></p>
      <div className="cb"><button className="btn btn-dark btn-sm" onClick={() => choose('all')}>Accept all</button><button className="btn btn-line btn-sm" onClick={() => choose('essential')}>Essential only</button></div>
    </div>
  );
}
