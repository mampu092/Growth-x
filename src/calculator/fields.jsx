import { useEffect, useState } from 'react';
import { useCountUp } from '../hooks/useCountUp';
import { SOURCE_TYPES } from '../services/calculatorService';

const parse = (s) => { const n = parseFloat(String(s).replace(/[^\d.-]/g, '')); return Number.isFinite(n) ? n : null; };

export function Text({ label, id, value, onChange, placeholder, error, hint, optional, list, maxLength = 120 }) {
  return (
    <div className={`cf${error ? ' bad' : ''}`}>
      <label htmlFor={id}>{label}{optional && <em> (optional)</em>}</label>
      <input id={id} value={value} placeholder={placeholder} list={list} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(error)} />
      {error ? <span className="cf-err" role="alert">{error}</span> : hint && <span className="cf-hint">{hint}</span>}
    </div>
  );
}

export function Select({ label, id, value, onChange, options, error, hint }) {
  return (
    <div className={`cf${error ? ' bad' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <div className="cf-sel"><select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
      </select></div>
      {error ? <span className="cf-err" role="alert">{error}</span> : hint && <span className="cf-hint">{hint}</span>}
    </div>
  );
}

/** Groww-style: label + editable value box, slider underneath. */
export function Slider({ label, id, value, onChange, min, max, step = 1, kind = 'inr', suffix = '', hint, logScale = false }) {
  const show = (v) => (v == null ? '' : kind === 'inr' ? Math.round(v).toLocaleString('en-IN') : kind === 'pct' ? +(v * 100).toFixed(2) : Number(v).toLocaleString('en-IN'));
  const [txt, setTxt] = useState(show(value));
  const [bad, setBad] = useState(false);
  useEffect(() => { setTxt(show(value)); setBad(false); }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  const toModel = (n) => (kind === 'pct' ? n / 100 : n);
  const lo = kind === 'pct' ? min * 100 : min, hi = kind === 'pct' ? max * 100 : max;
  // optional log slider for wide money ranges
  const toPos = (v) => (logScale ? (Math.log(v) - Math.log(min)) / (Math.log(max) - Math.log(min)) * 1000 : v);
  const fromPos = (p) => (logScale ? Math.exp(Math.log(min) + (p / 1000) * (Math.log(max) - Math.log(min))) : p);
  const rv = logScale ? toPos(Math.min(max, Math.max(min, value || min))) : Math.min(max, Math.max(min, value ?? min));
  const pctFill = logScale ? rv / 10 : ((rv - min) / (max - min)) * 100;
  const snap = (v) => { if (!logScale) return v; const mag = Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.round(v / mag) * mag; };
  return (
    <div className={`cs${bad ? ' bad' : ''}`}>
      <div className="cs-top">
        <label htmlFor={id}>{label}</label>
        <div className="cs-box">{kind === 'inr' && <span>₹</span>}
          <input id={id} inputMode="decimal" value={txt}
            onChange={(e) => { setTxt(e.target.value); const n = parse(e.target.value); const ok = n != null && n >= lo && n <= hi; setBad(!ok); if (ok) onChange(toModel(n)); }}
            onBlur={() => { const n = parse(txt); const c = n == null ? value : toModel(Math.min(hi, Math.max(lo, n))); onChange(c); setTxt(show(c)); setBad(false); }} />
          {kind === 'pct' && <span>%</span>}{suffix && <span>{suffix}</span>}
        </div>
      </div>
      <input type="range" aria-label={label} min={logScale ? 0 : min} max={logScale ? 1000 : max} step={logScale ? 1 : step} value={rv}
        style={{ '--p': `${pctFill}%` }} onChange={(e) => onChange(logScale ? snap(fromPos(+e.target.value)) : +e.target.value)} />
      {bad ? <span className="cf-err">Enter a value between {kind === 'inr' ? '₹' : ''}{lo.toLocaleString('en-IN')} and {kind === 'inr' ? '₹' : ''}{hi.toLocaleString('en-IN')}{kind === 'pct' ? '%' : ''}.</span> : hint && <span className="cf-hint">{hint}</span>}
    </div>
  );
}

/** Compact numeric input for assumptions (money or percent). */
export function NumInput({ value, onChange, kind = 'inr', min = 0, max = 1e9, label, allowEmpty = false, placeholder }) {
  const show = (v) => (v == null || v === '' ? '' : kind === 'pct' ? String(+(v * 100).toFixed(3)) : String(v));
  const [txt, setTxt] = useState(show(value));
  useEffect(() => { setTxt(show(value)); }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  const commit = (s) => {
    if (s.trim() === '' && allowEmpty) { onChange(null); return; }
    const n = parse(s); if (n == null) return;
    const v = kind === 'pct' ? Math.min(100, Math.max(0, n)) / 100 : Math.min(max, Math.max(min, n));
    onChange(v);
  };
  return (
    <span className="ni">{kind === 'inr' && <i>₹</i>}
      <input inputMode="decimal" aria-label={label} value={txt} placeholder={placeholder} onChange={(e) => { setTxt(e.target.value); commit(e.target.value); }} onBlur={() => setTxt(show(value))} />
      {kind === 'pct' && <i>%</i>}
    </span>
  );
}

export function Toggle({ label, checked, onChange, desc, id }) {
  return (
    <div className="ct-row">
      <div><label htmlFor={id}>{label}</label>{desc && <p>{desc}</p>}</div>
      <button id={id} type="button" role="switch" aria-checked={checked} className={`sw${checked ? ' on' : ''}`} onClick={() => onChange(!checked)}><i /></button>
    </div>
  );
}

export function Seg({ value, onChange, options, label }) {
  return (
    <div className="cseg" role="radiogroup" aria-label={label}>
      {options.map((o) => <button type="button" key={o.value} role="radio" aria-checked={value === o.value} className={value === o.value ? 'on' : ''} onClick={() => onChange(o.value)}>{o.label}</button>)}
    </div>
  );
}

export function SourceSelect({ source = {}, onChange, label }) {
  return (
    <span className={`src src-${source.sourceType || 'illustrative'}`}>
      <select aria-label={`Source for ${label}`} value={source.sourceType || 'illustrative'} onChange={(e) => onChange({ ...source, sourceType: e.target.value, sourceDate: new Date().toISOString().slice(0, 7), sourceName: e.target.value === 'illustrative' ? 'GrowthX planning default' : (SOURCE_TYPES.find((s) => s.value === e.target.value) || {}).label })}>
        {SOURCE_TYPES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
      </select>
    </span>
  );
}

export function Metric({ label, value, format, sub, tone, big, na = 'N/A', note }) {
  const shown = useCountUp(Number.isFinite(value) ? value : null);
  const isNum = Number.isFinite(value);
  return (
    <div className={`mt${big ? ' big' : ''}${tone ? ` ${tone}` : ''}`}>
      <span className="mt-l">{label}</span>
      <b>{isNum ? format(shown) : na}</b>
      {sub && <small>{sub}</small>}
      {note && !isNum && <small className="mt-n">{note}</small>}
    </div>
  );
}

export const EstLabel = ({ children = 'Scenario estimate · illustrative assumptions' }) => <span className="est-label">{children}</span>;
