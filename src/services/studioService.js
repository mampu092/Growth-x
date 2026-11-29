/**
 * Dynamis Studio generation service.
 *
 * - If VITE_STUDIO_API_URL is set, the studio sends the brief and the uploaded
 *   image to YOUR server endpoint, which calls a real image-generation /
 *   outpainting model and returns { imageUrl } (or { imageBase64 }).
 *   The model API key must live on that server (e.g. a Supabase Edge Function),
 *   never in this frontend.
 * - Otherwise the studio renders a LOCAL PREVIEW in the browser with canvas
 *   composition. That preview is labelled as such and is never called "AI".
 */
const API_URL = import.meta.env.VITE_STUDIO_API_URL || '';
export const aiAvailable = Boolean(API_URL);

/**
 * @param {object} brief  { prompt, headline, cta, direction, format, treatment, industry, palette, width, height }
 * @param {Blob|null} image  uploaded product image (already validated/downscaled)
 * @returns {Promise<{mode:'ai', imageUrl:string} | {mode:'local', reason:string}>}
 */
export async function generateBanner(brief, image) {
  if (!API_URL) return { mode: 'local', reason: 'not-configured' };
  const form = new FormData();
  form.append('brief', JSON.stringify(brief));
  if (image) form.append('image', image, 'product.png');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 45000);
  try {
    const res = await fetch(API_URL, { method: 'POST', body: form, signal: ctrl.signal });
    if (!res.ok) throw new Error(`Studio API returned ${res.status}`);
    const json = await res.json();
    const imageUrl = json.imageUrl || (json.imageBase64 ? `data:image/png;base64,${json.imageBase64}` : '');
    if (!imageUrl) throw new Error('Studio API returned no image');
    return { mode: 'ai', imageUrl };
  } catch (err) {
    console.warn('[GrowthX] AI generation failed, using local preview', err);
    return { mode: 'local', reason: err.name === 'AbortError' ? 'timeout' : 'error' };
  } finally {
    clearTimeout(timer);
  }
}
