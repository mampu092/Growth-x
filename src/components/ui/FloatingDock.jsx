import { useEffect, useState } from 'react';
import { Calculator } from 'lucide-react';
import { useUI } from '../../context/UIContext';
import { CONTACT } from '../../content/site';

export default function FloatingDock() {
  const { openCalculator } = useUI();
  const [show, setShow] = useState(false);
  useEffect(() => {
    let raf = 0;
    const on = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; setShow(window.scrollY > window.innerHeight * 0.45); }); };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <div className={`dock${show ? ' show' : ''}`}>
      <button className="est" onClick={() => openCalculator({ from: 'dock' })} aria-label="Open the campaign planner">
        <span className="ei"><Calculator size={18} /></span>
        <span><b>Plan your budget</b><small>Campaign planner</small></span>
      </button>
      <a className="wa" href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Chat with GrowthX on WhatsApp">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.2 5.2 0 001.1 2.8 11.9 11.9 0 004.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2s.2-1.1.1-1.2-.2-.1-.4-.2z" /></svg>
      </a>
    </div>
  );
}
