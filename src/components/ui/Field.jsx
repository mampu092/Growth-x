/** Labelled form field with inline validation message. */
export function Field({ label, id, error, full, children, hint }) {
  return (
    <div className={`fld${error ? ' bad' : ''}${full ? ' full' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error && <div className="hint">{hint}</div>}
      <div className="er" role={error ? 'alert' : undefined}>{error}</div>
    </div>
  );
}
export const Honeypot = ({ value, onChange }) => (
  <input className="hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={value} onChange={(e) => onChange(e.target.value)} />
);
