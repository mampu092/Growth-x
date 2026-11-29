/** Number formatting helpers (Indian numbering). */
export const inr = (n) => (n == null || !Number.isFinite(n) ? '—' : (n < 0 ? '−' : '') + '₹' + Math.round(Math.abs(n)).toLocaleString('en-IN'));
export const inrShort = (n) => {
  if (n == null || !Number.isFinite(n)) return '—';
  const a = Math.abs(n), s = n < 0 ? '−' : '';
  if (a >= 1e7) return `${s}₹${+(a / 1e7).toFixed(2)} Cr`;
  if (a >= 1e5) return `${s}₹${+(a / 1e5).toFixed(a >= 1e6 ? 1 : 2)} L`;
  if (a >= 1e3) return `${s}₹${Math.round(a / 1e3)}k`;
  return `${s}₹${Math.round(a)}`;
};
export const num = (n) => (n == null || !Number.isFinite(n) ? '—' : Math.round(n).toLocaleString('en-IN'));
export const numShort = (n) => {
  if (n == null || !Number.isFinite(n)) return '—';
  const a = Math.abs(n);
  if (a >= 1e7) return `${+(a / 1e7).toFixed(2)} Cr`;
  if (a >= 1e5) return `${+(a / 1e5).toFixed(1)} L`;
  if (a >= 1e3) return `${+(a / 1e3).toFixed(1)}k`;
  return `${Math.round(a)}`;
};
export const pct = (d, digits = 1) => (d == null || !Number.isFinite(d) ? '—' : `${+(d * 100).toFixed(digits)}%`);
export const x = (n) => (n == null || !Number.isFinite(n) ? 'N/A' : `${n.toFixed(2)}x`);
