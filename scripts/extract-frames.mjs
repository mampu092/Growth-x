#!/usr/bin/env node
/**
 * Video → image-sequence pipeline for <ScrollSequenceHero />.
 *   npm run frames
 * Uses ONLY the video you provide at public/bg.mp4 — nothing is downloaded,
 * searched for or generated. If the file is missing, the script stops.
 * 1. Checks ffmpeg/ffprobe.
 * 2. Extracts desktop frames (1600px, up to 24 fps, capped at ~150 frames) and
 *    mobile frames (800px, up to 12 fps) as WebP.
 * 3. Keeps every desktop frame under ~150 KB (lowers quality if needed).
 * 4. Copies frame 1 to public/poster.webp and writes manifest.json in each
 *    folder, so frameCount is read automatically (never hardcoded).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, copyFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname || new URL('.', import.meta.url).pathname, '..');
const PUB = join(ROOT, 'public');
const VIDEO = join(PUB, 'bg.mp4');
const DESK = join(PUB, 'frames');
const MOB = join(PUB, 'frames-mobile');
const MAX_FRAMES = 150;
const MAX_KB = 150;

const log = (...a) => console.log('[frames]', ...a);
const fail = (msg) => { console.error(`\n[frames] ✖ ${msg}\n`); process.exit(1); };

function has(cmd) { return spawnSync(cmd, ['-version'], { stdio: 'ignore' }).status === 0; }
function run(cmd, args) {
  const r = spawnSync(cmd, args, { stdio: ['ignore', 'ignore', 'pipe'], encoding: 'utf8' });
  if (r.status !== 0) fail(`${cmd} failed:\n${(r.stderr || '').split('\n').slice(-8).join('\n')}`);
}
function probe(file, entries) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', entries, '-of', 'csv=p=0', file], { encoding: 'utf8' });
  return (r.stdout || '').trim();
}
const frames = (dir) => readdirSync(dir).filter((f) => /^f_\d{4}\.webp$/.test(f)).sort();
function extract(dir, fps, width, quality, maxSeconds) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  run('ffmpeg', ['-y', '-loglevel', 'error', '-i', VIDEO, '-t', String(maxSeconds), '-vf', `fps=${fps},scale=${width}:-2`, '-c:v', 'libwebp', '-quality', String(quality), join(dir, 'f_%04d.webp')]);
  return frames(dir);
}

if (!existsSync(VIDEO)) {
  fail(`No video found.\nAdd your landscape clip (ideally 8–15 s, 1080p or higher) at:\n    ${VIDEO}\nfill in public/ASSET_LICENSE.md, then run "npm run frames" again.`);
}
if (!has('ffmpeg') || !has('ffprobe')) {
  fail('ffmpeg is not installed.\n  macOS:   brew install ffmpeg\n  Windows: winget install Gyan.FFmpeg   (or choco install ffmpeg)\n  Linux:   sudo apt install ffmpeg\nThen run "npm run frames" again.');
}

const duration = parseFloat(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', VIDEO], { encoding: 'utf8' }).stdout) || 10;
const [vw, vh] = probe(VIDEO, 'stream=width,height').split(',').map(Number);
let fps = Math.min(24, Math.max(6, Math.floor(MAX_FRAMES / duration)));
const maxSeconds = Math.min(duration, MAX_FRAMES / fps);
log(`Video ${vw}×${vh}, ${duration.toFixed(1)} s → desktop ${fps} fps${maxSeconds < duration ? `, trimmed to ${maxSeconds.toFixed(1)} s` : ''}`);

let quality = 70, desk;
for (;;) {
  desk = extract(DESK, fps, 1600, quality, maxSeconds);
  const biggest = Math.max(...desk.map((f) => statSync(join(DESK, f)).size)) / 1024;
  log(`desktop: ${desk.length} frames, largest ${biggest.toFixed(0)} KB at quality ${quality}`);
  if (biggest <= MAX_KB || quality <= 40) break;
  quality -= 10;
}
const mfps = Math.min(12, fps);
const mob = extract(MOB, mfps, 800, 65, maxSeconds);
log(`mobile: ${mob.length} frames at ${mfps} fps`);

copyFileSync(join(DESK, desk[0]), join(PUB, 'poster.webp'));
const h = (w) => Math.round((w * vh) / vw / 2) * 2;
const now = new Date().toISOString();
writeFileSync(join(DESK, 'manifest.json'), JSON.stringify({ frameCount: desk.length, fps, width: 1600, height: h(1600), pattern: 'f_%04d.webp', generatedAt: now }, null, 2));
writeFileSync(join(MOB, 'manifest.json'), JSON.stringify({ frameCount: mob.length, fps: mfps, width: 800, height: h(800), pattern: 'f_%04d.webp', generatedAt: now }, null, 2));
const total = (dir) => (readdirSync(dir).reduce((a, f) => a + statSync(join(dir, f)).size, 0) / 1048576).toFixed(1);
log(`✔ Done. public/frames ${total(DESK)} MB, public/frames-mobile ${total(MOB)} MB, poster.webp written.`);
