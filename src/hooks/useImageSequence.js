import { useEffect, useRef, useState } from 'react';

const FIRST_BATCH = 10;
const BATCH = 12;
const frameUrl = (base, i) => `${base}f_${String(i + 1).padStart(4, '0')}.webp`;

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => (img.decode ? img.decode().catch(() => {}).then(() => resolve(img)) : resolve(img));
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Loads an image sequence: the first 10 frames first (hero becomes usable),
 * then the rest in background batches.
 * If frameCount is not passed, it is read from `${framePath}manifest.json`
 * (written by `npm run frames`), so it is never hardcoded.
 *
 * status: 'idle' | 'loading' | 'ready' | 'complete' | 'unavailable' | 'disabled'
 */
export function useImageSequence({ frameCount, framePath, enabled = true }) {
  const images = useRef([]);
  const [state, setState] = useState({ status: enabled ? 'idle' : 'disabled', progress: 0, count: frameCount || 0, loaded: 0 });

  useEffect(() => {
    if (!enabled) { setState((s) => ({ ...s, status: 'disabled' })); return; }
    let cancelled = false;
    images.current = [];

    (async () => {
      setState({ status: 'loading', progress: 0, count: frameCount || 0, loaded: 0 });
      let count = frameCount;
      if (!count) {
        try {
          const res = await fetch(`${framePath}manifest.json`, { cache: 'no-cache' });
          if (!res.ok) throw new Error(String(res.status));
          count = (await res.json()).frameCount;
        } catch {
          if (!cancelled) setState((s) => ({ ...s, status: 'unavailable' }));
          return;
        }
      }
      if (!count) { if (!cancelled) setState((s) => ({ ...s, status: 'unavailable' })); return; }

      let loaded = 0;
      const put = (i, img) => { if (img) images.current[i] = img; loaded += 1; };
      const report = (status) => !cancelled && setState({ status, progress: Math.round((loaded / count) * 100), count, loaded });

      const first = Array.from({ length: Math.min(FIRST_BATCH, count) }, (_, i) => i);
      const firstImgs = await Promise.all(first.map((i) => loadImage(frameUrl(framePath, i))));
      if (cancelled) return;
      first.forEach((i, k) => put(i, firstImgs[k]));
      if (!images.current[0]) { setState((s) => ({ ...s, status: 'unavailable' })); return; }
      report(loaded >= count ? 'complete' : 'ready');

      for (let start = FIRST_BATCH; start < count; start += BATCH) {
        const idx = Array.from({ length: Math.min(BATCH, count - start) }, (_, k) => start + k);
        const imgs = await Promise.all(idx.map((i) => loadImage(frameUrl(framePath, i))));
        if (cancelled) return;
        idx.forEach((i, k) => put(i, imgs[k]));
        report(loaded >= count ? 'complete' : 'ready');
      }
    })();

    return () => { cancelled = true; };
  }, [frameCount, framePath, enabled]);

  return { images, ...state };
}
