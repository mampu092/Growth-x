/**
 * Template-based suggested copy (NOT AI). Picks a headline from keyword
 * matches in the campaign description; the user can always override it.
 */
const BANK = [
  [/sustain|eco|green|organic|natural|earth/i, ['Good for you. Better for the planet.', 'Naturally better.', 'Made to last, made to matter.']],
  [/luxur|premium|elegant|perfume|fragrance|gold|jewel/i, ['Quietly extraordinary.', 'Crafted to be remembered.', 'The art of more.']],
  [/launch|new|introduc|debut/i, ['Say hello to something new.', 'Meet your new favourite.', 'It’s finally here.']],
  [/festiv|diwali|bihu|durga|puja|eid|christmas|sale|offer|discount/i, ['Festive deals are here.', 'Celebrate more, spend less.', 'The season’s best offers.']],
  [/tech|app|saas|software|ai\b|digital/i, ['Work smarter. Grow faster.', 'Built for what’s next.', 'Less busywork. More growth.']],
  [/real estate|home|apartment|villa|property/i, ['Home, with a view.', 'Your next address starts here.', 'Space to grow.']],
  [/tea|coffee|food|cafe|restaurant|snack|drink/i, ['Brewed for the bold.', 'Fresh from the source.', 'Taste the difference.']],
  [/skin|beauty|serum|cosmetic|glow/i, ['Your glow, upgraded.', 'Science you can feel.', 'Skin, but better.']],
  [/fitness|gym|health|wellness/i, ['Your strongest season yet.', 'Feel the difference.', 'Health, made simple.']],
];
const DEFAULT = ['Less ordinary. More you.', 'Good things start here.', 'Made to be noticed.'];
const SUBS = {
  bold: 'Big ideas, built to stand out.', minimal: 'Simple, considered, essential.', playful: 'A little joy in every scroll.',
  luxury: 'Limited edition. Exceptional detail.', editorial: 'A new chapter in everyday design.', futuristic: 'Engineered for tomorrow.',
};
const CTAS = { sales: 'Shop now', leads: 'Get in touch', default: 'Discover more' };

export const EXAMPLE_PROMPTS = [
  'Create a premium launch campaign for a sustainable lifestyle brand. Natural colours, elegant typography, modern editorial composition.',
  'Festive Bihu offer for an Assam tea brand: warm, celebratory and bold, with a clear 20% off message.',
  'Minimal, clinical launch for a vitamin C serum aimed at young professionals.',
];

export function suggestCopy(prompt = '', direction = 'bold', variant = 0, brand = '') {
  const quoted = prompt.match(/[“"]([^”"]{4,60})[”"]/);
  const hit = BANK.find(([re]) => re.test(prompt));
  const list = hit ? hit[1] : DEFAULT;
  const headline = quoted ? quoted[1] : list[variant % list.length];
  const cta = /buy|shop|order|sale|offer|discount/i.test(prompt) ? CTAS.sales : /lead|enquir|demo|book|contact/i.test(prompt) ? CTAS.leads : CTAS.default;
  const named = prompt.match(/\bfor ([A-Z][\w&'-]+(?: [A-Z][\w&'-]+)?)/);
  return { brand: brand || (named ? named[1] : 'Your brand'), headline, sub: SUBS[direction] || SUBS.bold, cta };
}
