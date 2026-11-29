import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/** Accessible modal shell: focus trap, Esc to close, scroll lock. */
export default function Modal({ open, onClose, labelledBy, wide = false, className = '', children }) {
  const card = useRef(null);
  const last = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    last.current = document.activeElement;
    document.body.style.overflow = 'hidden';
    const t = setTimeout(() => card.current?.querySelector('input:not([type=hidden]):not(.hp),button')?.focus(), 60);
    const key = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const f = [...card.current.querySelectorAll('button,input,select,textarea,a[href]')].filter((x) => !x.disabled && x.offsetParent);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener('keydown', key);
    return () => { clearTimeout(t); document.removeEventListener('keydown', key); if (!document.body.classList.contains('drawer-open')) document.body.style.overflow = ''; last.current?.focus?.(); };
  }, [open, onClose]);
  return (
    <div className={`modal${open ? ' show' : ''}`} role="dialog" aria-modal="true" aria-labelledby={labelledBy} aria-hidden={!open}>
      <div className="mb" onClick={onClose} />
      <div ref={card} className={`mc${wide ? ' wide' : ''} ${className}`}>
        <button className="x2" onClick={onClose} aria-label="Close"><X size={16} /></button>
        {open && children}
      </div>
    </div>
  );
}
