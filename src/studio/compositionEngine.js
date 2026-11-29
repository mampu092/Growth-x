/**
 * Dynamis Studio — LOCAL composition engine (canvas).
 *
 * What it does honestly:
 *  - Separates a product from a plain or transparent background (border-colour flood fill).
 *  - Re-composes it per format, art direction and treatment (shadows, light, depth, overlap).
 *  - For photos with busy backgrounds it keeps the photo intact and fills the remaining
 *    banner area with a blurred, colour-matched extension of its own edges.
 * What it does NOT do: generative outpainting. That needs a server-side image model
 * (see services/studioService.js). The UI labels this output as a local preview.
 */

export const FORMATS = {
  landscape: { w: 1200, h: 628, label: 'Landscape', size: '1200 × 628', hint: 'Facebook · LinkedIn · Display' },
  square: { w: 1080, h: 1080, label: 'Square', size: '1080 × 1080', hint: 'Instagram & Facebook feed' },
  story: { w: 1080, h: 1920, label: 'Story', size: '1080 × 1920', hint: 'Stories · Reels · WhatsApp' },
};

export const DIRECTIONS = {
  bold:       { label: 'Bold',       bg: ['#0d3b2a', '#14573f'], accent: '#e63b2a', text: '#ffffff', sub: '#cfe3d8', head: '800', family: 'Inter', italic: false, upper: false, track: -0.03 },
  minimal:    { label: 'Minimal',    bg: ['#f5f3ee', '#ffffff'], accent: '#0f2219', text: '#0f2219', sub: '#5b6660', head: '300', family: 'Inter', italic: false, upper: false, track: -0.035 },
  playful:    { label: 'Playful',    bg: ['#ff7a59', '#ffb347'], accent: '#ffe14d', text: '#ffffff', sub: '#fff3e6', head: '800', family: 'Inter', italic: false, upper: false, track: -0.03 },
  luxury:     { label: 'Luxury',     bg: ['#0b0b0c', '#211d17'], accent: '#c9a45c', text: '#f5ead7', sub: '#bfae8e', head: '400', family: 'Instrument Serif', italic: true, upper: false, track: -0.01 },
  editorial:  { label: 'Editorial',  bg: ['#efe9dd', '#f7f3ea'], accent: '#e63b2a', text: '#141414', sub: '#555049', head: '400', family: 'Instrument Serif', italic: false, upper: false, track: -0.02 },
  futuristic: { label: 'Futuristic', bg: ['#04140e', '#0a2a1f'], accent: '#2fe04e', text: '#e8fff0', sub: '#93c9a9', head: '600', family: 'Inter', italic: false, upper: true, track: 0.02 },
};

export const TREATMENTS = {
  natural: { label: 'Natural', desc: 'Blend the product into the scene' },
  cinematic: { label: 'Cinematic', desc: 'Atmospheric light, depth and contrast' },
  emerging: { label: 'Emerging 3D', desc: 'Product breaks out of a framed panel' },
};

/* ---------------- subject preparation ---------------- */
const MAX_SIDE = 1400;

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not read this image.'));
    img.src = src;
  });
}

/** Returns { canvas, cutout, dominant:[r,g,b], plain } */
export function prepareSubject(img) {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const k = Math.min(1, MAX_SIDE / Math.max(iw, ih));
  const w = Math.max(1, Math.round(iw * k)), h = Math.max(1, Math.round(ih * k));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const id = ctx.getImageData(0, 0, w, h), d = id.data;

  // border statistics
  let n = 0, sr = 0, sg = 0, sb = 0, sa = 0;
  const border = [];
  const step = Math.max(1, Math.round(Math.min(w, h) / 200));
  for (let x = 0; x < w; x += step) border.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y += step) border.push(y * w, y * w + w - 1);
  for (const p of border) { const o = p * 4; sr += d[o]; sg += d[o + 1]; sb += d[o + 2]; sa += d[o + 3]; n++; }
  const mr = sr / n, mg = sg / n, mb = sb / n, ma = sa / n;
  let vr = 0;
  for (const p of border) { const o = p * 4; vr += (d[o] - mr) ** 2 + (d[o + 1] - mg) ** 2 + (d[o + 2] - mb) ** 2; }
  const std = Math.sqrt(vr / n / 3);

  let cutout = false;
  const alpha = new Uint8ClampedArray(w * h);
  if (ma < 40) {
    // already transparent (PNG/WebP/SVG cut-out)
    for (let i = 0; i < w * h; i++) alpha[i] = d[i * 4 + 3];
    cutout = true;
  } else if (std < 20) {
    // plain background → flood fill from the borders
    const tol = Math.max(26, Math.min(58, 28 + std * 1.6));
    const t2 = tol * tol;
    const bg = new Uint8Array(w * h);
    const q = new Int32Array(w * h);
    let qh = 0, qt = 0;
    const similar = (i) => { const o = i * 4; const dr = d[o] - mr, dg = d[o + 1] - mg, db = d[o + 2] - mb; return dr * dr + dg * dg + db * db < t2; };
    for (let x = 0; x < w; x++) { for (const i of [x, (h - 1) * w + x]) if (!bg[i] && similar(i)) { bg[i] = 1; q[qt++] = i; } }
    for (let y = 0; y < h; y++) { for (const i of [y * w, y * w + w - 1]) if (!bg[i] && similar(i)) { bg[i] = 1; q[qt++] = i; } }
    while (qh < qt) {
      const i = q[qh++], x = i % w, y = (i / w) | 0;
      if (x > 0 && !bg[i - 1] && similar(i - 1)) { bg[i - 1] = 1; q[qt++] = i - 1; }
      if (x < w - 1 && !bg[i + 1] && similar(i + 1)) { bg[i + 1] = 1; q[qt++] = i + 1; }
      if (y > 0 && !bg[i - w] && similar(i - w)) { bg[i - w] = 1; q[qt++] = i - w; }
      if (y < h - 1 && !bg[i + w] && similar(i + w)) { bg[i + w] = 1; q[qt++] = i + w; }
    }
    const fgCount = w * h - qt;
    if (fgCount > w * h * 0.03) {
      for (let i = 0; i < w * h; i++) alpha[i] = bg[i] ? 0 : 255;
      boxBlurAlpha(alpha, w, h, 1); boxBlurAlpha(alpha, w, h, 1);
      // remove background colour spill from soft edges
      for (let i = 0; i < w * h; i++) {
        const a = alpha[i] / 255;
        if (a > 0 && a < 1) { const o = i * 4; d[o] = clamp((d[o] - mr * (1 - a)) / a); d[o + 1] = clamp((d[o + 1] - mg * (1 - a)) / a); d[o + 2] = clamp((d[o + 2] - mb * (1 - a)) / a); }
      }
      cutout = true;
    }
  }

  // dominant colour of the subject
  let cr = 0, cg = 0, cb = 0, cn = 0;
  for (let i = 0; i < w * h; i += 7) {
    const a = cutout ? alpha[i] : 255;
    if (a < 200) continue;
    const o = i * 4, r = d[o], g = d[o + 1], b = d[o + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    const wgt = 1 + ((mx - mn) / 255) * 3; // favour saturated pixels
    cr += r * wgt; cg += g * wgt; cb += b * wgt; cn += wgt;
  }
  const dominant = cn ? [cr / cn, cg / cn, cb / cn].map(Math.round) : [31, 154, 62];

  if (!cutout) return { canvas: c, cutout: false, dominant, plain: false };

  // apply alpha and crop to bounds
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = alpha[y * w + x];
    d[(y * w + x) * 4 + 3] = a;
    if (a > 16) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  ctx.putImageData(id, 0, 0);
  if (x1 <= x0 || y1 <= y0) return { canvas: c, cutout: false, dominant, plain: false };
  const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.01);
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
  const out = document.createElement('canvas');
  out.width = x1 - x0 + 1; out.height = y1 - y0 + 1;
  out.getContext('2d').drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  return { canvas: out, cutout: true, dominant, plain: ma >= 40 };
}

function clamp(v) { return v < 0 ? 0 : v > 255 ? 255 : v; }
function boxBlurAlpha(a, w, h, r) {
  const t = new Uint8ClampedArray(a.length);
  for (let y = 0; y < h; y++) {
    let s = 0;
    for (let x = -r; x <= r; x++) s += a[y * w + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++) {
      t[y * w + x] = s / (2 * r + 1);
      s += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let y = -r; y <= r; y++) s += t[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y++) {
      a[y * w + x] = s / (2 * r + 1);
      s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x];
    }
  }
}

/* ---------------- colour helpers ---------------- */
const hex = (h) => { const v = h.replace('#', ''); return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)]; };
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const lum = (c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
const sat = (c) => { const mx = Math.max(...c), mn = Math.min(...c); return mx ? (mx - mn) / mx : 0; };

export function paletteFor(directionKey, paletteMode, dominant) {
  const D = DIRECTIONS[directionKey];
  let bg = D.bg.map(hex), accent = hex(D.accent), text = hex(D.text), sub = hex(D.sub);
  if (paletteMode === 'product' && dominant && sat(dominant) > 0.18) {
    const dark = lum(bg[0]) < 0.45;
    bg = dark ? [mix(dominant, [6, 8, 7], 0.78), mix(dominant, [10, 12, 11], 0.6)] : [mix(dominant, [250, 248, 244], 0.86), mix(dominant, [255, 255, 255], 0.93)];
    accent = dark ? mix(dominant, [255, 255, 255], 0.25) : mix(dominant, [0, 0, 0], 0.15);
  } else if (paletteMode === 'mono') {
    const dark = lum(bg[0]) < 0.45;
    bg = dark ? [[14, 14, 14], [30, 30, 30]] : [[244, 244, 242], [255, 255, 255]];
    accent = dark ? [255, 255, 255] : [17, 17, 17];
  }
  return { bg, accent, text, sub, dark: lum(bg[0]) < 0.45 };
}

/* ---------------- text ---------------- */
function fontStr(D, size) { return `${D.italic ? 'italic ' : ''}${D.head} ${size}px "${D.family}", Georgia, sans-serif`; }
function wrap(ctx, text, maxW) {
  const words = text.split(/\s+/).filter(Boolean), lines = [];
  let line = '';
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}
function fitHeadline(ctx, D, text, maxW, maxH, maxLines, start) {
  let size = start;
  for (; size > 18; size -= 2) {
    ctx.font = fontStr(D, size);
    ctx.letterSpacing = `${D.track * size}px`;
    const lines = wrap(ctx, D.upper ? text.toUpperCase() : text, maxW);
    const lh = size * (D.family === 'Inter' ? 1.04 : 0.98);
    if (lines.length <= maxLines && lines.length * lh <= maxH && lines.every((l) => ctx.measureText(l).width <= maxW)) return { size, lines, lh };
  }
  ctx.font = fontStr(D, size);
  return { size, lines: wrap(ctx, D.upper ? text.toUpperCase() : text, maxW).slice(0, maxLines), lh: size * 1.04 };
}

/* ---------------- layout ---------------- */
function layout(format, variant, W, H) {
  const flip = variant % 2 === 1;
  if (format === 'landscape') {
    const text = { x: flip ? W * 0.5 : W * 0.065, y: H * 0.14, w: W * 0.43, h: H * 0.72 };
    const zone = { cx: flip ? W * 0.27 : W * 0.735, cy: H * 0.53, w: W * 0.4, h: H * 0.8 };
    return { text, zone, vertical: false };
  }
  if (format === 'square') {
    return flip
      ? { text: { x: W * 0.08, y: H * 0.66, w: W * 0.84, h: H * 0.26 }, zone: { cx: W * 0.5, cy: H * 0.34, w: W * 0.66, h: H * 0.48 }, vertical: true, textBottom: true }
      : { text: { x: W * 0.08, y: H * 0.075, w: W * 0.84, h: H * 0.3 }, zone: { cx: W * 0.5, cy: H * 0.67, w: W * 0.66, h: H * 0.5 }, vertical: true };
  }
  return flip
    ? { text: { x: W * 0.08, y: H * 0.62, w: W * 0.84, h: H * 0.22 }, zone: { cx: W * 0.5, cy: H * 0.36, w: W * 0.8, h: H * 0.44 }, vertical: true, textBottom: true, story: true }
    : { text: { x: W * 0.08, y: H * 0.075, w: W * 0.84, h: H * 0.24 }, zone: { cx: W * 0.5, cy: H * 0.56, w: W * 0.8, h: H * 0.42 }, vertical: true, story: true };
}

/* ---------------- painting ---------------- */
function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

function paintBackground(ctx, W, H, dirKey, P, L, u) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, rgb(P.bg[0])); g.addColorStop(1, rgb(P.bg[1]));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const { zone } = L;
  if (dirKey === 'bold') {
    ctx.save(); ctx.fillStyle = rgb(P.accent, 0.95);
    ctx.beginPath();
    const x = zone.cx - zone.w * 0.35;
    ctx.moveTo(x, 0); ctx.lineTo(x + zone.w * 0.9, 0); ctx.lineTo(x + zone.w * 0.55, H); ctx.lineTo(x - zone.w * 0.35, H); ctx.closePath(); ctx.fill();
    ctx.restore();
  } else if (dirKey === 'playful') {
    const blobs = [[0.15, 0.2, 0.22], [0.88, 0.15, 0.16], [0.8, 0.85, 0.26], [0.1, 0.9, 0.12]];
    blobs.forEach(([x, y, r], i) => { ctx.fillStyle = i % 2 ? rgb(P.accent, 0.55) : rgb([255, 255, 255], 0.18); ctx.beginPath(); ctx.arc(W * x, H * y, Math.min(W, H) * r, 0, 7); ctx.fill(); });
    for (let i = 0; i < 26; i++) { ctx.fillStyle = rgb(i % 3 ? [255, 255, 255] : P.accent, 0.6); ctx.beginPath(); ctx.arc((Math.sin(i * 12.9) * 0.5 + 0.5) * W, (Math.cos(i * 7.3) * 0.5 + 0.5) * H, u * (3 + (i % 4) * 2), 0, 7); ctx.fill(); }
  } else if (dirKey === 'luxury') {
    const s = ctx.createRadialGradient(zone.cx, zone.cy - zone.h * 0.2, 0, zone.cx, zone.cy, Math.max(zone.w, zone.h));
    s.addColorStop(0, rgb(P.accent, 0.35)); s.addColorStop(0.5, rgb(P.accent, 0.08)); s.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = s; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = rgb(P.accent, 0.5); ctx.lineWidth = u * 1.5; ctx.strokeRect(u * 22, u * 22, W - u * 44, H - u * 44);
  } else if (dirKey === 'editorial') {
    ctx.strokeStyle = rgb(P.text, 0.12); ctx.lineWidth = Math.max(1, u);
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo((W * i) / 6, 0); ctx.lineTo((W * i) / 6, H); ctx.stroke(); }
    ctx.fillStyle = rgb(P.accent); ctx.fillRect(L.text.x, L.text.y - u * 28, u * 70, u * 6);
  } else if (dirKey === 'futuristic') {
    ctx.save(); ctx.strokeStyle = rgb(P.accent, 0.22); ctx.lineWidth = Math.max(1, u * 1.2);
    const hz = H * 0.62, vx = zone.cx;
    for (let i = -14; i <= 14; i++) { ctx.beginPath(); ctx.moveTo(vx, hz); ctx.lineTo(vx + i * W * 0.12, H); ctx.stroke(); }
    for (let i = 0; i < 9; i++) { const y = hz + (H - hz) * Math.pow(i / 9, 1.8); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    const gl = ctx.createRadialGradient(vx, hz, 0, vx, hz, W * 0.5); gl.addColorStop(0, rgb(P.accent, 0.25)); gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H); ctx.restore();
  } else if (dirKey === 'minimal') {
    ctx.fillStyle = rgb(P.text, 0.04); ctx.beginPath(); ctx.arc(zone.cx, zone.cy, Math.min(zone.w, zone.h) * 0.55, 0, 7); ctx.fill();
  }
}

function blurredCover(ctx, src, W, H, amount) {
  // cross-browser blur: downscale then upscale (ctx.filter is not available everywhere)
  const s = Math.max(8, Math.round(Math.min(W, H) / amount));
  const t = document.createElement('canvas');
  const r = src.width / src.height;
  t.width = s; t.height = Math.max(1, Math.round(s / r));
  const tc = t.getContext('2d'); tc.imageSmoothingQuality = 'high';
  tc.drawImage(src, 0, 0, t.width, t.height);
  const br = W / H; let dw, dh;
  if (r > br) { dh = H; dw = H * r; } else { dw = W; dh = W / r; }
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(t, (W - dw) / 2, (H - dh) / 2, dw, dh);
}

function fitRect(sw, sh, maxW, maxH, cx, cy) {
  const k = Math.min(maxW / sw, maxH / sh);
  const w = sw * k, h = sh * k;
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}
function keepInside(r, W, H, m) {
  const k = Math.min(1, (W - 2 * m) / r.w, (H - 2 * m) / r.h);
  if (k < 1) { const cx = r.x + r.w / 2, cy = r.y + r.h / 2; r.w *= k; r.h *= k; r.x = cx - r.w / 2; r.y = cy - r.h / 2; }
  r.x = Math.min(Math.max(r.x, m), W - m - r.w); r.y = Math.min(Math.max(r.y, m), H - m - r.h);
  return r;
}

function paintSubject(ctx, W, H, sub, P, L, treatment, dirKey, u) {
  const { zone } = L;
  const S = sub.canvas;
  const margin = u * 18;
  if (!sub.cutout) {
    // Photo with a busy background: keep it intact, extend its edges locally.
    ctx.save(); ctx.globalAlpha = 0.9; blurredCover(ctx, S, W, H, 18); ctx.restore();
    const veil = ctx.createLinearGradient(0, 0, W, 0);
    const c0 = P.bg[0];
    const leftText = L.text.x < W / 2;
    veil.addColorStop(leftText ? 0 : 1, rgb(c0, 0.92)); veil.addColorStop(0.55, rgb(c0, 0.55)); veil.addColorStop(leftText ? 1 : 0, rgb(c0, 0.15));
    ctx.fillStyle = L.vertical ? rgb(c0, 0.55) : veil; ctx.fillRect(0, 0, W, H);
    const r = keepInside(fitRect(S.width, S.height, zone.w * 1.02, zone.h, zone.cx, zone.cy), W, H, margin);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = u * 40; ctx.shadowOffsetY = u * 18;
    rrect(ctx, r.x, r.y, r.w, r.h, u * 18); ctx.fillStyle = '#000'; ctx.fill();
    ctx.restore();
    ctx.save(); rrect(ctx, r.x, r.y, r.w, r.h, u * 18); ctx.clip(); ctx.drawImage(S, r.x, r.y, r.w, r.h); ctx.restore();
    if (treatment === 'cinematic') cinematicLight(ctx, W, H, r, P, u);
    return r;
  }

  const scale = treatment === 'emerging' ? 1.08 : 1;
  let r = keepInside(fitRect(S.width, S.height, zone.w * scale, zone.h * scale, zone.cx, zone.cy), W, H, margin);

  if (treatment === 'emerging') {
    // framed panel: subject's base sits inside, the top breaks out of the frame
    const pw = Math.min(W - margin * 2, Math.max(r.w * 1.35, zone.w * 0.95));
    const ph = r.h * 0.62;
    const px = r.x + r.w / 2 - pw / 2, py = r.y + r.h - ph + r.h * 0.04;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = u * 50; ctx.shadowOffsetY = u * 24;
    rrect(ctx, px, py, pw, ph, u * 26);
    const pg = ctx.createLinearGradient(0, py, 0, py + ph);
    pg.addColorStop(0, rgb(mix(P.accent, P.dark ? [0, 0, 0] : [255, 255, 255], 0.35)));
    pg.addColorStop(1, rgb(mix(P.accent, [0, 0, 0], 0.35)));
    ctx.fillStyle = pg; ctx.fill(); ctx.restore();
    ctx.save(); rrect(ctx, px, py, pw, ph, u * 26); ctx.clip();
    const ig = ctx.createLinearGradient(0, py, 0, py + ph * 0.4); ig.addColorStop(0, 'rgba(0,0,0,.35)'); ig.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ig; ctx.fillRect(px, py, pw, ph);
    // cast shadow of the product on the back wall of the panel
    ctx.globalAlpha = 0.35;
    ctx.drawImage(silhouette(S, 'rgba(0,0,0,1)'), r.x + r.w * 0.08, r.y + r.h * 0.06, r.w, r.h);
    ctx.restore();
    // product
    dropShadow(ctx, S, r, u, 0.45);
    ctx.drawImage(S, r.x, r.y, r.w, r.h);
    // front lip of the frame overlaps the product base → depth
    ctx.save();
    const lipH = Math.max(u * 10, ph * 0.08);
    rrect(ctx, px, py + ph - lipH, pw, lipH, Math.min(u * 26, lipH / 2)); ctx.clip();
    ctx.fillStyle = rgb(mix(P.accent, [0, 0, 0], 0.45)); ctx.fillRect(px, py + ph - lipH, pw, lipH);
    ctx.restore();
    ctx.save(); ctx.strokeStyle = rgb([255, 255, 255], 0.35); ctx.lineWidth = u * 2; rrect(ctx, px, py, pw, ph, u * 26); ctx.stroke(); ctx.restore();
    return r;
  }

  // natural / cinematic
  const halo = ctx.createRadialGradient(r.x + r.w / 2, r.y + r.h * 0.55, 0, r.x + r.w / 2, r.y + r.h * 0.55, Math.max(r.w, r.h) * 0.8);
  halo.addColorStop(0, rgb(P.dark ? mix(P.accent, [255, 255, 255], 0.3) : [255, 255, 255], P.dark ? 0.22 : 0.7)); halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H);
  if (treatment === 'cinematic') cinematicLight(ctx, W, H, r, P, u);
  // contact shadow
  const sy = r.y + r.h - u * 4;
  const cs = ctx.createRadialGradient(r.x + r.w / 2, sy, 0, r.x + r.w / 2, sy, r.w * 0.6);
  cs.addColorStop(0, `rgba(0,0,0,${P.dark ? 0.55 : 0.32})`); cs.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.translate(r.x + r.w / 2, sy); ctx.scale(1, 0.16); ctx.translate(-(r.x + r.w / 2), -sy); ctx.fillStyle = cs; ctx.beginPath(); ctx.arc(r.x + r.w / 2, sy, r.w * 0.6, 0, 7); ctx.fill(); ctx.restore();
  if (dirKey === 'luxury' || dirKey === 'futuristic') reflection(ctx, S, r, H);
  if (treatment === 'cinematic') {
    ctx.save(); ctx.globalAlpha = 0.55; ctx.drawImage(silhouette(S, rgb(mix(P.accent, [255, 255, 255], 0.5), 1), u * 6), r.x - u * 3, r.y - u * 3, r.w + u * 6, r.h + u * 6); ctx.restore();
  }
  dropShadow(ctx, S, r, u, P.dark ? 0.35 : 0.18);
  ctx.drawImage(S, r.x, r.y, r.w, r.h);
  return r;
}

function dropShadow(ctx, S, r, u, a) {
  ctx.save(); ctx.globalAlpha = a;
  ctx.drawImage(silhouette(S, 'rgba(0,0,0,1)', 10), r.x + u * 10, r.y + u * 16, r.w, r.h);
  ctx.restore();
}
const silCache = new WeakMap();
function silhouette(S, color, blurPx = 0) {
  const key = `${color}|${blurPx}`;
  let m = silCache.get(S); if (!m) { m = new Map(); silCache.set(S, m); }
  if (m.has(key)) return m.get(key);
  const k = 0.25;
  const t = document.createElement('canvas'); t.width = Math.max(1, Math.round(S.width * k)); t.height = Math.max(1, Math.round(S.height * k));
  const c = t.getContext('2d'); c.drawImage(S, 0, 0, t.width, t.height); c.globalCompositeOperation = 'source-in'; c.fillStyle = color; c.fillRect(0, 0, t.width, t.height);
  let out = t;
  if (blurPx) { // soften via a second downscale
    const t2 = document.createElement('canvas'); t2.width = Math.max(1, Math.round(t.width / 3)); t2.height = Math.max(1, Math.round(t.height / 3));
    t2.getContext('2d').drawImage(t, 0, 0, t2.width, t2.height); out = t2;
  }
  m.set(key, out);
  return out;
}
function reflection(ctx, S, r, H) {
  const h = Math.min(r.h * 0.35, H - (r.y + r.h));
  if (h < 4) return;
  const t = document.createElement('canvas'); t.width = Math.round(r.w); t.height = Math.round(h);
  const c = t.getContext('2d'); c.translate(0, t.height); c.scale(1, -1);
  c.drawImage(S, 0, S.height - S.height * (h / r.h), S.width, S.height * (h / r.h), 0, 0, t.width, t.height);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in';
  const g = c.createLinearGradient(0, 0, 0, t.height); g.addColorStop(0, 'rgba(0,0,0,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, t.width, t.height);
  ctx.drawImage(t, r.x, r.y + r.h, r.w, h);
}
function cinematicLight(ctx, W, H, r, P, u) {
  const cx = r.x + r.w * 0.5;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const beam = ctx.createLinearGradient(cx, 0, cx, r.y + r.h);
  beam.addColorStop(0, rgb(mix(P.accent, [255, 255, 255], 0.6), 0.32)); beam.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(cx - r.w * 0.12, 0); ctx.lineTo(cx + r.w * 0.12, 0); ctx.lineTo(cx + r.w * 0.85, r.y + r.h); ctx.lineTo(cx - r.w * 0.85, r.y + r.h); ctx.closePath(); ctx.fill();
  ctx.restore();
  const haze = ctx.createLinearGradient(0, H * 0.55, 0, H);
  haze.addColorStop(0, 'rgba(255,255,255,0)'); haze.addColorStop(1, rgb(mix(P.bg[0], [255, 255, 255], 0.2), 0.25));
  ctx.fillStyle = haze; ctx.fillRect(0, 0, W, H);
}
function vignette(ctx, W, H, a) {
  const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

function paintText(ctx, W, H, D, P, L, copy, subjRect, u, format) {
  const t = { ...L.text };
  // keep text clear of the product
  if (subjRect && L.vertical) {
    if (!L.textBottom) t.h = Math.min(t.h, subjRect.y - t.y - u * 24);
    else { const top = subjRect.y + subjRect.h + u * 24; if (top > t.y) { t.h -= top - t.y; t.y = top; } }
  }
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  // brand tag
  ctx.font = `700 ${Math.round(u * 15)}px Inter, sans-serif`; ctx.letterSpacing = `${u * 2.4}px`;
  ctx.fillStyle = rgb(P.accent);
  const tagY = t.y + u * 14;
  ctx.fillText((copy.brand || 'YOUR BRAND').toUpperCase(), t.x, tagY);
  // headline
  const maxLines = format === 'landscape' ? 3 : 3;
  const startSize = Math.round((format === 'landscape' ? 74 : format === 'square' ? 96 : 112) * u);
  const reserved = u * (format === 'story' ? 210 : 170);
  const hl = fitHeadline(ctx, D, copy.headline, t.w, Math.max(u * 60, t.h - reserved), maxLines, startSize);
  ctx.font = fontStr(D, hl.size); ctx.letterSpacing = `${D.track * hl.size}px`;
  ctx.fillStyle = rgb(P.text);
  let y = tagY + u * 26 + hl.size * 0.92;
  hl.lines.forEach((ln, i) => {
    if (D.family === 'Inter' && i === hl.lines.length - 1 && hl.lines.length > 1 && D.head !== '300') ctx.fillStyle = rgb(P.text);
    ctx.fillText(ln, t.x, y); y += hl.lh;
  });
  // sub line
  ctx.font = `400 ${Math.round(u * (format === 'landscape' ? 21 : 26))}px Inter, sans-serif`; ctx.letterSpacing = '0px';
  ctx.fillStyle = rgb(P.sub);
  const subLines = wrap(ctx, copy.sub, Math.min(t.w, u * 560)).slice(0, 2);
  y += u * 8;
  subLines.forEach((ln) => { ctx.fillText(ln, t.x, y); y += u * (format === 'landscape' ? 28 : 34); });
  // CTA
  const ctaSize = Math.round(u * (format === 'landscape' ? 18 : 24));
  ctx.font = `700 ${ctaSize}px Inter, sans-serif`;
  const label = `${copy.cta}  →`;
  const cw = ctx.measureText(label).width + u * 48, ch = ctaSize * 2.6;
  const cy = Math.min(y + u * 20, H - ch - u * 28);
  ctx.fillStyle = rgb(P.accent); rrect(ctx, t.x, cy, cw, ch, ch / 2); ctx.fill();
  ctx.fillStyle = lum(P.accent) > 0.6 ? '#111' : '#fff';
  ctx.fillText(label, t.x + u * 24, cy + ch / 2 + ctaSize * 0.36);
  ctx.restore();
}

/**
 * Render a banner.
 * @param {HTMLCanvasElement} canvas
 * @param {object} o { format, direction, treatment, palette, copy:{brand,headline,sub,cta}, subject, variant }
 */
export function renderBanner(canvas, o) {
  const F = FORMATS[o.format] || FORMATS.landscape;
  const W = F.w, H = F.h;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const u = Math.min(W, H) / 1080 * (o.format === 'landscape' ? 1.55 : 1);
  const D = DIRECTIONS[o.direction] || DIRECTIONS.bold;
  const P = paletteFor(o.direction, o.palette, o.subject?.dominant);
  const L = layout(o.format, o.variant || 0, W, H);
  paintBackground(ctx, W, H, o.direction, P, L, u);
  let rect = null;
  if (o.subject) rect = paintSubject(ctx, W, H, o.subject, P, L, o.treatment, o.direction, u);
  else {
    // no product: typographic composition with an abstract mark
    const z = L.zone, r = Math.min(z.w, z.h) * 0.36;
    ctx.save(); ctx.strokeStyle = rgb(P.accent, 0.9); ctx.lineWidth = u * 14; ctx.beginPath(); ctx.arc(z.cx, z.cy, r, Math.PI * 0.15, Math.PI * 1.85); ctx.stroke();
    ctx.fillStyle = rgb(P.accent); ctx.beginPath(); ctx.arc(z.cx + r * Math.cos(Math.PI * 0.15), z.cy + r * Math.sin(Math.PI * 0.15), u * 18, 0, 7); ctx.fill(); ctx.restore();
    rect = { x: z.cx - r, y: z.cy - r, w: r * 2, h: r * 2 };
  }
  if (o.treatment === 'cinematic') vignette(ctx, W, H, 0.45);
  paintText(ctx, W, H, D, P, L, o.copy, rect, u, o.format);
  return { W, H };
}
