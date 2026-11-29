import { useEffect, useRef } from 'react';

/** Adds the class "in" when the element scrolls into view (once). */
export function useReveal(options = {}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { el.classList.add('in'); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05, ...options });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}
