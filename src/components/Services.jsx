import { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Reveal from './ui/Reveal';
import { useReveal } from '../hooks/useReveal';
import { useUI } from '../context/UIContext';
import { track } from '../services/analytics';
import * as V from './ServiceVisuals';

// Existing GrowthX service positioning (preserved). `channel` links to the planner.
const SERVICES = [
  { id: 'branding', label: 'Branding', title: 'A brand people recognise at 60 km/h.', text: 'Identity, messaging and a design system your team can use across every placement.', C: V.Branding },
  { id: 'seo', label: 'SEO', title: 'Be the answer on page one.', text: 'Technical SEO, local search and content that compounds.', C: V.Seo, channel: 'seo' },
  { id: 'inapp', label: 'In-app banners', title: 'Made to be seen.', text: 'In-app placements with creative sized for every screen.', C: V.InApp, channel: 'inapp' },
  { id: 'scratch', label: 'Scratch-card offers', sub: true, title: 'Rewards they want to reveal.', text: 'Gamified offers that lift redemption and tell you exactly who engaged.', C: V.Scratch, channel: 'inapp' },
  { id: 'push', label: 'Push · SMS · email', sub: true, title: 'The right nudge, right on time.', text: 'Push, SMS and email journeys triggered by what people actually do.', C: V.Push, channel: 'push' },
  { id: 'truck', label: 'Truck banners', sub: true, title: 'A billboard that drives your routes.', text: 'Wrap your own fleet or ours, with QR codes so every view can become a lead.', C: V.Truck, channel: 'truck' },
  { id: 'airport', label: 'Airport ads', sub: true, title: 'Meet buyers at the gate.', text: 'Digital and static airport media for brands that sell to travellers and decision-makers.', C: V.Airport, channel: 'airport' },
  { id: 'b2b', label: 'B2B campaigns', sub: true, title: 'Pipeline, not just impressions.', text: 'Account-based campaigns across professional networks, search and email.', C: V.B2B, channel: 'linkedin' },
  { id: 'perf', label: 'Performance', sub: true, title: 'Every rupee, accountable.', text: 'Paid search and social managed to cost per lead, with dashboards you can read in a minute.', C: V.Perf, channel: 'google' },
  { id: 'digital', label: 'Digital marketing', sub: true, title: 'Always on, everywhere they scroll.', text: 'Content, community and paid social run as one calendar, tuned to the festival season.', C: V.Digital, channel: 'meta' },
];

export default function Services() {
  const { openCalculator, openModal } = useUI();
  const [cur, setCur] = useState('inapp');
  const hover = useRef(0);
  const lastScroll = useRef(0);
  const secRef = useReveal();
  const show = (id) => {
    try { window.getSelection()?.removeAllRanges(); } catch { /* ignore */ }
    setCur(id);
    track('service_view', { service: id });
  };
  const onEnter = (id) => {
    if (!window.matchMedia('(hover: hover)').matches || performance.now() - lastScroll.current < 250) return;
    clearTimeout(hover.current);
    hover.current = setTimeout(() => show(id), 110);
  };
  const s = SERVICES.find((x) => x.id === cur);
  return (
    <section ref={secRef} className="sec services stage-sec" id="services" onWheel={() => { lastScroll.current = performance.now(); }}>
      <div className="wrap svc">
        <div>
          <Reveal as="h2">Services</Reveal>
          <Reveal as="ul" d={1} className="svc-list">
            {SERVICES.map((x) => (
              <li key={x.id} className={x.sub ? 'sub' : ''}>
                <button className={cur === x.id ? 'on' : ''} aria-pressed={cur === x.id} onClick={() => { clearTimeout(hover.current); show(x.id); }} onMouseEnter={() => onEnter(x.id)} onMouseLeave={() => clearTimeout(hover.current)}>{x.label}</button>
              </li>
            ))}
          </Reveal>
          <Reveal as="p" d={2} className="svc-note">GrowthX covers every place your buyers look:<br />in their apps, on the road and at the airport.<br />Pick a goal. We deliver it.</Reveal>
        </div>
        <Reveal d={2} className="panel-wrap" aria-live="polite">
          {SERVICES.map((x) => (
            <div key={x.id} className={`panel${x.id === cur ? ' on' : ''}`} aria-hidden={x.id !== cur}>
              <h3>{x.title}</h3>
              <x.C active={x.id === cur} />
              <div className="pcap">
                <p>{x.text}</p>
                {x.channel
                  ? <button className="btn btn-red btn-sm" tabIndex={x.id === cur ? 0 : -1} onClick={() => openCalculator({ from: `service_${x.id}`, seed: { channel: x.channel }, step: 1 })}>Plan this channel <ArrowUpRight size={14} className="ar" /></button>
                  : <button className="btn btn-red btn-sm" tabIndex={x.id === cur ? 0 : -1} onClick={() => openModal('quote', { estimate: `Service interest: ${x.label}` })}>Get a quote <ArrowUpRight size={14} className="ar" /></button>}
              </div>
            </div>
          ))}
        </Reveal>
      </div>
      <span className="sr-only">{s.label} selected</span>
    </section>
  );
}
