import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { X, ArrowLeft, ArrowRight } from 'lucide-react';
import CampaignBrief from './CampaignBrief';
import BudgetPlanner from './BudgetPlanner';
import DeliveryEstimator from './DeliveryEstimator';
import ROICalculator from './ROICalculator';
import ResultsSummary, { summaryText } from './ResultsSummary';
import ResultsPanel from './ResultsPanel';
import { estimate, defaultAssumptions, validateBrief, INDUSTRIES, saveEstimate, encodeShare, decodeShare } from '../services/calculatorService';
import { useUI } from '../context/UIContext';
import { storage } from '../services/storage';
import { track } from '../services/analytics';

const STEPS = ['Campaign brief', 'Budget', 'Performance', 'ROI', 'Summary'];
const KEY = 'gx_planner_v1';

function initialState() {
  return {
    brief: { businessName: '', product: '', industry: 'retail', category: 'Product brand', location: '', objective: 'leads', conversionAction: 'enquiry', targetAudience: '', campaignType: 'Product or service launch', months: 3, addressableAudience: '' },
    budgetInput: { basis: 'total', amount: 300000, gstEnabled: true, gstIncluded: false, gstRate: 0.18, feeType: 'percent', feePercent: 0.15, feeMonthly: 30000, production: 30000, other: 0, channels: [{ key: 'google', pct: 0.5 }, { key: 'meta', pct: 0.3 }, { key: 'inapp', pct: 0.2 }] },
    assumptions: defaultAssumptions('retail'),
    roiInput: { ordersOverride: '', gstAsCost: false },
  };
}
function loadState() {
  const h = window.location.hash;
  if (h.startsWith('#plan=')) { const s = decodeShare(h.slice(6)); if (s?.brief && s?.budgetInput && s?.assumptions) return { s, shared: true }; }
  const saved = storage.get(KEY);
  if (saved?.brief && saved?.assumptions?.channels) return { s: saved, shared: false };
  return { s: initialState(), shared: false };
}

/** GrowthX Campaign Planner — five sections, three calculation layers. */
export default function Calculator() {
  const { calc, closeCalculator, openModal, bookCall, toast } = useUI();
  const loaded = useRef(loadState());
  const [state, setState] = useState(loaded.current.s);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const panel = useRef(null);
  const bodyRef = useRef(null);
  const lastFocus = useRef(null);

  useEffect(() => { if (loaded.current.shared) { setStep(4); window.history.replaceState(null, '', window.location.pathname); setTimeout(() => toast('Shared estimate loaded.'), 400); } }, [toast]);
  useEffect(() => { if (loaded.current.shared && !calc.open) { /* open after shared link */ } }, [calc.open]);

  // seed from CTAs (channel / budget) and step
  useEffect(() => {
    if (!calc.open) return;
    if (typeof calc.step === 'number') setStep(calc.step);
    const seed = calc.seed;
    if (seed) {
      setState((st) => {
        let bi = st.budgetInput;
        if (seed.channel && !bi.channels.some((c) => c.key === seed.channel)) {
          const ch = [...bi.channels, { key: seed.channel, pct: 0 }];
          bi = { ...bi, channels: ch.map((c) => ({ ...c, pct: 1 / ch.length })) };
        }
        if (seed.budget) bi = { ...bi, basis: 'monthly', amount: seed.budget };
        return { ...st, budgetInput: bi };
      });
    }
  }, [calc.open, calc.t]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { storage.set(KEY, state); }, [state]);

  // open/close side effects, focus trap, Esc
  useEffect(() => {
    if (!calc.open) return undefined;
    lastFocus.current = document.activeElement;
    document.body.classList.add('drawer-open'); document.body.style.overflow = 'hidden';
    const t = setTimeout(() => panel.current?.querySelector('.cp-x')?.focus(), 80);
    const key = (e) => {
      if (e.key === 'Escape' && !document.querySelector('.modal.show')) closeCalculator();
      if (e.key === 'Tab' && !document.querySelector('.modal.show')) {
        const f = [...panel.current.querySelectorAll('button,input,select,textarea,summary,a[href]')].filter((x) => !x.disabled && x.offsetParent);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener('keydown', key);
    return () => { clearTimeout(t); document.removeEventListener('keydown', key); document.body.classList.remove('drawer-open'); if (!document.querySelector('.modal.show')) document.body.style.overflow = ''; lastFocus.current?.focus?.(); };
  }, [calc.open, closeCalculator]);

  const setBrief = useCallback((p) => setState((s) => ({ ...s, brief: { ...s.brief, ...p } })), []);
  const setBudget = useCallback((p) => setState((s) => ({ ...s, budgetInput: { ...s.budgetInput, ...p } })), []);
  const setA = useCallback((p) => setState((s) => ({ ...s, assumptions: { ...s.assumptions, ...p } })), []);
  const setRoi = useCallback((p) => setState((s) => ({ ...s, roiInput: { ...s.roiInput, ...p } })), []);
  const onIndustry = useCallback((key) => {
    setState((s) => {
      const ind = INDUSTRIES[key];
      const a = { ...s.assumptions, sources: { ...s.assumptions.sources } };
      // only replace values the user has not supplied themselves
      [['aov', 'aov'], ['grossMargin', 'grossMargin'], ['leadRate', 'leadRate'], ['purchaseRate', 'purchaseRate']].forEach(([k, src]) => {
        if ((a.sources[src]?.sourceType || 'illustrative') === 'illustrative') a[k] = ind[k];
      });
      return { ...s, brief: { ...s.brief, industry: key }, assumptions: a };
    });
  }, []);

  const result = useMemo(() => estimate(state), [state]);
  const go = (n) => {
    if (n > 0 && step === 0) {
      const e = validateBrief(state.brief);
      setErrors(e);
      if (Object.keys(e).length) { toast('Please complete the highlighted fields.'); return; }
    }
    const next = Math.max(0, Math.min(STEPS.length - 1, n));
    setStep(next);
    track('calculator_step', { step: STEPS[next] });
    bodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const text = () => summaryText(result, state.brief);
  const actions = {
    onCopy: async () => { try { await navigator.clipboard.writeText(text()); toast('Summary copied.'); } catch { toast('Copy is not available in this browser.'); } },
    onPrint: () => { track('calculator_pdf'); document.body.classList.add('print-estimate'); setTimeout(() => { window.print(); document.body.classList.remove('print-estimate'); }, 50); },
    onShare: async () => {
      const url = `${window.location.origin}${window.location.pathname}#plan=${encodeShare(state)}`;
      try { await navigator.clipboard.writeText(url); toast('Share link copied.'); } catch { window.prompt('Copy this link', url); }
    },
    onSave: async () => { const r = await saveEstimate(state, result); toast(r.mode === 'supabase' ? 'Estimate saved.' : 'Estimate saved in this browser.'); },
    onQuote: () => { track('calculator_quote'); openModal('quote', { estimate: text(), company: state.brief.businessName }); },
    onBook: () => bookCall(),
  };

  return (
    <>
      <div className={`cp-scrim${calc.open ? ' show' : ''}`} onClick={closeCalculator} />
      <aside ref={panel} className={`cp${calc.open ? ' open' : ''}`} role="dialog" aria-modal="true" aria-labelledby="cp-title" aria-hidden={!calc.open}>
        <header className="cp-head">
          <div className="cp-t"><b id="cp-title">GrowthX Campaign Planner</b><span>Discover what your marketing budget could achieve.</span></div>
          <button className="cp-x" onClick={closeCalculator} aria-label="Close planner"><X size={18} /></button>
        </header>
        <nav className="cp-steps" aria-label="Planner steps">
          <div className="cp-track"><i style={{ transform: `scaleX(${step / (STEPS.length - 1)})` }} /></div>
          {STEPS.map((s, i) => (
            <button key={s} className={`${i === step ? 'on' : ''}${i < step ? ' done' : ''}`} aria-current={i === step ? 'step' : undefined} onClick={() => go(i)}>
              <b>{i < step ? '✓' : i + 1}</b><span>{s}</span>
            </button>
          ))}
        </nav>
        <div className="cp-body" ref={bodyRef}>
          <div className="cp-grid">
            <div className="cp-main" key={step}>
              {step === 0 && <CampaignBrief brief={state.brief} set={setBrief} errors={errors} market={result.market} onIndustry={onIndustry} />}
              {step === 1 && <BudgetPlanner input={state.budgetInput} set={setBudget} budget={result.budget} months={state.brief.months} />}
              {step === 2 && <DeliveryEstimator delivery={result.delivery} budget={result.budget} brief={state.brief} assumptions={state.assumptions} setA={setA} />}
              {step === 3 && <ROICalculator outcome={result.outcome} delivery={result.delivery} budget={result.budget} assumptions={state.assumptions} setA={setA} roi={state.roiInput} setRoi={setRoi} objective={state.brief.objective} />}
              {step === 4 && <ResultsSummary result={result} brief={state.brief} {...actions} />}
            </div>
            {step < 4 && <ResultsPanel result={result} objective={state.brief.objective} />}
          </div>
        </div>
        <footer className="cp-foot">
          <button className="btn btn-line" onClick={() => go(step - 1)} disabled={step === 0}><ArrowLeft size={16} /> Back</button>
          <span className="cp-count">Step {step + 1} of {STEPS.length}</span>
          {step < STEPS.length - 1
            ? <button className="btn btn-red" onClick={() => go(step + 1)}>Next: {STEPS[step + 1]} <ArrowRight size={16} /></button>
            : <button className="btn btn-red" onClick={actions.onQuote}>Request a quotation ↗</button>}
        </footer>
      </aside>
    </>
  );
}
