import { useUI } from '../context/UIContext';
import { CONTACT } from '../content/site';

export default function Footer() {
  const { openModal, openCalculator } = useUI();
  const legal = (doc) => openModal('legal', { doc });
  return (
    <footer className="foot-wrap">
      <div className="wrap foot">
        <div className="foot-row">
          <span>© {new Date().getFullYear()} GrowthX. All rights reserved.</span>
          <nav aria-label="Legal and site">
            <button onClick={() => legal('privacy')}>Privacy</button>
            <button onClick={() => legal('terms')}>Terms</button>
            <button onClick={() => legal('cookies')}>Cookies</button>
            <a href="#pricing">Pricing</a>
            <button onClick={() => openCalculator({ from: 'footer' })}>Planner</button>
          </nav>
          <div className="soc">
            <a href={CONTACT.socials.instagram} target="_blank" rel="noopener noreferrer" aria-label="GrowthX on Instagram"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg></a>
            <a href={CONTACT.socials.facebook} target="_blank" rel="noopener noreferrer" aria-label="GrowthX on Facebook"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 00-1.6 19.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0012 2z" /></svg></a>
            <a href={CONTACT.socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="GrowthX on LinkedIn"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 11-.01 5 2.5 2.5 0 01.01-5zM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.7-2 4 0 4.7 2.6 4.7 6V21h-4v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9V21H9z" /></svg></a>
          </div>
        </div>
        <div className="mega" aria-hidden="true">Growth X</div>
      </div>
    </footer>
  );
}
