import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Modal from './Modal';
import { Field, Honeypot } from './Field';
import Done from './Done';
import { useUI } from '../../context/UIContext';
import { submitLead, EMAIL_RE } from '../../services/leadService';
import { LEGAL, CASES } from '../../content/site';

const PLANS = ['Launch', 'Grow', 'Scale', 'Not sure yet'];

function useForm(initial, rules) {
  const [v, setV] = useState(initial);
  const [err, setErr] = useState({});
  const set = (k) => (e) => { const val = e?.target ? e.target.value : e; setV((s) => ({ ...s, [k]: val })); if (err[k]) setErr((s) => ({ ...s, [k]: '' })); };
  const validate = () => { const e = {}; for (const [k, fn] of Object.entries(rules)) { const m = fn(v[k] ?? '', v); if (m) e[k] = m; } setErr(e); return Object.keys(e).length === 0; };
  return { v, set, err, validate, setV };
}
const req = (m) => (x) => (String(x).trim() ? '' : m);
const email = (x) => (EMAIL_RE.test(String(x).trim()) ? '' : 'Enter a valid email address.');
const phone = (x) => (/^[0-9+\s-]{8,}$/.test(String(x).trim()) ? '' : 'Enter a valid phone number.');

function Attached({ text }) {
  if (!text) return null;
  return <div className="attach"><b>Attached estimate</b><pre>{text}</pre></div>;
}

function SignupModal({ props, onClose }) {
  const { openModal } = useUI();
  const f = useForm({ name: '', email: '', company: '', phone: '', plan: props.plan || 'Grow', website: '' }, { name: req('Please enter your name.'), email, company: req('Please add your company.'), phone });
  const [state, setState] = useState({ busy: false, done: false, error: '' });
  const submit = async (e) => {
    e.preventDefault();
    if (!f.validate()) return;
    setState({ busy: true });
    const r = await submitLead('signup', { ...f.v, estimate: props.estimate || '' });
    setState(r.ok ? { done: true } : { error: r.error });
  };
  if (state.done) return <Done title="Welcome to GrowthX." actions={<button className="btn btn-dark btn-sm" onClick={onClose}>Back to the site</button>}>We’ll email <b>{f.v.email}</b>. A strategist will call within one working day.</Done>;
  return (
    <form onSubmit={submit} noValidate className="lt-form">
      <h3 id="mt">Let’s grow on purpose.</h3>
      <p className="msub">Create your GrowthX account. A strategist will call within one working day to set up your first campaign.</p>
      <div className="fgrid">
        <Field label="Full name" id="s_name" error={f.err.name}><input id="s_name" autoComplete="name" placeholder="Alex Taylor" value={f.v.name} onChange={f.set('name')} /></Field>
        <Field label="Work email" id="s_email" error={f.err.email}><input id="s_email" type="email" autoComplete="email" placeholder="alex@company.com" value={f.v.email} onChange={f.set('email')} /></Field>
        <Field label="Company" id="s_co" error={f.err.company}><input id="s_co" autoComplete="organization" placeholder="Your company" value={f.v.company} onChange={f.set('company')} /></Field>
        <Field label="Phone" id="s_ph" error={f.err.phone}><input id="s_ph" type="tel" autoComplete="tel" placeholder="+91 98765 43210" value={f.v.phone} onChange={f.set('phone')} /></Field>
        <div className="fld full"><span className="pl-l" id="planL">Plan</span>
          <div className="plans2" role="radiogroup" aria-labelledby="planL">{PLANS.map((p) => <button type="button" key={p} role="radio" aria-checked={f.v.plan === p} onClick={() => f.set('plan')(p)}>{p === 'Not sure yet' ? 'Not sure' : p}</button>)}</div>
        </div>
        <Honeypot value={f.v.website} onChange={f.set('website')} />
      </div>
      <Attached text={props.estimate} />
      {state.error && <p className="form-err">{state.error}</p>}
      <p className="consent">By signing up you agree to our <button type="button" className="link" onClick={() => openModal('legal', { doc: 'terms' })}>terms</button> and <button type="button" className="link" onClick={() => openModal('legal', { doc: 'privacy' })}>privacy policy</button>.</p>
      <button className="btn btn-red btn-block" type="submit" disabled={state.busy}>{state.busy ? 'Sending…' : <>Create my account <ArrowUpRight size={16} className="ar" /></>}</button>
    </form>
  );
}

function QuoteModal({ props, onClose }) {
  const f = useForm({ name: '', email: '', company: props.company || '', phone: '', notes: '', website: '' }, { name: req('Please enter your name.'), email, company: req('Please add your company.') });
  const [state, setState] = useState({});
  const submit = async (e) => {
    e.preventDefault();
    if (!f.validate()) return;
    setState({ busy: true });
    const r = await submitLead('quote', { ...f.v, estimate: props.estimate || '' });
    setState(r.ok ? { done: true } : { error: r.error });
  };
  if (state.done) return <Done title="Quotation requested." actions={<button className="btn btn-dark btn-sm" onClick={onClose}>Done</button>}>We’ll review your estimate and send a formal quotation to <b>{f.v.email}</b> within two working days.</Done>;
  return (
    <form onSubmit={submit} noValidate className="lt-form">
      <h3 id="mt">Request a formal quotation</h3>
      <p className="msub">We’ll check your assumptions, confirm live media rates and send a written quote. No obligation.</p>
      <div className="fgrid">
        <Field label="Your name" id="q_name" error={f.err.name}><input id="q_name" autoComplete="name" value={f.v.name} onChange={f.set('name')} /></Field>
        <Field label="Work email" id="q_email" error={f.err.email}><input id="q_email" type="email" autoComplete="email" value={f.v.email} onChange={f.set('email')} /></Field>
        <Field label="Company" id="q_co" error={f.err.company}><input id="q_co" autoComplete="organization" value={f.v.company} onChange={f.set('company')} /></Field>
        <Field label="Phone (optional)" id="q_ph"><input id="q_ph" type="tel" autoComplete="tel" value={f.v.phone} onChange={f.set('phone')} /></Field>
        <Field label="Anything else we should know?" id="q_n" full><textarea id="q_n" rows={3} value={f.v.notes} onChange={f.set('notes')} /></Field>
        <Honeypot value={f.v.website} onChange={f.set('website')} />
      </div>
      <Attached text={props.estimate} />
      {state.error && <p className="form-err">{state.error}</p>}
      <button className="btn btn-red btn-block" type="submit" disabled={state.busy}>{state.busy ? 'Sending…' : 'Request quotation ↗'}</button>
    </form>
  );
}

function LegalModal({ props }) {
  const doc = LEGAL[props.doc] || LEGAL.privacy;
  return (
    <div className="lg">
      <h3 id="mt">{doc.title}</h3>
      <p className="msub">Last updated {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
      {doc.body.map(([h, p]) => <div key={h}><h4>{h}</h4><p>{p}</p></div>)}
      {props.doc === 'cookies' && (
        <div className="done-acts" style={{ justifyContent: 'flex-start' }}>
          <button className="btn btn-dark btn-sm" onClick={() => window.dispatchEvent(new CustomEvent('gx-cookie', { detail: 'all' }))}>Accept all</button>
          <button className="btn btn-line btn-sm" onClick={() => window.dispatchEvent(new CustomEvent('gx-cookie', { detail: 'essential' }))}>Essential only</button>
        </div>
      )}
    </div>
  );
}

function CaseModal({ props }) {
  const c = CASES.find((x) => x.id === props.id) || CASES[0];
  const max = Math.max(c.before, c.after);
  return (
    <div className="case-d">
      <span className="tag-illus">Illustrative example — replace with a verified case study</span>
      <h3 id="mt">{c.industry}: {c.metric} {c.metricLabel}</h3>
      <h4>Challenge</h4><p>{c.challenge}</p>
      <h4>Approach</h4><ul>{c.approach.map((a) => <li key={a}>{a}</li>)}</ul>
      <h4>Result</h4>
      <div className="ba">
        <div><span>Before</span><i style={{ width: `${(c.before / max) * 100}%` }} /><b>{c.before}</b></div>
        <div><span>After</span><i className="after" style={{ width: `${(c.after / max) * 100}%` }} /><b>{c.after}</b></div>
        <small>{c.unit}</small>
      </div>
    </div>
  );
}

const MAP = { signup: SignupModal, quote: QuoteModal, legal: LegalModal, case: CaseModal };

export default function Modals() {
  const { modal, closeModal } = useUI();
  const C = modal ? MAP[modal.type] : null;
  return (
    <Modal open={Boolean(C)} onClose={closeModal} labelledBy="mt" wide={modal?.type === 'legal' || modal?.type === 'case'}>
      {C && <C key={modal.type + JSON.stringify(modal.props)} props={modal.props} onClose={closeModal} />}
    </Modal>
  );
}
