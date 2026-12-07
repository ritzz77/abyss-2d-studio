// engine/props2d.js — props for comparisons, history and humour, all in the outlined Abyss look (respecting `outlines: false`):
// city bus, elephant, bowling ball, balance scale, brain, tooth, hand, sailing ship, steam whaler, rowboat, book cover, paper
// (letter / document / receipt), parchment backdrop, eyes in the dark, stick-figure "YOU", whiteboard.
import { E, V, S, clamp, lerp, rng, ease, prog, alpha, shade, mix, seg, circle, ring, rr, text, FONTS, glow, noise } from './core.js';
import { inkStyle, inked, inkSeg, inkCircle, inkEllipse, inkRR, smoothPath, polyPath, detail, rrPath } from './ink2d.js';

const st0 = (s = 1, o = {}) => inkStyle({ mode: o.mode, color: o.color, alpha: o.alpha ?? 1, lwK: Math.pow(Math.max(0.1, s), -0.7) });
const at = (g, x, y, s, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); };

// ---------- scale objects (x, y = bottom centre) ----------
export function bus(g, x, y, s = 1, o = {}) {        // ≈ 12 m city bus, 560 units long at s = 1
  const { color = '#f2b51d', label = 'CITY BUS' } = o; const st = st0(s, o); at(g, x, y, s);
  inkRR(g, -280, -150, 560, 128, 16, color, st);
  for (let i = 0; i < 7; i++) inkRR(g, -250 + i * 68, -132, 52, 46, 6, '#1d2a33', st0(s * 2, o));
  inkRR(g, -280, -60, 560, 10, 3, shade(color, -0.25), st0(s * 2, o));
  for (const wx of [-170, 170]) { inkCircle(g, wx, -22, 26, '#1b1d22', st); circle(g, wx, -22, 10, '#8a8f96'); }
  if (label && st.mode === 'cartoon') text(g, label, 0, -78, { size: 22, font: FONTS.ui, weight: 900, color: '#1b1d22', spacing: 2 });
  g.restore();
}
export function elephant(g, x, y, s = 1, o = {}) {    // ≈ 90 units tall at s = 1, faces +x
  const { color = '#9aa3aa' } = o; const st = st0(s, o); at(g, x, y, s); g.scale(o.facing || 1, 1);
  for (const lx of [-34, -14, 16, 34]) inkRR(g, lx - 9, -40, 18, 40, 5, shade(color, lx < 0 ? -0.1 : 0), st);
  inked(g, smoothPath([[-50, -50], [-40, -86], [10, -94], [40, -80], [52, -52], [30, -34], [-40, -34]], true, 0.4), color, st);
  inked(g, smoothPath([[38, -84], [62, -88], [70, -66], [64, -30], [72, -10], [64, -8], [56, -30], [52, -54]], true, 0.4), color, st);
  inkEllipse(g, 36, -70, 14, 20, 0.2, shade(color, -0.12), st);
  if (st.mode === 'cartoon') circle(g, 56, -74, 2.6, S().ink);
  g.restore();
}
export function bowlingBall(g, x, y, r = 40, o = {}) { const st = st0(r / 40, o); inkCircle(g, x, y - r, r, o.color || '#2d4fd6', st); if (st.mode === 'cartoon') { circle(g, x - r * 0.25, y - r * 1.35, r * 0.1, '#0c1430'); circle(g, x + r * 0.05, y - r * 1.45, r * 0.1, '#0c1430'); circle(g, x - r * 0.05, y - r * 1.18, r * 0.1, '#0c1430'); circle(g, x - r * 0.4, y - r * 1.5, r * 0.18, alpha('#fff', 0.35)); } }
export function brain(g, x, y, s = 1, o = {}) {
  const { color = '#f08a9a' } = o; const st = st0(s, o); at(g, x, y, s);
  inked(g, smoothPath([[-60, 0], [-64, -40], [-30, -70], [20, -72], [58, -48], [62, -10], [40, 6], [-20, 8]], true, 0.45), color, st);
  const R = rng(5); for (let i = 0; i < 8; i++) { const sx = -48 + R() * 90, sy = -56 + R() * 50; detail(g, [[sx, sy], [sx + 10, sy - 8], [sx + 20, sy + 2], [sx + 30, sy - 6]], st, 0.45); }
  inkRR(g, -8, 0, 20, 34, 8, shade(color, -0.15), st); g.restore();
}
export function balanceScale(g, t, o = {}) {           // left/right = fn(g, x, y) drawing what sits in each pan; tilt eases to o.tilt (-1..1)
  const { x = E.W / 2, y = E.H * 0.82, s = 1, tilt = 0, start = 0, left, right, color = '#7d8a93' } = o; const st = st0(s, o);
  const a = lerp(0, tilt * 0.22, ease.outElastic ? ease.inOut(prog(t, start, start + 1.2)) : 1);
  at(g, x, y, s); inked(g, polyPath([[-70, 0], [70, 0], [10, -24], [-10, -24]]), shade(color, -0.2), st); inkRR(g, -8, -330, 16, 310, 6, color, st);
  g.save(); g.translate(0, -330); g.rotate(a); inkRR(g, -300, -8, 600, 16, 8, color, st); inkCircle(g, 0, 0, 14, '#e0b84a', st);
  for (const side of [-1, 1]) { const px = side * 280; g.save(); g.translate(px, 0); g.rotate(-a);
    seg(g, [[0, 8], [-70, 150]], 3, shade(color, -0.3)); seg(g, [[0, 8], [70, 150]], 3, shade(color, -0.3)); inked(g, smoothPath([[-100, 150], [100, 150], [70, 172], [-70, 172]], true, 0.3), shade(color, 0.1), st);
    const fn = side < 0 ? left : right; if (fn) fn(g, 0, 150); g.restore(); }
  g.restore(); g.restore();
}
export function tooth(g, x, y, s = 1, o = {}) { const st = st0(s, o); at(g, x, y, s); inked(g, smoothPath([[-22, 0], [-26, -80], [-10, -150], [0, -160], [12, -150], [26, -80], [22, 0]], true, 0.45), o.color || '#efe9dc', st); g.restore(); }
export function hand(g, x, y, s = 1, o = {}) {
  const { color = '#c99674' } = o; const st = st0(s, o); at(g, x, y, s);
  for (const [fx, fl] of [[-30, 70], [-10, 84], [10, 80], [28, 66]]) inkRR(g, fx - 9, -90 - fl, 18, fl + 20, 9, color, st);
  inkRR(g, -42, -100, 84, 100, 18, color, st); inked(g, smoothPath([[38, -70], [62, -100], [70, -94], [52, -50]], true, 0.4), color, st); g.restore();
}

// ---------- ships ----------
export function sailShip(g, x, y, s = 1, o = {}) {      // three-masted whaler, x, y = waterline centre, ≈ 520 long
  const { t = 0, hull = '#5a3a24', sail = '#efe6d2', tilt = 0, sink = 0 } = o; const st = st0(s, o);
  at(g, x, y + sink * 120, s, tilt + Math.sin(t * 0.9) * 0.015);
  inked(g, smoothPath([[-260, -40], [260, -48], [220, 22], [-220, 22]], true, 0.2), hull, st); inkRR(g, -250, -46, 500, 12, 3, shade(hull, 0.25), st0(s * 2, o));
  for (const [mx, mh] of [[-130, 300], [10, 360], [150, 290]]) { inkRR(g, mx - 5, -40 - mh, 10, mh, 3, shade(hull, -0.2), st0(s * 2, o));
    for (let k = 0; k < 3; k++) { const sw = 140 - k * 22, sy = -40 - mh + 30 + k * (mh * 0.28); inked(g, smoothPath([[mx - sw / 2, sy], [mx + sw / 2, sy], [mx + sw / 2 + 6, sy + mh * 0.24], [mx - sw / 2 - 6, sy + mh * 0.24]], true, 0.2), sail, st0(s * 1.4, o)); } }
  seg(g, [[150, -330], [300, -60]], 2, alpha(S().ink, 0.6)); g.restore();
}
export function steamWhaler(g, x, y, s = 1, o = {}) {   // 20th-century catcher boat with harpoon gun at the bow
  const { t = 0, hull = '#3a3f46', top = '#e8e4da' } = o; const st = st0(s, o); at(g, x, y, s, Math.sin(t * 1.1) * 0.01);
  inked(g, smoothPath([[-240, -40], [250, -60], [220, 22], [-220, 22]], true, 0.2), hull, st); inkRR(g, -120, -120, 150, 80, 6, top, st); inkRR(g, -60, -180, 40, 62, 4, '#2a2d33', st);
  for (let i = 0; i < 4; i++) inkRR(g, -108 + i * 34, -100, 20, 18, 3, '#2a3a46', st0(s * 2, o));
  inkRR(g, 200, -96, 80, 14, 6, '#55595f', st); glow(g, -40, -200 - (t * 20) % 40, 60, '#6a6a6a', 0.2); g.restore();
}
export function rowboat(g, x, y, s = 1, o = {}) { const st = st0(s, o); at(g, x, y, s); inked(g, smoothPath([[-70, -14], [70, -18], [52, 10], [-50, 10]], true, 0.3), o.color || '#e2dccf', st); for (const px of [-30, 0, 30]) inkCircle(g, px, -28, 8, '#2a2f36', st0(s * 2, o)); g.restore(); }

// ---------- paper props ----------
export function book(g, x, y, s = 1, o = {}) {
  const { title = 'MOBY-DICK', sub = 'OR, THE WHALE', year = '1851', color = '#7a3a26', rot = -0.05, art = null } = o; const st = st0(s, o); at(g, x, y, s, rot);
  inkRR(g, -150, -210, 300, 420, 8, color, st); g.strokeStyle = alpha('#e8c98a', 0.8); g.lineWidth = 3; g.strokeRect(-130, -190, 260, 380);
  text(g, title, 0, -140, { size: 40, font: FONTS.serif, weight: 700, color: '#f1e3c0' }); text(g, sub, 0, -100, { size: 16, font: FONTS.ui, weight: 800, color: '#f1e3c0', spacing: 2 });
  if (art) art(g); text(g, year, 0, 160, { size: 22, font: FONTS.ui, weight: 900, color: '#f1e3c0', spacing: 3 }); g.restore();
}
// document / letter / receipt: rows [[label, value]] or [string]; kind 'letter' | 'receipt'
export function paper(g, t, o = {}) {
  const { x = E.W / 2, y = E.H / 2, s = 1, title = 'OFFICIAL COMPLAINT', rows = [], kind = 'letter', rot = -0.04, start = 0, footer = '' } = o;
  const p = ease.out(prog(t, start, start + 0.45)); if (p <= 0) return; const W = kind === 'receipt' ? 300 : 460, H = kind === 'receipt' ? 120 + rows.length * 38 : 560;
  g.save(); g.translate(x, y + (1 - p) * 60); g.rotate(rot); g.scale(s, s); g.globalAlpha *= p;
  g.fillStyle = alpha('#000', 0.35); g.fillRect(-W / 2 + 10, -H / 2 + 14, W, H);
  g.fillStyle = '#f2ecdf'; if (kind === 'receipt') { g.beginPath(); g.moveTo(-W / 2, -H / 2); g.lineTo(W / 2, -H / 2); for (let i = 0; i <= 20; i++) g.lineTo(W / 2 - (i * W) / 20, H / 2 - (i % 2 ? 10 : 0)); g.closePath(); g.fill(); } else g.fillRect(-W / 2, -H / 2, W, H);
  text(g, title, 0, -H / 2 + 50, { size: kind === 'receipt' ? 22 : 30, font: FONTS.ui, weight: 900, color: '#1b1d22', spacing: 1.5 });
  rows.forEach((r, i) => { const yy = -H / 2 + 110 + i * (kind === 'receipt' ? 34 : 56), q = ease.out(prog(t, start + 0.3 + i * 0.12, start + 0.6 + i * 0.12)); if (q <= 0) return;
    if (Array.isArray(r)) { text(g, r[0], -W / 2 + 34, yy, { size: 18, font: FONTS.ui, weight: 900, color: '#3a3d44', align: 'left', alpha: q }); text(g, r[1], -W / 2 + (kind === 'receipt' ? W - 34 : 170), yy, { size: 18, font: FONTS.ui, weight: 700, color: '#1b1d22', align: kind === 'receipt' ? 'right' : 'left', alpha: q }); }
    else { g.fillStyle = alpha('#3a3d44', 0.35 * q); g.fillRect(-W / 2 + 34, yy - 4, (W - 68) * (0.6 + ((i * 37) % 40) / 100), 8); } });
  if (footer) text(g, footer, 0, H / 2 - 40, { size: 18, font: FONTS.ui, weight: 900, color: '#3a3d44', spacing: 2 });
  g.restore();
}
// aged parchment map backdrop ("Here be Monsters")
export function parchment(g, t, o = {}) {
  const { title = 'Here be Monsters', base = '#e2cfa3' } = o;
  g.fillStyle = base; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  const R = rng(11); for (let i = 0; i < 90; i++) circle(g, R() * E.W, R() * E.H, 20 + R() * 120, alpha('#7a5a2a', 0.025));
  g.strokeStyle = alpha('#6a4a22', 0.18); g.lineWidth = 1.5; for (let y = 60; y < E.H; y += 70) { g.beginPath(); for (let x = 0; x <= E.W; x += 40) g.lineTo(x, y + Math.sin(x * 0.01 + y) * 6); g.stroke(); }
  if (title) text(g, title, E.W / 2, V(120, 260), { size: V(54, 64), font: FONTS.serif, weight: 700, color: '#4a3218' });
  const vg = g.createRadialGradient(E.W / 2, E.H / 2, E.H * 0.3, E.W / 2, E.H / 2, E.W * 0.7); vg.addColorStop(0, 'rgba(70,40,10,0)'); vg.addColorStop(1, 'rgba(70,40,10,.45)'); g.fillStyle = vg; g.fillRect(0, 0, E.W, E.H);
}

// ---------- characters & humour ----------
// many eyes opening in the dark around "you"
export function eyesInDark(g, t, o = {}) {
  const { count = 40, seed = 3, start = 0, color = '#f2f2ee', area = [0, 0, E.W, E.H * 0.8] } = o; const R = rng(seed);
  for (let i = 0; i < count; i++) { const x = area[0] + R() * area[2], y = area[1] + R() * area[3], r = 10 + R() * 16, open = ease.out(prog(t, start + R() * 1.5, start + R() * 1.5 + 0.25)), blink = (Math.sin(t * 2 + i * 13) > 0.97) ? 0.1 : 1;
    if (open <= 0) continue; g.save(); g.translate(x, y); g.scale(1, open * blink); g.fillStyle = color; g.beginPath(); g.ellipse(0, 0, r * 1.5, r, 0, 0, Math.PI * 2); g.fill(); circle(g, Math.sin(i) * r * 0.4, 0, r * 0.55, '#0b0b0d'); g.restore(); }
}
// plain light stick figure "YOU" (for humour cutaways and comparisons — the main "you" stays the suited character)
export function stickYou(g, x, y, s = 1, o = {}) {
  const { color = '#e8ecee', label = 'YOU', t = 0, pose = 'stand' } = o; at(g, x, y, s);
  const wave = pose === 'wave' ? Math.sin(t * 6) * 0.4 : 0; g.lineCap = 'round';
  seg(g, [[0, -60], [0, -120]], 5, color); seg(g, [[0, -60], [-16, 0]], 5, color); seg(g, [[0, -60], [16, 0]], 5, color);
  seg(g, [[0, -110], [-22, -80]], 5, color); seg(g, [[0, -110], [22 + wave * 10, pose === 'wave' ? -150 : -80]], 5, color); circle(g, 0, -138, 18, color);
  if (label) text(g, label, 0, -178, { size: 20, font: FONTS.ui, weight: 900, color, spacing: 2 }); g.restore();
}
export function whiteboard(g, x, y, w = 520, h = 320, o = {}) { const st = st0(1, o); inkRR(g, x - w / 2, y - h, w, h, 6, '#f4f6f6', st); inkRR(g, x - w / 2 - 10, y - 8, w + 20, 14, 4, '#9aa3aa', st); if (o.draw) { g.save(); g.translate(x - w / 2, y - h); o.draw(g, w, h); g.restore(); } }
