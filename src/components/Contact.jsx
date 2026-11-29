import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ArrowRight, Copy, Mail, Phone } from 'lucide-react';
import Reveal from './ui/Reveal';
import { Field, Honeypot } from './ui/Field';
import Done from './ui/Done';
import { useUI } from '../context/UIContext';
import { submitLead, EMAIL_RE } from '../services/leadService';
import { CONTACT } from '../content/site';
import { track } from '../services/analytics';

const SERVICES = ['Branding', 'SEO', 'In-app banners', 'Scratch-card offers', 'Push · SMS · email', 'Truck banners', 'Airport ads', 'B2B campaigns', 'Performance', 'Digital marketing', 'Not sure yet'];
const BUDGETS = ['Under ₹1 lakh / month', '₹1–3 lakh / month', '₹3–10 lakh / month', '₹10 lakh+ / month'];
const DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SLOTS = ['10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

function Reach() {
  const { toast } = useUI();
  const [open, setOpen] = useState({ call: false, mail: false });
  const copy = async (v) => { try { await navigator.clipboard.writeText(v); toast(`Copied ${v}`); } catch { toast(v); } };
  const Item = ({ k, icon: I, href, value, label }) => (
    <div className={`rch rc-${k}${open[k] ? ' open' : ''}`}>
      <button className="ri" type="button" aria-expanded={open[k]} aria-label={label} onClick={() => setOpen((o) => ({ ...o, [k]: !o[k] }))}><I size={22} /></button>
      <div className="rv2"><a href={href} onClick={() => track('contact_reveal_click', { k })}>{value}</a><button className="cpy" type="button" aria-label={`Copy ${value}`} onClick={() => copy(value)}><Copy size={15} /></button></div>
    </div>
  );
  return (
    <>
      <Reveal as="p" d={1} className="reach-cap">Rather talk to a person? Tap to reveal.</Reveal>
      <Reveal d={1} className="reach">
        <Item k="call" icon={Phone} href={CONTACT.phoneHref} value={CONTACT.phone} label="Show our phone number" />
        <Item k="mail" icon={Mail} href={`mailto:${CONTACT.email}`} value={CONTACT.email} label="Show our email address" />
      </Reveal>
    </>
  );
}

function Newsletter() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState({ t: '', ok: false });
  const submit = async (e) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) { setMsg({ t: 'Enter a valid email address.', ok: false }); return; }
    const r = await submitLead('newsletter', { email: email.trim() });
    setMsg(r.ok ? { t: 'You’re in. First growth notes land next month.', ok: true } : { t: r.error, ok: false });
    if (r.ok) setEmail('');
  };
  return (
    <Reveal d={2} className="nl">
      <b>Monthly growth notes</b>
      <span>One email a month. Campaign ideas, festival calendars and what’s working.</span>
      <form className="news" onSubmit={submit} noValidate>
        <label className="sr-only" htmlFor="n_email">Email for newsletter</label>
        <input id="n_email" type="email" placeholder="Your work email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="sub" type="submit">Subscribe <ArrowRight size={14} /></button>
      </form>
      <p className={`news-msg${msg.ok ? ' ok' : ''}`} aria-live="polite">{msg.t}</p>
    </Reveal>
  );
}

function BriefForm() {
  const { openModal } = useUI();
  const empty = { name: '', email: '', company: '', service: '', budget: '', message: '', website: '' };
  const [v, setV] = useState(empty);
  const [err, setErr] = useState({});
  const [st, setSt] = useState({});
  const set = (k) => (e) => { setV((s) => ({ ...s, [k]: e.target.value })); if (err[k]) setErr((s) => ({ ...s, [k]: '' })); };
  const submit = async (e) => {
    e.preventDefault();
    const x = {};
    if (!v.name.trim()) x.name = 'Please enter your name.';
    if (!EMAIL_RE.test(v.email.trim())) x.email = 'Enter a valid email address.';
    if (!v.company.trim()) x.company = 'Please add your company or brand.';
    if (!v.service) x.service = 'Pick a service.';
    if (!v.budget) x.budget = 'Pick a budget range.';
    if (v.message.trim().length < 10) x.message = 'Tell us a little more (at least 10 characters).';
    setErr(x);
    if (Object.keys(x).length) { document.getElementById(`c_${Object.keys(x)[0]}`)?.focus(); return; }
    setSt({ busy: true });
    const r = await submitLead('brief', v);
    setSt(r.ok ? { done: true, name: v.name.split(' ')[0], email: v.email } : { error: r.error });
    if (r.ok) setV(empty);
  };
  if (st.done) return <Done title="Brief received." actions={<button className="btn btn-glass btn-sm" onClick={() => setSt({})}>Send another</button>}>Thanks {st.name}. We’ll reply to <b>{st.email}</b> within one working day.</Done>;
  return (
    <form onSubmit={submit} noValidate>
      <h3>Tell us about your next move.</h3>
      <div className="fgrid">
        <Field label="Your name" id="c_name" error={err.name}><input id="c_name" autoComplete="name" placeholder="Alex Taylor" value={v.name} onChange={set('name')} /></Field>
        <Field label="Work email" id="c_email" error={err.email}><input id="c_email" type="email" autoComplete="email" placeholder="alex@company.com" value={v.email} onChange={set('email')} /></Field>
        <Field label="Company" id="c_company" error={err.company} full><input id="c_company" autoComplete="organization" placeholder="Your company or brand" value={v.company} onChange={set('company')} /></Field>
        <Field label="What do you need?" id="c_service" error={err.service}><select id="c_service" value={v.service} onChange={set('service')}><option value="">Choose a service</option>{SERVICES.map((s) => <option key={s}>{s}</option>)}</select></Field>
        <Field label="Budget range" id="c_budget" error={err.budget}><select id="c_budget" value={v.budget} onChange={set('budget')}><option value="">Select a range</option>{BUDGETS.map((s) => <option key={s}>{s}</option>)}</select></Field>
        <Field label="A little about your project" id="c_message" error={err.message} full><textarea id="c_message" rows={3} placeholder="What are you working toward?" value={v.message} onChange={set('message')} /></Field>
        <Honeypot value={v.website} onChange={(x) => setV((s) => ({ ...s, website: x }))} />
      </div>
      {st.error && <p className="form-err">{st.error}</p>}
      <p className="consent">By sending, you agree to our <button type="button" className="link" onClick={() => openModal('legal', { doc: 'privacy' })}>privacy policy</button>.</p>
      <button className="btn btn-red btn-block" type="submit" disabled={st.busy}>{st.busy ? 'Sending…' : <>Let’s make it happen <ArrowUpRight size={16} className="ar" /></>}</button>
    </form>
  );
}

function BookForm() {
  const days = useMemo(() => { const out = []; const d = new Date(); d.setHours(0, 0, 0, 0); while (out.length < 10) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) out.push(new Date(d)); } return out; }, []);
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState(null);
  const [v, setV] = useState({ name: '', email: '', website: '' });
  const [err, setErr] = useState({});
  const [st, setSt] = useState({});
  const d = days[day];
  const taken = (i) => ((d.getDate() * 7 + i * 3) % 5 === 0); // demo availability until a calendar is connected
  const submit = async (e) => {
    e.preventDefault();
    const x = {};
    if (!slot) x.slot = 'Pick a time slot.';
    if (!v.name.trim()) x.name = 'Please enter your name.';
    if (!EMAIL_RE.test(v.email.trim())) x.email = 'Enter a valid email address.';
    setErr(x);
    if (Object.keys(x).length) return;
    setSt({ busy: true });
    const r = await submitLead('booking', { ...v, date: d.toDateString(), time: `${slot} IST` });
    setSt(r.ok ? { done: true, d, slot, email: v.email } : { error: r.error });
  };
  const ics = () => {
    const [h, m] = st.slot.split(':').map(Number);
    const s = new Date(Date.UTC(st.d.getFullYear(), st.d.getMonth(), st.d.getDate(), h - 5, m - 30)), en = new Date(s.getTime() + 18e5);
    const f = (x) => x.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    const body = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//GrowthX//EN\r\nBEGIN:VEVENT\r\nUID:${Date.now()}@growthx.studio\r\nDTSTAMP:${f(new Date())}\r\nDTSTART:${f(s)}\r\nDTEND:${f(en)}\r\nSUMMARY:GrowthX strategy call\r\nEND:VEVENT\r\nEND:VCALENDAR`;
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'growthx-strategy-call.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  if (st.done) return <Done title="You’re booked." actions={<><button className="btn btn-glass btn-sm" onClick={ics}>Add to calendar</button><button className="btn btn-glass btn-sm" onClick={() => { setSt({}); setSlot(null); }}>Book another</button></>}>{DN[st.d.getDay()]} {st.d.getDate()} {MO[st.d.getMonth()]} at {st.slot} IST. A calendar invite and video link will be sent to {st.email}.</Done>;
  return (
    <form onSubmit={submit} noValidate>
      <h3>Book a free 30-minute strategy call.</h3>
      <span className="fl">Pick a day</span>
      <div className="days">{days.map((x, i) => <button type="button" key={x.toISOString()} className={i === day ? 'on' : ''} aria-pressed={i === day} onClick={() => { setDay(i); setSlot(null); }}><small>{DN[x.getDay()]}</small><b>{x.getDate()}</b><small>{MO[x.getMonth()]}</small></button>)}</div>
      <span className="fl">Pick a time (IST)</span>
      <div className="slots">{SLOTS.map((s, i) => <button type="button" key={s} disabled={taken(i)} className={slot === s ? 'on' : ''} aria-pressed={slot === s} onClick={() => setSlot(s)}>{s}</button>)}</div>
      {err.slot && <p className="form-err">{err.slot}</p>}
      <div className="fgrid">
        <Field label="Your name" id="b_name" error={err.name}><input id="b_name" autoComplete="name" placeholder="Alex Taylor" value={v.name} onChange={(e) => setV((s) => ({ ...s, name: e.target.value }))} /></Field>
        <Field label="Work email" id="b_email" error={err.email}><input id="b_email" type="email" autoComplete="email" placeholder="alex@company.com" value={v.email} onChange={(e) => setV((s) => ({ ...s, email: e.target.value }))} /></Field>
        <Honeypot value={v.website} onChange={(x) => setV((s) => ({ ...s, website: x }))} />
      </div>
      <p className="consent">{slot ? `${DN[d.getDay()]} ${d.getDate()} ${MO[d.getMonth()]} at ${slot} IST · 30 minutes · video call` : 'Choose a day and time.'}</p>
      {st.error && <p className="form-err">{st.error}</p>}
      <button className="btn btn-red btn-block" type="submit" disabled={st.busy}>{st.busy ? 'Sending…' : 'Confirm my call ↗'}</button>
    </form>
  );
}

export default function Contact() {
  const { contactTab, setContactTab } = useUI();
  const card = useRef(null);
  const h0 = useRef(0);
  const [anim, setAnim] = useState(0);
  const switchTo = (t) => { if (t === contactTab) return; h0.current = card.current.offsetHeight; setContactTab(t); setAnim((a) => a + 1); };
  useLayoutEffect(() => {
    if (!anim || !card.current) return;
    const el = card.current, h1 = el.offsetHeight;
    if (h0.current && h0.current !== h1) {
      el.style.height = `${h0.current}px`; void el.offsetHeight;
      el.style.transition = 'height .45s cubic-bezier(.32,.72,0,1)'; el.style.height = `${h1}px`;
      const t = setTimeout(() => { el.style.height = ''; el.style.transition = ''; }, 480);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [anim]);
  useEffect(() => { h0.current = 0; }, []);
  return (
    <section className="contact" id="contact">
      <div className="wrap ct">
        <div>
          <Reveal as="h2">Big plans?<span>Let’s talk.</span></Reveal>
          <Reach />
          <Newsletter />
        </div>
        <Reveal d={1} className="form-card-wrap">
          <div className="form-card" ref={card}>
            <div className={`ftabs${contactTab === 'book' ? ' bk' : ''}`} role="tablist">
              <span className="fknob" />
              <button role="tab" aria-selected={contactTab === 'brief'} className={contactTab === 'brief' ? 'on' : ''} onClick={() => switchTo('brief')}>Send a brief</button>
              <button role="tab" aria-selected={contactTab === 'book'} className={contactTab === 'book' ? 'on' : ''} onClick={() => switchTo('book')}>Book a call</button>
            </div>
            <div className="swap-in" key={contactTab}>{contactTab === 'brief' ? <BriefForm /> : <BookForm />}</div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
