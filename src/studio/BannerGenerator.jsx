import { Sparkles, Wand2 } from 'lucide-react';
import { DIRECTIONS, FORMATS, TREATMENTS } from './compositionEngine';
import { EXAMPLE_PROMPTS } from './studioCopy';
import ImageUpload from './ImageUpload';
import { aiAvailable } from '../services/studioService';

export const MAX_PROMPT = 280;
const INDUSTRIES = ['Lifestyle & retail', 'Food & beverage', 'Beauty & wellness', 'Real estate', 'Technology', 'Education', 'Logistics', 'Healthcare'];

/** Creative configuration: description, direction, treatment, format, palette, image, copy. */
export default function BannerGenerator({ s, set, promptRef, error, onGenerate, busy, onImageError }) {
  const left = MAX_PROMPT - s.prompt.length;
  return (
    <div className="st-l">
      <div>
        <label className="fl" htmlFor="st-prompt">Describe your campaign</label>
        <textarea id="st-prompt" ref={promptRef} maxLength={MAX_PROMPT} rows={4} value={s.prompt} placeholder="e.g. A premium launch for a sustainable lifestyle brand…" onChange={(e) => set({ prompt: e.target.value })} aria-describedby="st-count st-err" className={error ? 'bad' : ''} />
        <div className="st-row"><span id="st-err" className="st-err" role={error ? 'alert' : undefined}>{error}</span><span id="st-count" className={`st-count${left < 30 ? ' low' : ''}`}>{left} left</span></div>
        <div className="eg">{EXAMPLE_PROMPTS.map((p, i) => <button type="button" key={p} onClick={() => set({ prompt: p })} title={p}>{['Sustainable launch', 'Festive tea offer', 'Minimal skincare'][i]}</button>)}</div>
      </div>

      <div>
        <span className="fl" id="st-dir">Creative direction</span>
        <div className="seg6" role="radiogroup" aria-labelledby="st-dir">
          {Object.entries(DIRECTIONS).map(([k, d]) => (
            <button type="button" key={k} role="radio" aria-checked={s.direction === k} className={s.direction === k ? 'on' : ''} onClick={() => set({ direction: k })}>
              <i style={{ background: `linear-gradient(135deg, ${d.bg[0]}, ${d.accent})` }} />{d.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="fl" id="st-tr">Image treatment</span>
        <div className="seg3s" role="radiogroup" aria-labelledby="st-tr">
          {Object.entries(TREATMENTS).map(([k, t]) => (
            <button type="button" key={k} role="radio" aria-checked={s.treatment === k} className={s.treatment === k ? 'on' : ''} onClick={() => set({ treatment: k })} title={t.desc}>{t.label}</button>
          ))}
        </div>
      </div>

      <div>
        <span className="fl" id="st-fmt">Format &amp; platform</span>
        <div className="fmts" role="radiogroup" aria-labelledby="st-fmt">
          {Object.entries(FORMATS).map(([k, f]) => (
            <button type="button" key={k} role="radio" aria-checked={s.format === k} className={s.format === k ? 'on' : ''} onClick={() => set({ format: k })}>
              <i className={`ratio r-${k}`} /><b>{f.label}</b><small>{f.size}</small><small>{f.hint}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="st-2">
        <div>
          <label className="fl" htmlFor="st-ind">Industry</label>
          <div className="sel"><select id="st-ind" value={s.industry} onChange={(e) => set({ industry: e.target.value })}>{INDUSTRIES.map((x) => <option key={x}>{x}</option>)}</select></div>
        </div>
        <div>
          <span className="fl" id="st-pal">Colour palette</span>
          <div className="pal" role="radiogroup" aria-labelledby="st-pal">
            {[['brand', 'Direction'], ['product', 'From product'], ['mono', 'Mono']].map(([k, l]) => <button type="button" key={k} role="radio" aria-checked={s.palette === k} className={s.palette === k ? 'on' : ''} onClick={() => set({ palette: k })}>{l}</button>)}
          </div>
        </div>
      </div>

      <div>
        <span className="fl">Product image</span>
        <ImageUpload value={s.image} onChange={(image) => set({ image })} onError={onImageError} />
      </div>

      <details className="copy-d">
        <summary>Customise copy (optional)</summary>
        <div className="st-2">
          <div><label className="fl" htmlFor="st-brand">Brand name</label><input id="st-brand" maxLength={28} value={s.brand} onChange={(e) => set({ brand: e.target.value })} placeholder="Your brand" /></div>
          <div><label className="fl" htmlFor="st-cta">Button text</label><input id="st-cta" maxLength={22} value={s.cta} onChange={(e) => set({ cta: e.target.value })} placeholder="Shop now" /></div>
        </div>
        <label className="fl" htmlFor="st-head">Headline</label>
        <input id="st-head" maxLength={64} value={s.headline} onChange={(e) => set({ headline: e.target.value })} placeholder="Leave blank for a suggestion from your description" />
      </details>

      <button type="button" className="btn btn-red btn-block" onClick={onGenerate} disabled={busy}>
        {aiAvailable ? <><Sparkles size={16} /> {busy ? 'Generating…' : 'Generate with AI'}</> : <><Wand2 size={16} /> {busy ? 'Composing…' : 'Generate preview'}</>}
      </button>
    </div>
  );
}
