/** Input validation shared by the UI and (later) server-side recalculation. */
export function validateBrief(b) {
  const e = {};
  if (!b.industry) e.industry = 'Choose an industry.';
  if (!b.objective) e.objective = 'Choose a campaign objective.';
  if (!b.location || b.location.trim().length < 2) e.location = 'Enter a city, region or “Online / pan-India”.';
  if (!(Number(b.months) >= 1 && Number(b.months) <= 36)) e.months = 'Campaign length must be 1–36 months.';
  if (b.addressableAudience !== '' && b.addressableAudience != null && !(Number(b.addressableAudience) >= 0)) e.addressableAudience = 'Enter a positive number.';
  return e;
}
export function validateRate(v, { allowNull = false } = {}) {
  if (v == null || v === '') return allowNull ? null : 'Required.';
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0 || n > 1) return 'Enter a value between 0% and 100%.';
  return null;
}
export function validateMoney(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) return 'Enter a non-negative amount.';
  return null;
}
