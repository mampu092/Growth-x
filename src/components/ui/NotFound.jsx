import { useEffect, useState } from 'react';

const KNOWN = new Set(['', '#', '#top', '#main']);

/** Custom 404 for unknown hash routes (e.g. /#/old-page). */
export default function NotFound() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const check = () => {
      const h = window.location.hash;
      if (h.startsWith('#plan=')) return setShow(false);
      setShow(Boolean(h) && !KNOWN.has(h) && !document.getElementById(h.slice(1)));
    };
    check();
    window.addEventListener('hashchange', check);
    return () => window.removeEventListener('hashchange', check);
  }, []);
  return (
    <div className={`nf${show ? ' show' : ''}`} role="alert" aria-hidden={!show}>
      <div>
        <div className="big4">404</div>
        <h2>This page took a wrong turn.</h2>
        <p>The link may be broken or the page may have moved.</p>
        <a href="#top" className="btn btn-red" onClick={() => setShow(false)}>Back to home ↗</a>
      </div>
    </div>
  );
}
