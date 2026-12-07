// engine/hud2d.js — the documentary HUD that rides on top of Abyss shots: a running depth/distance counter, a location globe,
// leader-line info callouts, question/verdict tags (SHARK? · TEETH ✗), a danger gauge, chapter cards and the x-ray grid.
// All functions take the shot time t and a start time, animate themselves in, and use S().ui colours.
import { E, S, V, clamp, lerp, prog, ease, alpha, shade, mix, rng, noise, seg, circle, ring, rr, glow, text, measure, FONTS, wordTime } from './core.js';

const ui = () => S().ui;
const pop = (t, start, d = 0.35) => ease.outBack(prog(t, start, start + d));
const fade = (t, start, d = 0.3) => ease.out(prog(t, start, start + d));
const outA = (t, end, d = 0.3) => (end == null ? 1 : 1 - ease.in(prog(t, end - d, end)));

// counter value helper: count(t, 12, 14, 0.2, 3) -> eased value between from and to
export const count = (t, from, to, start = 0, dur = 1.5) => lerp(from, to, ease.inOut(prog(t, start, start + dur)));
// seconds into the shot when a word is spoken (falls back to `fb` if no word timings)
export const wordAt = (info, word, fb = 0) => { const w = wordTime(word, info.shot.start); return w == null ? fb : w - info.shot.start; };

// "13 M / DEPTH" box (top-left by default). value may be a number (rounded) or a ready string.
export function counterBadge(g, t, o = {}) {
  const { value = 0, decimals = 0, unit = 'M', label = 'DEPTH', x = V(70, 60), y = V(56, 120), start = 0, end = null, size = V(54, 60), align = 'left' } = o;
  const a = fade(t, start) * outA(t, end); if (a <= 0) return;
  const num = typeof value === 'number' ? value.toFixed(decimals) : String(value), big = `${num} ${unit}`.trim();
  const ls = size * 0.3, wBig = measure(g, big, size, FONTS.hud, 700), wLab = measure(g, label, ls, FONTS.ui, 900) + label.length * 2;
  const w = Math.max(wBig, wLab) + size * 0.62, h = size * 1.42, bx = align === 'right' ? x - w : x;
  g.save(); g.globalAlpha *= a;
  rr(g, bx, y, w, h, size * 0.16); g.fillStyle = alpha('#05090b', 0.82); g.fill(); g.strokeStyle = alpha('#ffffff', 0.92); g.lineWidth = 2.5; g.stroke();
  text(g, big, bx + w / 2, y + h * 0.42, { size, font: FONTS.hud, weight: 700, color: ui().hud || '#fff', spacing: 1 });
  text(g, label, bx + w / 2, y + h * 0.8, { size: ls, font: FONTS.ui, weight: 900, color: alpha('#ffffff', 0.85), spacing: 2 });
  g.restore();
}

// small spinning globe with a pulsing location marker + label (top-right by default)
export function globeInset(g, t, o = {}) {
  const { x = E.W - V(118, 130), y = V(118, 200), r = V(64, 74), label = '', start = 0, end = null, ocean = '#2a6fa8', land = '#e39a3b', marker = [0.15, -0.25], spin = 0.05, seed = 12, markerColor = '#ff4d3d' } = o;
  const k = pop(t, start, 0.45) * outA(t, end); if (k <= 0) return;
  g.save(); g.globalAlpha *= clamp(k); g.translate(x, y); g.scale(k, k);
  glow(g, 0, 0, r * 1.5, '#9fd8ff', 0.18);
  const body = new Path2D(); body.arc(0, 0, r, 0, Math.PI * 2);
  g.fillStyle = ocean; g.fill(body); g.save(); g.clip(body);
  const R = rng(seed), off = t * spin * r * 2;
  for (let i = 0; i < 4; i++) {                                          // stylised land masses drifting with the spin
    const cx = (((R() * 2 - 1) * r * 1.4 + off) % (r * 3.2) + r * 3.2) % (r * 3.2) - r * 1.6, cy = (R() * 2 - 1) * r * 0.55, s = r * (0.38 + R() * 0.3);
    g.fillStyle = i % 3 ? land : shade(land, -0.12); g.beginPath();
    for (let a = 0; a <= 24; a++) { const ang = (a / 24) * Math.PI * 2, rr2 = s * (0.75 + 0.35 * noise(a * 0.7, i + seed)); g.lineTo(cx + Math.cos(ang) * rr2 * 1.2, cy + Math.sin(ang) * rr2 * 0.8); }
    g.closePath(); g.fill();
  }
  g.fillStyle = alpha('#000', 0.28); { const p = new Path2D(); p.arc(0, 0, r * 1.05, 0, Math.PI * 2); p.moveTo(-r * 0.2 + r * 0.92, -r * 0.18); p.arc(-r * 0.2, -r * 0.18, r * 0.92, 0, Math.PI * 2); g.fill(p, 'evenodd'); }
  g.restore();
  g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.stroke(body);
  const mx = marker[0] * r, my = marker[1] * r, ph = (t * 1.2) % 1;
  ring(g, mx, my, 5 + ph * 16, 2, alpha(markerColor, 1 - ph)); circle(g, mx, my, 5, markerColor); ring(g, mx, my, 5, 1.6, '#fff');
  g.restore();
  if (label) text(g, label, x, y + r + V(26, 30), { size: V(22, 26), font: FONTS.ui, weight: 900, color: '#fff', spacing: 3, alpha: clamp(k) * fade(t, start + 0.2) });
}

// word-wrap helper
export function wrap(g, str, maxW, size, font = FONTS.ui, weight = 800) { const words = String(str).split(/\s+/), lines = []; let cur = ''; for (const w of words) { const tryL = cur ? cur + ' ' + w : w; if (measure(g, tryL, size, font, weight) > maxW && cur) { lines.push(cur); cur = w; } else cur = tryL; } if (cur) lines.push(cur); return lines; }

// leader-line callout: dot on the target, thin line, dark card with an accent bar, small-caps title + one short sentence
export function infoCallout(g, t, o = {}) {
  const { at = [E.W / 2, E.H / 2], box = [at[0] + 60, at[1] - 40], w = V(330, 420), title = 'LABEL', body = '', start = 0, end = null, accent = ui().gold, size = V(24, 30) } = o;
  const pDot = pop(t, start, 0.25), pLine = ease.out(prog(t, start + 0.1, start + 0.45)), pBox = ease.out(prog(t, start + 0.35, start + 0.75));
  const aOut = outA(t, end); if (pDot <= 0 || aOut <= 0) return;
  g.save(); g.globalAlpha *= aOut;
  const lines = body ? wrap(g, body, w - 36, size) : [], ts = size * 0.72, lh = size * 1.25, h = 22 + ts + (lines.length ? 10 + lines.length * lh : 0) + 14;
  const left = box[0] >= at[0], bx = left ? box[0] : box[0] - w, by = box[1] - 18, ex = left ? bx : bx + w, ey = box[1];
  circle(g, at[0], at[1], 6.5 * pDot, accent); glow(g, at[0], at[1], 22, accent, 0.4 * pDot);
  if (pLine > 0) seg(g, [at, [lerp(at[0], ex, pLine), lerp(at[1], ey, pLine)]], 2.2, alpha('#ffffff', 0.85));
  if (pBox > 0) {
    g.save(); g.globalAlpha *= pBox; g.translate((1 - pBox) * (left ? 14 : -14), 0);
    rr(g, bx, by, w, h, 6); g.fillStyle = ui().card; g.fill(); g.strokeStyle = ui().cardLine; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = accent; g.fillRect(bx, by, 4, h);
    text(g, title, bx + 20, by + 18 + ts / 2, { size: ts, font: FONTS.ui, weight: 900, color: accent, align: 'left', spacing: 2 });
    lines.forEach((ln, i) => text(g, ln, bx + 20, by + 22 + ts + 10 + lh * (i + 0.5), { size, font: FONTS.ui, weight: 800, color: ui().text, align: 'left' }));
    g.restore();
  }
  g.restore();
}

// label pill with an optional verdict mark that draws on: mark 'x' (red), 'check' (green), '?' or null
export function tag(g, t, o = {}) {
  const { x = E.W / 2, y = E.H * 0.3, str = 'SHARK?', mark = null, start = 0, markAt = null, end = null, size = V(28, 34), color = ui().text, markColor = null } = o;
  const k = pop(t, start, 0.3) * outA(t, end); if (k <= 0) return;
  const w = measure(g, str, size, FONTS.ui, 900) + str.length * 2.5 + size * 0.9, h = size * 1.45;
  g.save(); g.globalAlpha *= clamp(k); g.translate(x, y); g.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k);
  rr(g, -w / 2, -h / 2, w, h, 6); g.fillStyle = alpha('#0b1418', 0.9); g.fill(); g.strokeStyle = alpha('#ffffff', 0.2); g.lineWidth = 1.5; g.stroke();
  text(g, str, 0, 1, { size, font: FONTS.ui, weight: 900, color, spacing: 2.5 });
  const pm = markAt == null ? 0 : ease.out(prog(t, markAt, markAt + 0.3));
  if (mark && pm > 0) {
    const mx = w / 2 + size * 0.95, s = size * 0.55, col = markColor || (mark === 'check' ? ui().good : mark === 'x' ? ui().accent : ui().gold);
    g.lineCap = 'round'; g.strokeStyle = col; g.lineWidth = size * 0.16;
    if (mark === 'x') { const a = clamp(pm * 2), b = clamp(pm * 2 - 1); g.beginPath(); g.moveTo(mx - s, -s); g.lineTo(mx - s + 2 * s * a, -s + 2 * s * a); g.stroke(); if (b > 0) { g.beginPath(); g.moveTo(mx + s, -s); g.lineTo(mx + s - 2 * s * b, -s + 2 * s * b); g.stroke(); } }
    else if (mark === 'check') { g.beginPath(); g.moveTo(mx - s, 0); g.lineTo(mx - s * 0.3, s * 0.7 * clamp(pm * 2) ); if (pm > 0.5) g.lineTo(mx - s * 0.3 + s * 1.3 * clamp(pm * 2 - 1), s * 0.7 - s * 1.5 * clamp(pm * 2 - 1)); g.stroke(); }
    else text(g, '?', mx, 0, { size: size * 1.4, font: FONTS.hud, color: col, alpha: pm });
  }
  g.restore();
}

// semicircle danger gauge (green -> yellow -> red) with a needle easing to `value` (0..1)
export function gauge(g, t, o = {}) {
  const { x = E.W - V(190, 170), y = V(150, 240), r = V(64, 72), value = 0.75, from = 0.1, start = 0, dur = 1.2, end = null, label = 'PRESSURE', wobble = 0.015 } = o;
  const k = pop(t, start, 0.35) * outA(t, end); if (k <= 0) return;
  const v = clamp(lerp(from, value, ease.inOut(prog(t, start + 0.2, start + 0.2 + dur))) + Math.sin(t * 9) * wobble);
  g.save(); g.globalAlpha *= clamp(k); g.translate(x, y); g.scale(k, k);
  const segs = [[0, 0.45, ui().good], [0.45, 0.72, ui().warn || '#f2c94c'], [0.72, 1, ui().accent]];
  g.lineCap = 'butt'; for (const [a0, a1, c] of segs) { g.strokeStyle = c; g.lineWidth = r * 0.19; g.beginPath(); g.arc(0, 0, r, Math.PI + a0 * Math.PI, Math.PI + a1 * Math.PI); g.stroke(); }
  const ang = Math.PI + v * Math.PI; g.lineCap = 'round'; seg(g, [[0, 0], [Math.cos(ang) * r * 0.86, Math.sin(ang) * r * 0.86]], 4.5, '#ffffff'); circle(g, 0, 0, 7, '#ffffff'); circle(g, 0, 0, 3, '#0b1418');
  text(g, label, 0, r * 0.42, { size: V(20, 24), font: FONTS.ui, weight: 900, color: '#fff', spacing: 2.5 });
  g.restore();
}

// chapter card: small index + big spaced title on near-black, e.g. ("02", "LUNGE FEEDING")
export function chapterCard(g, t, o = {}) {
  const { index = '', title = 'CHAPTER', dur = 3, start = 0, y = E.H / 2 } = o; const a = fade(t, start, 0.4) * clamp((dur - t) / 0.4); if (a <= 0) return;
  g.save(); g.globalAlpha *= a; const sz = V(84, 74), slide = (1 - ease.out(prog(t, start, start + 0.8))) * 30;
  if (index) text(g, index, E.W / 2, y - sz * 0.95, { size: V(30, 34), font: FONTS.ui, weight: 900, color: ui().gold, spacing: 6 });
  text(g, title, E.W / 2, y + slide * 0.3, { size: Math.min(sz, (E.W * 0.86) / Math.max(1, measure(g, title, sz, FONTS.hud, 700) / sz)), font: FONTS.hud, weight: 700, color: '#ffffff', spacing: 8 });
  g.fillStyle = alpha(ui().gold, 0.9); g.fillRect(E.W / 2 - 40 * ease.out(prog(t, start + 0.3, start + 0.9)), y + sz * 0.72, 80 * ease.out(prog(t, start + 0.3, start + 0.9)), 4);
  g.restore();
}

// x-ray / scan backdrop: teal field, fine grid, darker edges. Draw subjects on top with mode: 'glow'.
export function xrayGrid(g, o = {}) {
  const { grid = 120, bg = S().ui.bpBg || '#174c56', line = S().ui.blueprint || '#7fe6f0', a = 0.12 } = o;
  g.fillStyle = bg; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  g.strokeStyle = alpha(line, a); g.lineWidth = 2;
  for (let x = -grid * 4; x <= E.W + grid * 4; x += grid) { g.beginPath(); g.moveTo(x, -E.H); g.lineTo(x, E.H * 2); g.stroke(); }
  for (let y = -grid * 4; y <= E.H + grid * 4; y += grid) { g.beginPath(); g.moveTo(-E.W, y); g.lineTo(E.W * 2, y); g.stroke(); }
}
// glowing scan line (e.g. the throat walls in an x-ray shot): pts in logical units
export function scanLine(g, pts, o = {}) {
  const { color = S().ui.blueprint || '#7fe6f0', w = 10, a = 0.95, glowSize = 26 } = o;
  g.save(); g.shadowColor = alpha(color, 0.9); g.shadowBlur = glowSize; g.strokeStyle = alpha(color, a); g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke();
  g.shadowBlur = 0; g.strokeStyle = alpha('#ffffff', 0.7); g.lineWidth = w * 0.3; g.stroke(); g.restore();
}
// size comparison bar: |<---- 16 m ---->| under or beside a subject
export function sizeBar(g, t, o = {}) {
  const { x1, x2, y, str = '16 m', start = 0, color = '#ffffff' } = o; const p = ease.out(prog(t, start, start + 0.7)); if (p <= 0) return;
  const mid = (x1 + x2) / 2, half = ((x2 - x1) / 2) * p;
  seg(g, [[mid - half, y], [mid + half, y]], 3, alpha(color, 0.9)); seg(g, [[mid - half, y - 14], [mid - half, y + 14]], 3, color); seg(g, [[mid + half, y - 14], [mid + half, y + 14]], 3, color);
  if (p > 0.6) { const w = measure(g, str, V(34, 40), FONTS.hud, 700) + 30; rr(g, mid - w / 2, y - 26, w, 52, 6); g.fillStyle = alpha('#05090b', 0.85); g.fill(); text(g, str, mid, y + 1, { size: V(34, 40), font: FONTS.hud, weight: 700, color, alpha: clamp((p - 0.6) / 0.4) }); }
}
