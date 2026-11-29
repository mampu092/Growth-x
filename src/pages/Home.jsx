import Hero from '../components/Hero';
import WhatWeDo from '../components/WhatWeDo';
import Results from '../components/Results';
import DynamisStudio from '../studio/DynamisStudio';
import Services from '../components/Services';
import Process from '../components/Process';
import PlannerTeaser from '../components/PlannerTeaser';
import Pricing from '../components/Pricing';
import FAQ from '../components/FAQ';
import Contact from '../components/Contact';
import Footer from '../components/Footer';

/** Homepage — section order follows the agreed user journey. */
export default function Home() {
  return (
    <>
      <Hero />
      <main id="main">
        <WhatWeDo />
        <Results />
        <DynamisStudio />
        <Services />
        <Process />
        <PlannerTeaser />
        <Pricing />
        <FAQ />
        <div className="dark-end">
          <Contact />
          <Footer />
        </div>
      </main>
    </>
  );
}
