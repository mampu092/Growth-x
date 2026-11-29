# GrowthX — website, Dynamis Studio and Campaign Planner

React 18 + Vite 5 + Lucide + GSAP. Single-page site with a scroll-controlled hero, a browser-side banner studio, and a five-step campaign planner. Runs with no backend; Supabase, a form endpoint and a studio AI endpoint are optional.

## Quick start

```bash
npm install          # react, react-dom, lucide-react, gsap, vite
npm run dev          # http://localhost:5173
npm run build        # production build → dist/
npm run preview      # serve dist/ locally
npm test             # calculator engine tests (node --test)
```

GSAP is already in `package.json`; on a fresh project you would add it with `npm i gsap`.

## Scroll-sequence hero

The hero uses an image sequence drawn to a canvas and scrubbed by ScrollTrigger. **It needs your video.**

1. Put your landscape clip at `public/bg.mp4`. The project never downloads or generates footage.
2. Fill in `public/ASSET_LICENSE.md`: source URL, licence, author and date.
3. Run `npm run frames`. This requires ffmpeg (`brew install ffmpeg` / `apt install ffmpeg`).

The script (`scripts/extract-frames.mjs`) writes:

| Output | Settings |
|---|---|
| `public/frames/f_0001.webp …` | up to 24 fps, 1600 px wide, webp q70. Capped at about 150 frames: the fps drops for long clips. Quality steps down until every frame is ≤150 KB |
| `public/frames-mobile/…` | up to 12 fps, 800 px, q65 |
| `public/poster.webp` | frame 1 |
| `manifest.json` in each folder | frame count, fps, size. The hero reads this, so you never hard-code a count |

If `bg.mp4` is missing, the script stops and tells you to add it. Until frames exist, the hero shows a layered still scene (`CinematicScene`) with gentle parallax, and the page is not pinned.

### Using the component

```jsx
import ScrollSequenceHero from './components/hero/ScrollSequenceHero';

<ScrollSequenceHero
  framePath="/frames/"            // desktop frames
  mobileFramePath="/frames-mobile/" // used below 768px
  scrollLength={2500}             // px of scroll while pinned
  frameCount={undefined}          // optional: read from manifest.json
  fallback={<CinematicScene />}   // shown when no frames exist
>
  {/* your overlay: badge, H1, text, CTAs */}
</ScrollSequenceHero>
```

The hook is `useImageSequence({ frameCount, framePath, enabled })`. It loads the first 10 frames, then the rest in batches of 12, and returns `{ images, status, progress, count }`.

How the hero behaves:
- The canvas is DPR-aware (capped at 2×), handles resizes and draws object-fit cover.
- rAF redraws only when the frame changes; if a frame hasn't loaded yet, the nearest loaded frame is drawn.
- The bottom pill shows load % while loading, then scroll %.
- With `prefers-reduced-motion`, only `poster.webp` is shown and nothing is pinned or scrubbed.
- All GSAP and listeners are cleaned up on unmount through `gsap.context().revert()`.

**Values you can tweak**

| Value | Where | Default |
|---|---|---|
| frame count | auto from `manifest.json` (or the `frameCount` prop) | — |
| scroll length | `scrollLength` prop | `2500` |
| scrub smoothing | `scrub` prop (seconds of catch-up) | `0.5` |
| ease | `ease` prop | `'none'` (linear: frame tracks scroll exactly) |
| focal point for cover crop | `focus` prop `[x, y]` | `[0.6, 0.5]` |
| fps / width / quality / frame cap | top of `scripts/extract-frames.mjs` | 24 / 1600 / 70 / 150 |

## Environment variables

Copy `.env.example` to `.env.local`. Everything is optional, and the site works with all of them blank.

| Var | Purpose |
|---|---|
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Phase 2 storage for leads and estimates (anon key only, never the service key) |
| `VITE_FORM_ENDPOINT` | Any JSON POST endpoint (Formspree, a serverless function) used when Supabase isn't set |
| `VITE_STUDIO_API_URL` | Your own server endpoint for AI banner generation (see below) |
| `VITE_GA_MEASUREMENT_ID` | GA4. It loads only after the visitor accepts analytics cookies |

Without any of these, form submissions are saved to `localStorage` and the UI says so in dev.

### Supabase (phase 2)

1. Create a project and run `supabase/schema.sql` (a draft that mirrors the requirements PDF tables).
2. Turn on RLS with insert-only policies for `anon` on the lead and estimate tables.
3. Set the two env vars, then run `npm i @supabase/supabase-js`. `src/lib/supabase.js` imports it lazily, so nothing breaks before this step.

## Dynamis Studio

The studio composes banners **in the browser** on a canvas. It offers:
- 6 directions, 3 formats and 3 treatments.
- Cutout from a plain background and palette from the product.

It is labelled "Local preview · composed in your browser" and is never described as AI.

True outpainting needs a model, so it goes through your server:

```
POST  VITE_STUDIO_API_URL   (multipart/form-data)
  brief  = JSON {prompt, direction, format, treatment, copy}
  image  = file (optional)
→ 200  { "imageUrl": "https://…" }  or  { "imageBase64": "…" }
```

Keep the provider API key on that server. When the endpoint is set, the badge switches to "AI generated", and on failure or after 45 s it falls back to the local preview. The three sample products in `public/samples/` are simple SVGs drawn for this project; replace or delete them freely.

## Campaign Planner

The planner has five steps: Brief → Budget → Performance → ROI → Summary. The engine lives in `src/services/calculator/` and is tested in `tests/calculator.test.js`.

- **Budget:** the budget entered is the total. The GrowthX fee and production costs come out of it, so nothing is double-counted. GST can be included or added on top, and is counted as a cost only if you mark it as not recoverable.
- **Performance:** impressions = spend ÷ CPM × 1000 and clicks = impressions × CTR (or spend ÷ CPC). Offline channels give *opportunities to see*. Interactions are counted only if you enter a rate.
- **ROI:**
  - ROAS = net revenue ÷ media spend.
  - ROI = (gross profit − total cost) ÷ total cost.
  - Break-even orders = cost ÷ (AOV × margin × (1 − refunds)).
  - For lead campaigns, orders need your own lead-to-customer rate; without it the planner shows "not enough data" rather than guessing.
- Every default rate is labelled **Illustrative default · unvalidated**. Change them in `src/services/calculator/assumptions.js` once you have real benchmarks, and switch the source label to `internal_benchmark` or `vendor_quote`.
- Estimates can be printed to PDF, copied as text, saved locally, or shared as a link (`#plan=…`, encoded in the URL, no server).

## Content to replace before launch

All of this lives in `src/content/site.js`.

- **Hero badge "Top Featured On Behance"**: keep it only if it's true and link to the proof.
- **Rating row:** hidden until you fill in `HERO.rating` (score, count, source).
- **Case studies and testimonials:** marked *Illustrative* / *Sample client*. Swap in real ones.
- **Plan prices, contact number and email.**

## Structure

```
src/
  components/      Navbar, Hero, sections, hero/ (ScrollSequenceHero, CinematicScene, Particles), ui/
  calculator/      Calculator drawer + one component per step, fields, Donut
  studio/          DynamisStudio, BannerGenerator, BannerPreview, ImageUpload, compositionEngine
  services/        leadService, studioService, analytics, storage, format, calculator/ engine
  hooks/           useImageSequence, useReveal, useReducedMotion, useCountUp
  context/         UIContext (drawer, modals, theme, toast, menu)
  content/         site.js — all copy in one place
  lib/             supabase.js (optional, lazy)
  models/          record factories matching the schema
  styles/          global, navbar, hero, sections, services, studio, calculator, contact, modals, responsive
scripts/extract-frames.mjs
supabase/schema.sql
tests/calculator.test.js
```

## Deploy

- **Vercel:** import the repo. The build command is `npm run build` and the output is `dist`. `vercel.json` sets security headers.
- **Netlify:** `netlify.toml` and `public/_headers` are included.
- Generate the frames locally and commit `public/frames*`, or run `npm run frames` in CI if ffmpeg is available there.

## Notes

- The checklist's Intro → Main page split was not adopted; the site stays one page, with the hero acting as the intro.
- Out of scope, as briefed: geo/population analysis, sales attribution and any server code.
