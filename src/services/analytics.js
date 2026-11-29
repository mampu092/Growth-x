/**
 * Analytics events (GA4 / ad pixels). Events are queued in window.dataLayer and
 * forwarded to gtag/fbq only if those scripts exist. GA4 is loaded only after
 * the visitor accepts analytics cookies and VITE_GA_MEASUREMENT_ID is set.
 */
const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID || '';
let loaded = false;

export function initAnalytics(consent) {
  if (loaded || consent !== 'all' || !GA_ID || typeof document === 'undefined') return;
  loaded = true;
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, { anonymize_ip: true });
}

/** track('cta_click', { location: 'hero' }) */
export function track(name, params = {}) {
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: name, ...params });
    if (typeof window.gtag === 'function') window.gtag('event', name, params);
    if (typeof window.fbq === 'function') window.fbq('trackCustom', name, params);
    if (import.meta.env.DEV) console.debug('[track]', name, params);
  } catch { /* never break the UI for analytics */ }
}
