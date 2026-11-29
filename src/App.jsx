import { useEffect } from 'react';
import { UIProvider, useUI } from './context/UIContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Calculator from './calculator/Calculator';
import Modals from './components/ui/Modals';
import Toast from './components/ui/Toast';
import CookieBanner from './components/ui/CookieBanner';
import FloatingDock from './components/ui/FloatingDock';
import NotFound from './components/ui/NotFound';

function Shell() {
  const { openCalculator } = useUI();
  useEffect(() => {
    if (window.location.hash.startsWith('#plan=')) openCalculator({ step: 4, from: 'share_link' });
  }, [openCalculator]);
  return (
    <>
      <Navbar />
      <Home />
      <Calculator />
      <Modals />
      <FloatingDock />
      <CookieBanner />
      <Toast />
      <NotFound />
    </>
  );
}

export default function App() {
  return (
    <UIProvider>
      <Shell />
    </UIProvider>
  );
}
