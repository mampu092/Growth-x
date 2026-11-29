import { useCallback, useEffect, useRef, useState } from 'react';
import Reveal from '../components/ui/Reveal';
import BannerGenerator from './BannerGenerator';
import BannerPreview from './BannerPreview';
import { fileToImage, SAMPLES } from './ImageUpload';
import { renderBanner, prepareSubject, loadImage, FORMATS } from './compositionEngine';
import { suggestCopy } from './studioCopy';
import { generateBanner, aiAvailable } from '../services/studioService';
import { submitLead, EMAIL_RE } from '../services/leadService';
import { track } from '../services/analytics';
import { useUI } from '../context/UIContext';

const DEFAULTS = {
  prompt: 'Create a premium launch campaign for a sustainable lifestyle brand. Use natural colours, elegant typography and a modern editorial composition.',
  direction: 'luxury', treatment: 'emerging', format: 'landscape', palette: 'brand', industry: 'Lifestyle & retail',
  image: { kind: 'sample', src: SAMPLES[0].src, name: SAMPLES[0].label },
  brand: '', headline: '', cta: '', variant: 0,
};
const LOCAL_NOTE = aiAvailable
  ? 'Live preview is composed in your browser. “Generate with AI” sends your brief to the connected image model for background expansion.'
  : 'This preview arranges your product in the browser (cut-out, lighting, depth, layout). It does not invent new scenery: AI background expansion turns on when GrowthX connects an image-generation service.';

export default function DynamisStudio() {
  const { toast, openModal } = useUI();
  const [s, setS] = useState(DEFAULTS);
  const [subject, setSubject] = useState(null);
  const [fontsReady, setFontsReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('local');
  const [aiImage, setAiImage] = useState('');
  const [downloaded, setDownloaded] = useState(false);
  const [lead, setLead] = useState({ email: '', msg: '' });
  const canvasRef = useRef(null);
  const promptRef = useRef(null);
  const fileRef = useRef(null);
  const set = useCallback((patch) => { setS((x) => ({ ...x, ...patch })); setAiImage(''); setMode('local'); if (patch.prompt !== undefined) setError(''); }, []);

  useEffect(() => {
    Promise.all(['800 60px Inter', '300 60px Inter', '600 60px Inter', 'italic 400 60px "Instrument Serif"', '400 60px "Instrument Serif"'].map((f) => document.fonts?.load(f)))
      .catch(() => {}).finally(() => setFontsReady(true));
  }, []);

  // prepare (cut out) the subject whenever the image changes
  useEffect(() => {
    let alive = true;
    if (!s.image) { setSubject(null); return undefined; }
    loadImage(s.image.src).then((img) => { if (alive) setSubject(prepareSubject(img)); })
      .catch(() => { if (alive) { setSubject(null); toast('We couldn’t read that image. Try another JPG, PNG or WebP.'); } });
    return () => { alive = false; };
  }, [s.image, toast]);

  // real-time local render (debounced)
  useEffect(() => {
    if (!fontsReady || !canvasRef.current) return undefined;
    const t = setTimeout(() => {
      const copy = suggestCopy(s.prompt, s.direction, s.variant, s.brand);
      if (s.headline.trim()) copy.headline = s.headline.trim();
      if (s.cta.trim()) copy.cta = s.cta.trim();
      try { renderBanner(canvasRef.current, { format: s.format, direction: s.direction, treatment: s.treatment, palette: s.palette, copy, subject: s.image ? subject : null, variant: s.variant }); }
      catch (e) { console.error(e); }
    }, 120);
    return () => clearTimeout(t);
  }, [s, subject, fontsReady]);

  const generate = async () => {
    if (s.prompt.trim().length < 10) { setError('Describe your campaign in at least 10 characters.'); promptRef.current?.focus(); return; }
    setBusy(true);
    track('studio_generate', { direction: s.direction, format: s.format, treatment: s.treatment, ai: aiAvailable });
    const F = FORMATS[s.format];
    const blob = s.image?.file || null;
    const res = await generateBanner({ ...s, image: undefined, width: F.w, height: F.h }, blob);
    if (res.mode === 'ai') { setAiImage(res.imageUrl); setMode('ai'); }
    else {
      if (aiAvailable) toast(res.reason === 'timeout' ? 'AI generation timed out — showing the local preview.' : 'AI generation is unavailable right now — showing the local preview.');
      await new Promise((r) => setTimeout(r, 450));
    }
    setBusy(false);
  };

  const download = async () => {
    const name = `growthx-banner-${s.format}.png`;
    try {
      let href;
      if (aiImage) { const b = await (await fetch(aiImage)).blob(); href = URL.createObjectURL(b); }
      else href = await new Promise((resolve, reject) => canvasRef.current.toBlob((b) => (b ? resolve(URL.createObjectURL(b)) : reject(new Error('empty'))), 'image/png'));
      const a = document.createElement('a'); a.href = href; a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(href), 2000);
      setDownloaded(true);
      track('studio_download', { format: s.format, mode });
    } catch { toast('Download failed. Please try again.'); }
  };

  const sendLead = async (e) => {
    e.preventDefault();
    if (!EMAIL_RE.test(lead.email.trim())) { setLead((l) => ({ ...l, msg: 'Enter a valid email address.' })); return; }
    const r = await submitLead('studio', { email: lead.email.trim(), brief: { prompt: s.prompt, direction: s.direction, format: s.format, treatment: s.treatment } });
    setLead({ email: '', msg: r.ok ? 'Thanks — our studio team will be in touch.' : r.error });
  };

  return (
    <section className="sec studio-sec" id="studio">
      <div className="wrap">
        <Reveal as="h2" className="h2">Dynamis Studio — <em>turn ideas into visual campaigns.</em></Reveal>
        <Reveal as="p" d={1} className="subt">Bring your campaign ideas to life. Upload your product, define your creative direction and watch your brand take shape.</Reveal>
        <Reveal d={2} className="studio">
          <div className="studio-grid">
            <BannerGenerator s={s} set={set} promptRef={promptRef} error={error} onGenerate={generate} busy={busy} onImageError={(m) => toast(m)} />
            <div className="st-rw">
              <BannerPreview
                canvasRef={canvasRef} s={s} set={set} mode={mode} aiImage={aiImage} busy={busy || (s.image && !subject)}
                originalSrc={s.image?.src} notice={LOCAL_NOTE}
                onRegenerate={() => { set({ variant: s.variant + 1 }); track('studio_regenerate'); }}
                onReset={() => { setS(DEFAULTS); setAiImage(''); setMode('local'); setError(''); }}
                onDownload={download}
                onUploadAnother={() => fileRef.current?.click()}
                onEditPrompt={() => { promptRef.current?.focus(); promptRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}
              />
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { const v = fileToImage(e.target.files[0], toast); if (v) set({ image: v }); e.target.value = ''; }} />
              {downloaded && (
                <form className="st-lead" onSubmit={sendLead} noValidate>
                  <span>Want our studio team to produce the full campaign set?</span>
                  <div><input type="email" placeholder="Your work email" value={lead.email} onChange={(e) => setLead({ email: e.target.value, msg: '' })} aria-label="Your work email" /><button className="btn btn-red btn-sm" type="submit">Send</button></div>
                  {lead.msg && <small aria-live="polite">{lead.msg}</small>}
                </form>
              )}
              <div className="st-foot"><span>Need it produced for real, in every size?</span><button className="btn btn-dark btn-sm" onClick={() => openModal('signup', { plan: 'Not sure yet', estimate: `Studio brief: ${s.prompt}` })}>Get this made ↗</button></div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
