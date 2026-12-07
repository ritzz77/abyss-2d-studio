// engine/footage2d.js — real footage inside the engine. tools/footage.py prepare turns each clip into JPEG frames at the
// output size (build/footage/<shot id>/00001.jpg …) and writes footage.frames into shots.json. The player preloads the frames a
// frame needs, so footage cuts, fades, captions, HUD and the colour grade all work exactly like animated shots.
// shots.json: "footage": { "file": "footage/s004.mp4", "in": 3.2, "frames": 130, "zoom": 0.05, "label": "APEX PREDATOR",
//                          "credit": "NASA", "speed": 1, "flip": false }
import { E, V, S, clamp, prog, ease, alpha, text, rr, measure, FONTS, registerShot, getShot } from './core.js';

const cache = new Map(); const MAX = 240;
const pad = (n) => String(n).padStart(5, '0');
export function frameUrl(shot, lt) {
  const fp = shot.footage || {}; const n = Math.max(1, fp.frames || 1);
  const i = clamp(Math.floor(lt * E.fps * (fp.speed ?? 1)), 0, n - 1) + 1;
  return `${E.proj}/build/footage/${shot.id}/${pad(i)}.jpg`;
}
function load(url) {
  if (cache.has(url)) { const v = cache.get(url); cache.delete(url); cache.set(url, v); return v.p; }
  const img = new Image(); const p = new Promise((res) => { img.onload = () => res(img); img.onerror = () => res(null); }); img.src = url;
  const v = { img, p, ok: false }; p.then((r) => { v.ok = !!r; }); cache.set(url, v);
  while (cache.size > MAX) cache.delete(cache.keys().next().value);
  return p;
}
// called by the player before drawing: makes sure every footage frame this video frame needs is decoded
export async function preload(shots) { await Promise.all(shots.filter(([s]) => s?.footage).map(([s, lt]) => load(frameUrl(s, lt)))); }
export function frameImage(shot, lt) { const v = cache.get(frameUrl(shot, lt)); return v && v.ok ? v.img : null; }

// draw the clip full-frame with an optional slow push-in (zoom = extra scale reached at the end of the shot)
export function drawFootage(g, t, info, o = {}) {
  const shot = info.shot, fp = { ...(shot.footage || {}), ...o }, img = frameImage(shot, t);
  if (!img) { g.fillStyle = '#0b1418'; g.fillRect(0, 0, E.W, E.H); text(g, 'FOOTAGE NOT PREPARED', E.W / 2, E.H / 2 - 24, { size: 44, color: '#ff6f61', font: FONTS.ui, weight: 900 }); text(g, `run: python tools/footage.py prepare --project <project>   (${shot.id})`, E.W / 2, E.H / 2 + 30, { size: 26, color: '#ffffff', font: FONTS.ui }); return; }
  const z = 1 + (fp.zoom ?? 0.05) * ease.inOut(clamp(t / Math.max(0.1, info.dur))), fx = fp.focus || [0.5, 0.5];
  const sc = Math.max(E.W / img.width, E.H / img.height) * z, w = img.width * sc, h = img.height * sc;
  g.save(); if (fp.flip) { g.translate(E.W, 0); g.scale(-1, 1); }
  g.drawImage(img, (E.W - w) * fx[0], (E.H - h) * fx[1], w, h); g.restore();
}
// small caption pill like "APEX PREDATOR" (top-left) and a tiny source credit (bottom-right)
export function footageLabel(g, t, str, o = {}) {
  if (!str) return; const a = ease.out(prog(t, o.start ?? 0.15, (o.start ?? 0.15) + 0.35)); if (a <= 0) return;
  const size = o.size ?? V(22, 28), x = o.x ?? V(56, 50), y = o.y ?? V(52, 110);
  g.save(); g.globalAlpha *= a; text(g, str, x, y, { size, font: FONTS.ui, weight: 900, color: '#ffffff', align: 'left', spacing: 2, shadow: 'rgba(0,0,0,.6)' }); g.restore();
}
export function footageCredit(g, str) {
  if (!str) return; const size = V(15, 20), w = measure(g, str, size, FONTS.ui, 800) + 18;
  g.save(); rr(g, E.W - w - V(24, 30), E.H - V(46, 260), w, size + 12, 4); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill();
  text(g, str, E.W - w / 2 - V(24, 30), E.H - V(46, 260) + (size + 12) / 2, { size, font: FONTS.ui, weight: 800, color: 'rgba(255,255,255,.85)' }); g.restore();
}
// the default shot used for any shots.json entry with "footage" and no hand-written scene
export const footageShot = () => ({
  draw(g, t, info) { drawFootage(g, t, info); },
  hud(g, t, info) { const fp = info.shot.footage || {}; footageLabel(g, t, fp.label); if (fp.showCredit) footageCredit(g, typeof fp.credit === 'string' ? fp.credit : fp.credit?.short); },
});
export function registerFootageShots() { for (const s of E.shots) if (s.footage && !getShot(s.id)) registerShot(s.id, footageShot()); }
