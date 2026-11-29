import { useEffect, useState } from 'react';
import { ArrowUpRight, Calculator, ChevronDown, Moon, Sun, X } from 'lucide-react';
import { NAV, SECTION_NAMES, CONTACT } from '../content/site';
import { useUI } from '../context/UIContext';

const ORDER = ['about', 'work', 'studio', 'services', 'process', 'planner', 'pricing', 'faq', 'contact'];

export default function Navbar() {
  const { openCalculator, theme, setTheme, menuOpen, setMenuOpen } = useUI();
  const [solid, setSolid] = useState(false);
  const [active, setActive] = useState('');
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 900px)').matches);
  const [ddOpen, setDdOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)');
    const on = () => setMobile(mq.matches);
    mq.addEventListener ? mq.addEventListener('change', on) : mq.addListener(on);
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; setSolid(window.scrollY > window.innerHeight * 0.85); });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); mq.removeEventListener ? mq.removeEventListener('change', on) : mq.removeListener(on); };
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
    ORDER.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen);
    document.body.style.overflow = menuOpen ? 'hidden' : '';
  }, [menuOpen]);

  const away = solid && mobile;
  const close = () => setMenuOpen(false);
  const calc = (from) => { close(); setDdOpen(false); openCalculator({ from }); };

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className={`nav${solid ? ' solid' : ''}${away ? ' away' : ''}`}>
        <div className="wrap bar">
          <a href="#top" className="logo" aria-label="GrowthX home" onClick={close}>Growth X</a>
          <nav className="links" aria-label="Primary">
            {NAV.map((n) => <a key={n.id} href={`#${n.id}`} className={active === n.id ? 'on' : ''}>{n.label}</a>)}
          </nav>
          <div className="nav-r">
            <button className="ic-btn theme-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title="Light / dark">
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="calc-pill" onClick={() => calc('nav')} aria-label="Open the campaign planner"><Calculator size={18} /><span>Plan your budget</span></button>
            <a href="#contact" className="btn btn-red btn-sm lt">Let’s talk <ArrowUpRight className="ar" size={14} /></a>
            <button className="ic-btn burger" aria-label="Menu" aria-expanded={menuOpen} aria-controls="mnav" onClick={() => setMenuOpen(!menuOpen)}><span className="bl" /><span className="bl" /></button>
          </div>
        </div>
      </header>

      <div className={`lnav${away ? ' show' : ''}${ddOpen ? ' open' : ''}`}>
        <div className="lnav-in">
          <button className="lnav-t" aria-expanded={ddOpen} aria-controls="lnavDD" onClick={() => setDdOpen(!ddOpen)}>
            <small>GrowthX</small><span>{SECTION_NAMES[active] || 'Home'}</span><ChevronDown size={14} />
          </button>
          <div className="lnav-r">
            <button className="lnav-ic" onClick={() => calc('local-nav')} aria-label="Open the campaign planner"><Calculator size={19} /></button>
            <a href="#contact" className="lnav-cta">Let’s talk</a>
          </div>
        </div>
        <div className="lnav-dd" id="lnavDD"><div>
          {ORDER.map((id) => <a key={id} href={`#${id}`} className={active === id ? 'on' : ''} onClick={() => setDdOpen(false)}>{SECTION_NAMES[id]}</a>)}
        </div></div>
      </div>

      <div className={`mnav${menuOpen ? ' open' : ''}`} id="mnav" aria-hidden={!menuOpen}>
        <button className="mnav-x" onClick={close} aria-label="Close menu"><X size={20} /></button>
        <div className="mnav-in">
          <small>Explore GrowthX</small>
          {ORDER.slice(0, 8).map((id) => <a key={id} href={`#${id}`} onClick={close}>{SECTION_NAMES[id]}</a>)}
          <div className="mnav-ft">
            <button className="btn btn-red" onClick={() => calc('menu')}>Plan your budget</button>
            <a href="#contact" className="btn btn-glass" onClick={close}>Let’s talk ↗</a>
            <div className="row"><span>{CONTACT.email}</span>
              <button className="btn btn-glass btn-sm" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />} {theme === 'dark' ? 'Light' : 'Dark'}</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
