import { useRef, useState } from 'react';
import { ImagePlus, RefreshCw, Trash2 } from 'lucide-react';

export const SAMPLES = [
  { id: 'perfume', label: 'Perfume', src: '/samples/perfume.svg' },
  { id: 'tea', label: 'Tea pack', src: '/samples/tea.svg' },
  { id: 'serum', label: 'Serum', src: '/samples/serum.svg' },
];
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_MB = 10;

/** Validates a File and returns an image value, or calls onError. */
export function fileToImage(file, onError) {
  if (!file) return null;
  if (!TYPES.includes(file.type)) { onError('Please upload a JPG, PNG or WebP image.'); return null; }
  if (file.size > MAX_MB * 1024 * 1024) { onError(`That image is over ${MAX_MB} MB. Please choose a smaller one.`); return null; }
  return { kind: 'upload', src: URL.createObjectURL(file), name: file.name, file };
}

/** Upload with preview, replace, remove, drag & drop, or pick a sample product. */
export default function ImageUpload({ value, onChange, onError }) {
  const input = useRef(null);
  const [drag, setDrag] = useState(false);
  const accept = (file) => { const v = fileToImage(file, onError); if (v) onChange(v); };
  return (
    <div className="upl">
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { accept(e.target.files[0]); e.target.value = ''; }} />
      {value ? (
        <div className="upl-prev">
          <img src={value.src} alt="" />
          <div className="upl-meta"><b>{value.kind === 'sample' ? `Sample: ${value.name}` : value.name}</b><span>{value.kind === 'sample' ? 'Illustrative sample product' : 'Processed in your browser'}</span></div>
          <button type="button" className="upl-ic" onClick={() => input.current.click()} aria-label="Replace image" title="Replace"><RefreshCw size={16} /></button>
          <button type="button" className="upl-ic" onClick={() => onChange(null)} aria-label="Remove image" title="Remove"><Trash2 size={16} /></button>
        </div>
      ) : (
        <button type="button" className={`upl-drop${drag ? ' drag' : ''}`} onClick={() => input.current.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); accept(e.dataTransfer.files[0]); }}>
          <ImagePlus size={20} /><span><b>Upload a product image</b><small>JPG, PNG or WebP · up to {MAX_MB} MB · plain backgrounds cut out best</small></span>
        </button>
      )}
      <div className="upl-samples">
        <span>or try a sample:</span>
        {SAMPLES.map((s) => (
          <button type="button" key={s.id} className={value?.src === s.src ? 'on' : ''} onClick={() => onChange({ kind: 'sample', src: s.src, name: s.label })} aria-label={`Use sample product: ${s.label}`}>
            <img src={s.src} alt="" />
          </button>
        ))}
      </div>
    </div>
  );
}
