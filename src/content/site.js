/**
 * Site content in one place — edit copy here without touching components.
 * Figures in case studies and testimonials are ILLUSTRATIVE placeholders and
 * are labelled as such on the page until replaced with verified data.
 */
export const CONTACT = {
  email: 'hello@growthx.studio',
  phone: '+91 00000 00000',
  phoneHref: 'tel:+910000000000',
  whatsapp: 'https://wa.me/910000000000?text=Hi%20GrowthX%2C%20I%27d%20like%20to%20discuss%20a%20campaign.',
  socials: { instagram: 'https://instagram.com/', facebook: 'https://facebook.com/', linkedin: 'https://linkedin.com/' },
};

export const NAV = [
  { id: 'studio', label: 'Studio' },
  { id: 'services', label: 'Services' },
  { id: 'process', label: 'Our process' },
  { id: 'work', label: 'Work' },
  { id: 'pricing', label: 'Pricing' },
];

export const SECTION_NAMES = { about: 'What we do', work: 'Work', studio: 'Studio', services: 'Services', process: 'Our process', planner: 'Planner', pricing: 'Pricing', faq: 'FAQ', contact: 'Contact' };

export const HERO = {
  // Badge and rating are YOUR claims — keep them only if they are true and verifiable.
  badge: { text: 'Top Featured On Behance', mark: 'Bē' },
  // Fill in to show the rating row (hidden on the live site while empty).
  rating: { score: '', count: '', source: '' },
  titleA: 'Get seen.',
  titleB: 'Grow on purpose.',
  lead: 'A full-service marketing partner for technology, real estate, logistics and professional-services brands. Ads in apps, on trucks, at airports and in search, all tracked to the sale.',
  slides: [
    { label: 'BRAND CAMPAIGN', title: 'Make some noise.', text: 'Quiet is not a growth strategy.' },
    { label: 'OUT-OF-HOME', title: 'Be the ad they remember.', text: 'Placements that travel with your buyers.' },
    { label: 'PERFORMANCE', title: 'Track it to the sale.', text: 'Every rupee, measured end to end.' },
  ],
};

export const PILLARS = [
  { icon: 'Compass', n: '01', title: 'Strategy', text: 'Identify market opportunities, the right audience and a budget that fits the goal.' },
  { icon: 'Rocket', n: '02', title: 'Execution', text: 'Turn the plan into campaigns across apps, search, social, roads and airports.' },
  { icon: 'LineChart', n: '03', title: 'Intelligence', text: 'Estimate, measure and report results transparently, so every decision is backed by data.' },
];
export const INDUSTRY_TAGS = ['SMEs & startups', 'Local retail', 'Real estate', 'Education', 'Healthcare', 'Technology & SaaS', 'Logistics', 'Professional services'];

export const CASES = [
  { id: 're', industry: 'Real estate', metric: '2.6x', metricLabel: 'site visits', summary: 'Site visits for a residential project launch across in-app and airport ads.', challenge: 'A new residential project needed qualified site visits within its launch quarter.', approach: ['In-app banners targeted to home-buyer segments', 'Airport lightboxes for arriving professionals', 'QR codes on every creative linked to a visit-booking page'], before: 100, after: 260, unit: 'site visits / month (indexed)' },
  { id: 'lo', industry: 'Logistics', metric: '+140%', metricLabel: 'B2B enquiries', summary: 'B2B enquiries from truck banners on the client’s own routes and LinkedIn ads.', challenge: 'A logistics firm relied on referrals and wanted a steady inbound enquiry flow.', approach: ['Fleet wraps with route-specific QR codes', 'LinkedIn ads to operations managers', 'A single enquiry form with source tagging'], before: 100, after: 240, unit: 'enquiries / month (indexed)' },
  { id: 'te', industry: 'Technology', metric: '−45%', metricLabel: 'cost per demo', summary: 'Cost per demo after an ABM and Google Ads rebuild.', challenge: 'A SaaS company’s cost per demo had doubled in a year.', approach: ['Account list rebuilt around fit and intent', 'Search campaigns restructured by use-case', 'Landing pages tested weekly'], before: 100, after: 55, unit: 'cost per demo (indexed)' },
  { id: 'ps', industry: 'Professional services', metric: '200+', metricLabel: 'qualified leads / month', summary: 'Qualified leads per month for a consultancy.', challenge: 'A consultancy wanted predictable qualified leads instead of seasonal spikes.', approach: ['Always-on search and LinkedIn programme', 'Lead scoring agreed with the sales team', 'Monthly creative refresh'], before: 60, after: 200, unit: 'qualified leads / month' },
];

export const TESTIMONIALS = [
  { quote: 'Our sales team finally has a steady flow of leads.', name: 'Rohan', role: 'Business Head', company: 'Sample client' },
  { quote: 'We could see exactly where every rupee went, and what came back.', name: 'Ananya', role: 'Marketing Lead', company: 'Sample client' },
  { quote: 'The truck campaign paid for itself in enquiries within weeks.', name: 'Vikram', role: 'Founder', company: 'Sample client' },
];

export const PROCESS = [
  { icon: 'Search', title: 'Discover', time: 'Week 1', text: 'We learn your buyers, margins and sales cycle, then agree one goal we can measure.', deliverables: ['Audience & market audit', 'Goal and KPI sign-off'], you: 'Share sales data, margins and past campaigns.', card: { title: 'Project goal', chips: ['Grow qualified leads', 'Lower cost per lead'] } },
  { icon: 'Compass', title: 'Strategy', time: 'Week 1–2', text: 'Channel mix and budget split, modelled transparently before a rupee is spent.', deliverables: ['Media plan & budget', 'Estimate with assumptions'], you: 'Approve the plan and budget.', card: { title: 'Plan ready', checks: ['Channel mix', 'Budget split', 'Funnel estimate'] } },
  { icon: 'PenTool', title: 'Creative', time: 'Week 2–3', text: 'Ads, video and print files sized for every placement, in your brand.', deliverables: ['Creative in every format', 'Copy & offers'], you: 'Review two rounds of creative.', card: { title: 'Creative set', checks: ['In-app & social', 'Truck & airport', 'Search ads'] } },
  { icon: 'Rocket', title: 'Launch', time: 'Week 3–4', text: 'Campaigns go live with QR, pixel and call tracking on from day one.', deliverables: ['Tracking set-up', 'Compliance handled'], you: 'Give ad-account and site access.', card: { title: 'Live', checks: ['Pixels firing', 'QR codes mapped', 'Call tracking on'] } },
  { icon: 'SlidersHorizontal', title: 'Optimise', time: 'Ongoing', text: 'Budget moves weekly to whatever is working; weak creative is replaced.', deliverables: ['A/B tests', 'Budget shifts'], you: 'Feed back lead quality weekly.', card: { title: 'This week', checks: ['Paused 2 weak ads', 'Shifted 15% to search', 'New offer test'] } },
  { icon: 'BarChart3', title: 'Report', time: 'Weekly / monthly', text: 'A live dashboard and a monthly growth review, reported to the sale.', deliverables: ['Live dashboard', 'Monthly review'], you: 'Join a 30-minute monthly review.', card: { title: 'Monthly review', checks: ['Cost per lead', 'ROAS', 'Next month plan'] } },
];
export const KPIS = [
  { k: 'Weekly', v: 'Dashboard update & budget check' },
  { k: 'Monthly', v: '30-minute growth review' },
  { k: 'KPIs', v: 'Cost per lead · ROAS · CPA · reach' },
];

export const PLANS = [
  { name: 'Launch', price: 45000, desc: 'For brands testing their first paid channels.', features: ['2 channels (e.g. in-app + search)', '4 creatives per month', 'QR & pixel tracking', 'Monthly report'], budget: 150000 },
  { name: 'Grow', price: 95000, hot: true, desc: 'For brands ready to scale what works.', features: ['Up to 5 channels incl. truck or airport', '12 creatives + 1 video per month', 'Live dashboard & weekly check-ins', 'A/B testing on every campaign'], budget: 400000 },
  { name: 'Scale', price: 0, desc: 'Full-service partner across every placement.', features: ['All channels, incl. B2B & ABM', 'Dedicated strategist & studio pod', 'Brand & SEO programme', 'Quarterly growth planning'] },
];
export const PLAN_COMPARE = [
  ['Channels', '2', 'Up to 5', 'All'],
  ['Creatives / month', '4', '12 + 1 video', 'Custom'],
  ['Reporting', 'Monthly', 'Live + weekly', 'Live + strategist'],
  ['Truck & airport media', '—', '✓', '✓'],
  ['B2B / ABM', '—', '—', '✓'],
  ['Brand & SEO programme', '—', '—', '✓'],
];

export const FAQS = [
  ['What’s the minimum budget to work with GrowthX?', 'Our Launch plan starts at ₹45,000 per month in management fees, plus media at cost. Many clients start with ₹1–2 lakh total per month across two channels. Use the campaign planner to see what your budget buys.'],
  ['Is the management fee separate from ad spend?', 'Yes. Media is billed at cost with no hidden mark-up; the GrowthX fee covers strategy, buying, creative coordination and reporting. All fees are shown before 18% GST.'],
  ['How do you track offline ads like trucks and airports?', 'Every offline creative carries a unique QR code, short link or call-tracking number, so scans, visits and calls are attributed to the placement that drove them.'],
  ['How fast can a campaign go live?', 'Digital campaigns typically launch in 7–10 working days after sign-off. Truck and airport media depend on inventory, usually 2–4 weeks.'],
  ['Are the planner’s results guaranteed?', 'No. The planner gives scenario estimates from the assumptions you see and can edit. Real results depend on creative, offer, market and season — we replace assumptions with your measured data once campaigns run.'],
  ['Is there a lock-in?', 'Monthly plans need 30 days’ notice. Quarterly plans are billed up front at a 10% discount.'],
];

export const LEGAL = {
  privacy: { title: 'Privacy Policy', body: [
    ['What we collect', 'Details you give us through our forms (name, work email, company, phone, budget and project notes), planner inputs you choose to send, images you upload to the studio (processed in your browser unless an AI service is connected), and — only if you accept analytics cookies — anonymous usage data.'],
    ['How we use it', 'To reply to your enquiry, set up calls you book, prepare quotations and send our newsletter if you subscribe. Every email has an unsubscribe link.'],
    ['Sharing', 'We never sell your data. We share it only with service providers who help us run GrowthX (email, scheduling, hosting), under contract.'],
    ['Your rights', 'Under India’s Digital Personal Data Protection Act, 2023, you can ask to access, correct or delete your data. Email hello@growthx.studio.'],
    ['Retention', 'Enquiries are kept for up to 24 months unless you become a client or ask us to delete them sooner.'],
  ]},
  terms: { title: 'Terms of Service', body: [
    ['Using this site', 'Content on this site is for general information. Planner and studio outputs are estimates and previews based on illustrative assumptions and are not a guarantee of results.'],
    ['Engagements', 'Client work is governed by a separate signed proposal or master services agreement, which takes precedence over these terms.'],
    ['Fees', 'Published fees exclude GST and media spend. Monthly plans need 30 days’ written notice to cancel.'],
    ['Intellectual property', 'Creative produced for paying clients is transferred on payment. Images you upload to the studio remain yours.'],
    ['Liability', 'To the extent permitted by law, GrowthX is not liable for indirect losses arising from use of this site.'],
  ]},
  cookies: { title: 'Cookie Policy', body: [
    ['Essential', 'Remember your cookie choice, theme and planner draft, and keep forms working. These can’t be switched off.'],
    ['Analytics (optional)', 'Help us understand which pages are useful. Only set if you choose “Accept all”.'],
  ]},
};
