import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { storage } from '../services/storage';
import { initAnalytics, track } from '../services/analytics';

const UICtx = createContext(null);

export function UIProvider({ children }) {
  const [calc, setCalc] = useState({ open: false, step: 0, seed: null });
  const [modal, setModal] = useState(null); // { type, props }
  const [toastMsg, setToastMsg] = useState('');
  const [contactTab, setContactTab] = useState('brief');
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setThemeState] = useState(() => storage.get('gx_theme', 'light'));
  const toastTimer = useRef(0);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    storage.set('gx_theme', theme);
  }, [theme]);

  useEffect(() => {
    const c = storage.get('gx_cookie');
    if (c) initAnalytics(c.v);
  }, []);

  const toast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 2800);
  }, []);

  const openCalculator = useCallback((opts = {}) => {
    setCalc({ open: true, step: opts.step ?? 0, seed: opts.seed || null, t: Date.now() });
    track('calculator_open', { from: opts.from || 'unknown' });
  }, []);
  const closeCalculator = useCallback(() => setCalc((c) => ({ ...c, open: false })), []);

  const openModal = useCallback((type, props = {}) => setModal({ type, props }), []);
  const closeModal = useCallback(() => setModal(null), []);

  const bookCall = useCallback(() => {
    setContactTab('book');
    setCalc((c) => ({ ...c, open: false }));
    setModal(null);
    setTimeout(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }), 80);
  }, []);

  const value = useMemo(() => ({
    calc, openCalculator, closeCalculator,
    modal, openModal, closeModal,
    toast, toastMsg,
    contactTab, setContactTab, bookCall,
    theme, setTheme: setThemeState,
    menuOpen, setMenuOpen,
  }), [menuOpen, calc, openCalculator, closeCalculator, modal, openModal, closeModal, toast, toastMsg, contactTab, bookCall, theme]);

  return <UICtx.Provider value={value}>{children}</UICtx.Provider>;
}

export const useUI = () => useContext(UICtx);
