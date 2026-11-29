import { useState } from 'react';
import { Download, RotateCcw, Shuffle, Upload, Info, PencilLine } from 'lucide-react';
import { FORMATS } from './compositionEngine';

/** Live preview with format switch, before/after compare and output actions. */
export default function BannerPreview({ canvasRef, s, set, mode, aiImage, busy, onRegenerate, onReset, onDownload, onUploadAnother, onEditPrompt, originalSrc, notice }) {
  const [compare, setCompare] = useState(false);
  const [pos, setPos] = useState(50);
  const F = FORMATS[s.format];
  return (
    <div className="st-r">
      <div className="pv-hd">
        <span className={`mode ${mode}`}>{mode === 'ai' ? 'AI-generated' : 'Local preview · composed in your browser'}</span>
        <div className="pv-fmt" role="radiogroup" aria-label="Preview format">
          {Object.entries(FORMATS).map(([k, f]) => <button type="button" key={k} role="radio" aria-checked={s.format === k} className={s.format === k ? 'on' : ''} onClick={() => set({ format: k })}>{f.label}</button>)}
        </div>
      </div>
      <div className="pv-stage">
        <div className={`pv-frame f-${s.format}${busy ? ' busy' : ''}`} style={{ aspectRatio: `${F.w} / ${F.h}`, '--pos': `${pos}%` }}>
          <canvas ref={canvasRef} aria-label="Banner preview" role="img" style={{ visibility: aiImage ? 'hidden' : 'visible' }} />
          {aiImage && <img className="pv-ai" src={aiImage} alt="AI-generated banner" />}
          {compare && originalSrc && (
            <>
              <div className="pv-before"><img src={originalSrc} alt="Original upload" /><span>Original</span></div>
              <span className="pv-after-l">Banner</span>
              <input className="pv-range" type="range" min="0" max="100" value={pos} onChange={(e) => setPos(+e.target.value)} aria-label="Compare original and banner" />
            </>
          )}
          <div className="pv-skel" aria-hidden="true" />
        </div>
      </div>
      {notice && <p className="pv-note"><Info size={14} /> {notice}</p>}
      <div className="pv-acts">
        <button type="button" className="btn btn-line btn-sm" onClick={onRegenerate}><Shuffle size={15} /> Regenerate</button>
        <button type="button" className="btn btn-line btn-sm" onClick={onReset}><RotateCcw size={15} /> Reset</button>
        {originalSrc && <button type="button" className={`btn btn-line btn-sm${compare ? ' on' : ''}`} aria-pressed={compare} onClick={() => setCompare(!compare)}>Before / after</button>}
        <button type="button" className="btn btn-line btn-sm" onClick={onUploadAnother}><Upload size={15} /> Upload another</button>
        <button type="button" className="btn btn-line btn-sm" onClick={onEditPrompt}><PencilLine size={15} /> Edit description</button>
        <button type="button" className="btn btn-dark btn-sm" onClick={onDownload}><Download size={15} /> Download PNG</button>
      </div>
    </div>
  );
}
