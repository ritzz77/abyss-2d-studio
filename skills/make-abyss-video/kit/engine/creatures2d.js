// engine/creatures2d.js — big subjects for the Abyss look: sea creatures and space bodies, all outlined and flat-filled.
// Every function takes o.mode ('cartoon' | 'silhouette' | 'glow'), o.color (silhouette/glow colour), o.alpha, and draws
// facing +x (use facing: -1 to flip). Animate with o.t (seconds) — tails sway, bodies breathe, planets spin.
import { E, S, clamp, lerp, rng, noise, alpha, shade, mix, glow, circle, radGrad, linGrad } from './core.js';
import { inkStyle, inked, inkSeg, inkCircle, inkEllipse, smoothPath, polyPath, detail, shadeInside, lineW } from './ink2d.js';

const begin = (g, x, y, s, facing = 1, rot = 0) => { g.save(); g.translate(x, y); g.scale(s * facing, s); g.rotate(rot); };
const styleFor = (o, s) => inkStyle({ mode: o.mode, color: o.color, alpha: o.alpha ?? 1, lwK: Math.pow(Math.max(0.05, s), -0.75) });
const rotPts = (pts, cx, cy, a) => pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);

// ---------- shark (≈ 680 long at s = 1, centred on the body) ----------
export function shark(g, x, y, s = 1, o = {}) {
  const { t = 0, facing = 1, rot = 0, top = '#5d7884', belly = '#dfe7e8', fin = '#4d6773', swim = 1 } = o; const st = styleFor(o, s);
  const sway = Math.sin(t * 3.2) * 0.16 * swim, bodyW = Math.sin(t * 3.2 - 0.8) * 4 * swim;
  begin(g, x, y, s, facing, rot);
  const tail = rotPts([[-262, -8], [-322, -66], [-372, -130], [-384, -124], [-356, -40], [-338, 0], [-356, 34], [-382, 84], [-372, 88], [-318, 42], [-262, 12]], -270, 0, sway);
  inked(g, smoothPath(tail, true, 0.3), shade(top, -0.08), st);
  inked(g, smoothPath([[40, -56], [-18, -136], [-42, -154], [-52, -140], [-62, -92], [-84, -46]], true, 0.35), fin, st);          // dorsal
  inked(g, smoothPath([[-176, -24], [-198, -52], [-208, -50], [-214, -20]], true, 0.3), fin, st);
  const body = smoothPath([[308, 12], [282, -16], [222, -44], [120, -62 - bodyW], [20, -60], [-90, -46], [-190, -26], [-262, -10], [-292, -4], [-292, 8], [-262, 14], [-190, 28], [-90, 42], [20, 54 + bodyW], [120, 52], [222, 42], [282, 30]], true, 0.45);
  inked(g, body, top, st);
  shadeInside(g, body, (g) => { g.fillStyle = belly; g.beginPath(); g.moveTo(330, 14); g.bezierCurveTo(200, 24, 40, 18, -120, 22); g.lineTo(-300, 12); g.lineTo(-300, 120); g.lineTo(330, 120); g.closePath(); g.fill(); }, st);
  if (st.mode === 'cartoon') { g.save(); g.strokeStyle = st.line; g.lineWidth = st.lw; g.stroke(body); g.restore(); }
  inked(g, smoothPath([[124, 40], [86, 104], [58, 136], [48, 128], [58, 76], [36, 48]], true, 0.4), fin, st);                   // pectoral
  inked(g, smoothPath([[-118, 38], [-146, 70], [-156, 66], [-150, 40]], true, 0.3), fin, st);
  for (let i = 0; i < 4; i++) detail(g, [[158 - i * 12, -18 + i], [150 - i * 12, 4], [154 - i * 12, 24 - i]], st, 0.42);
  detail(g, [[290, 24], [258, 32], [228, 30]], st, 0.45);
  if (st.mode === 'cartoon') { circle(g, 236, -8, 7.5, S().ink); circle(g, 238.5, -10.5, 2.2, '#ffffff'); }
  else if (st.mode === 'silhouette') circle(g, 236, -8, 5, alpha(st.line, 0.8));
  g.restore();
}

// ---------- humpback whale (≈ 1060 long at s = 1) ----------
export function whale(g, x, y, s = 1, o = {}) {
  const { t = 0, facing = 1, rot = 0, top = '#2f3b45', belly = '#c7d1d5', flipper = '#d9e1e3', swim = 1, pleats = true } = o; const st = styleFor(o, s);
  const sway = Math.sin(t * 1.4) * 0.18 * swim;
  begin(g, x, y, s, facing, rot);
  const fluke = rotPts([[-420, -8], [-472, -70], [-520, -104], [-530, -96], [-502, -30], [-492, 0], [-502, 30], [-530, 96], [-520, 104], [-472, 70], [-420, 8]], -425, 0, sway);
  inked(g, smoothPath(fluke, true, 0.3), shade(top, -0.06), st);
  inked(g, smoothPath([[-146, -82], [-182, -112], [-198, -108], [-214, -76]], true, 0.3), top, st);                            // small dorsal hump
  const body = smoothPath([[506, -2], [478, -40], [388, -74], [244, -94], [80, -102], [-80, -94], [-200, -76], [-300, -52], [-380, -28], [-432, -12], [-432, 12], [-380, 22], [-300, 38], [-200, 60], [-60, 94], [80, 112], [222, 104], [342, 80], [442, 48], [494, 22]], true, 0.4);
  inked(g, body, top, st);
  shadeInside(g, body, (g) => { g.fillStyle = belly; g.beginPath(); g.moveTo(520, 18); g.bezierCurveTo(380, 42, 200, 70, 0, 78); g.bezierCurveTo(-160, 76, -300, 40, -440, 20); g.lineTo(-440, 200); g.lineTo(520, 200); g.closePath(); g.fill(); }, st);
  if (st.mode === 'cartoon') { g.save(); g.strokeStyle = st.line; g.lineWidth = st.lw; g.stroke(body); g.restore(); }
  if (pleats) for (let i = 0; i < 6; i++) detail(g, [[468 - i * 6, 30 + i * 7], [330 - i * 10, 60 + i * 8], [150 - i * 12, 86 + i * 5]], st, 0.32);
  for (const [bx, by] of [[478, -26], [452, -44], [424, -56], [396, -64]]) inkCircle(g, bx, by, 6, shade(top, 0.12), styleFor({ ...o }, s * 1.6));
  detail(g, [[500, 8], [430, 18], [346, 24]], st, 0.5);
  if (st.mode === 'cartoon') { circle(g, 376, 6, 6, S().ink); circle(g, 378, 4, 1.8, '#ffffff'); }
  inked(g, smoothPath([[270, 62], [206, 140], [126, 214], [44, 264], [20, 266], [28, 244], [118, 178], [186, 112], [222, 70]], true, 0.4), flipper, st);
  g.restore();
}

// ---------- small fish (schools, background life) ----------
export function fish(g, x, y, s = 1, o = {}) {
  const { t = 0, facing = 1, color = '#e0a43a', stripe = null } = o; const st = styleFor(o, s);
  const w = Math.sin(t * 9 + x * 0.01) * 0.25;
  begin(g, x, y, s, facing, 0);
  inked(g, smoothPath(rotPts([[-30, 0], [-56, -18], [-52, 0], [-56, 18]], -30, 0, w), true, 0.2), shade(color, -0.1), st);
  const b = smoothPath([[40, 0], [20, -16], [-12, -14], [-34, 0], [-12, 14], [20, 16]], true, 0.45); inked(g, b, color, st);
  if (stripe && st.mode === 'cartoon') shadeInside(g, b, (g) => { g.fillStyle = stripe; g.fillRect(-4, -20, 9, 40); }, st);
  if (st.mode === 'cartoon') circle(g, 24, -4, 3.5, S().ink);
  g.restore();
}
export function school(g, t, o = {}) {
  const { x = E.W * 0.5, y = E.H * 0.4, count = 18, spread = [420, 160], s = 0.45, seed = 4, speed = 40, color = '#d9a54a', facing = 1, mode, alpha: a } = o; const r = rng(seed);
  for (let i = 0; i < count; i++) { const dx = (r() - 0.5) * spread[0] + t * speed * facing + Math.sin(t * 1.3 + i) * 10, dy = (r() - 0.5) * spread[1] + Math.sin(t * 2 + i * 1.7) * 8; fish(g, x + dx, y + dy, s * (0.8 + r() * 0.4), { t: t + i, facing, color, mode, alpha: a }); }
}

// ---------- jellyfish (bioluminescent accents in the deep) ----------
export function jelly(g, x, y, s = 1, o = {}) {
  const { t = 0, color = '#9fe8ff' } = o; const st = styleFor({ ...o, mode: o.mode || 'cartoon' }, s); const pulse = 1 + Math.sin(t * 2.4) * 0.08;
  begin(g, x, y + Math.sin(t * 1.2) * 10, s, 1, 0);
  glow(g, 0, -10, 90, color, 0.25);
  for (let k = 0; k < 5; k++) { const pts = []; for (let i = 0; i <= 10; i++) pts.push([-24 + k * 12 + Math.sin(t * 2 + i * 0.7 + k) * 6 * (i / 10), 6 + i * 14]); detail(g, pts, { ...st, line: alpha(color, 0.7), mode: 'cartoon', lw: 4 }, 0.6); }
  inked(g, smoothPath([[-40 * pulse, 6], [-36 * pulse, -26], [0, -44], [36 * pulse, -26], [40 * pulse, 6]], true, 0.5), alpha(color, 0.85), st);
  g.restore();
}

// ---------- planet ----------
// planet(g, x, y, r, { base, bands:[c1,c2], craters, ring:{color, tilt, inner, outer}, atmo, light:[dx,dy], spin, t, face, lines })
export function planet(g, x, y, r, o = {}) {
  const { base = '#d98a4a', bands = null, craters = 0, ring = null, atmo = null, light = [-1, -0.6], spin = 0.02, t = 0, seed = 3, lines = true, night = 0.5 } = o;
  const st = inkStyle({ mode: o.mode, color: o.color, alpha: o.alpha ?? 1, lwK: Math.max(0.8, r / 240) });
  if (atmo && st.mode !== 'silhouette') glow(g, x, y, r * 1.45, atmo, 0.35);
  const ringPath = (front) => { if (!ring) return; const { tilt = -0.32, inner = 1.35, outer = 1.95, color = '#d9c08a' } = ring;
    g.save(); g.translate(x, y); g.rotate(tilt); const p = new Path2D(); const a0 = front ? 0 : Math.PI, a1 = front ? Math.PI : Math.PI * 2;
    p.ellipse(0, 0, r * outer, r * outer * 0.26, 0, a0, a1); p.ellipse(0, 0, r * inner, r * inner * 0.26, 0, a1, a0, true); p.closePath(); inked(g, p, color, st); g.restore(); };
  ringPath(false);
  const body = new Path2D(); body.arc(x, y, r, 0, Math.PI * 2);
  inked(g, body, base, st);
  if (st.mode === 'cartoon') {
    g.save(); g.clip(body);
    if (bands) { const R = rng(seed); for (let i = 0; i < 9; i++) { const yy = y - r + (i + 0.5) * (2 * r / 9) + (R() - 0.5) * r * 0.08, h = r * (0.08 + R() * 0.12), c = bands[i % bands.length]; g.fillStyle = c; g.beginPath(); for (let k = 0; k <= 40; k++) { const xx = x - r + (k / 40) * 2 * r; g.lineTo(xx, yy + Math.sin(k * 0.6 + i + t * spin * 20) * h * 0.25); } for (let k = 40; k >= 0; k--) { const xx = x - r + (k / 40) * 2 * r; g.lineTo(xx, yy + h + Math.sin(k * 0.5 + i * 2) * h * 0.25); } g.closePath(); g.fill(); } }
    if (craters) { const R = rng(seed + 9); for (let i = 0; i < craters; i++) { const cx = x + ((R() * 2 - 1) * r * 0.85 + t * spin * r) % r, cy = y + (R() * 2 - 1) * r * 0.85, cr = r * (0.05 + R() * 0.1); inkEllipse(g, cx, cy, cr, cr * 0.8, 0, shade(base, -0.12), inkStyle({ lwK: 0.5 })); } }
    if (lines) { g.strokeStyle = alpha(S().ink, 0.28); g.lineWidth = 2; const R = rng(seed + 21); for (let i = 0; i < 7; i++) { const a = R() * 6.28, rr = r * (0.3 + R() * 0.55); g.beginPath(); g.arc(x + Math.cos(a) * r * 0.2, y + Math.sin(a) * r * 0.2, rr, a, a + 0.35 + R() * 0.4); g.stroke(); } }
    const [lx, ly] = light; const l = Math.hypot(lx, ly) || 1;            // flat night-side crescent away from the light
    g.fillStyle = alpha(S().ink, night * 0.85); { const p = new Path2D(), cx2 = x + (lx / l) * r * 0.42, cy2 = y + (ly / l) * r * 0.42; p.arc(x, y, r * 1.02, 0, Math.PI * 2); p.moveTo(cx2 + r * 1.06, cy2); p.arc(cx2, cy2, r * 1.06, 0, Math.PI * 2); g.fill(p, 'evenodd'); }
    g.restore(); g.save(); g.strokeStyle = st.line; g.lineWidth = st.lw; g.stroke(body); g.restore();
  }
  if (o.face && st.mode === 'cartoon') o.face(g, x, y, r);
  ringPath(true);
}

// ---------- asteroid / moonlet ----------
export function asteroid(g, x, y, r, o = {}) {
  const { t = 0, spin = 0.2, color = '#8a8278', seed = 7, craters = 5 } = o; const st = inkStyle({ mode: o.mode, color: o.color, alpha: o.alpha ?? 1, lwK: Math.max(0.6, r / 200) });
  const R = rng(seed), n = 14, pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = 0.78 + R() * 0.32; pts.push([Math.cos(a) * r * k, Math.sin(a) * r * k * 0.86]); }
  g.save(); g.translate(x, y); g.rotate(t * spin);
  const p = smoothPath(pts, true, 0.4); inked(g, p, color, st);
  if (st.mode === 'cartoon') { g.save(); g.clip(p); const C = rng(seed + 3); for (let i = 0; i < craters; i++) inkEllipse(g, (C() * 2 - 1) * r * 0.55, (C() * 2 - 1) * r * 0.45, r * (0.08 + C() * 0.12), r * (0.06 + C() * 0.08), C(), shade(color, -0.15), inkStyle({ lwK: 0.45 })); g.fillStyle = alpha(S().ink, 0.35); g.beginPath(); g.ellipse(r * 0.3, r * 0.25, r * 0.9, r * 0.8, 0.4, 0, Math.PI * 2); g.fill(); g.restore(); g.strokeStyle = st.line; g.lineWidth = st.lw; g.stroke(p); }
  g.restore();
}

// ---------- black hole with accretion disk (flat cartoon: outlined disk halves, lensed halo, black core) ----------
export function blackHole(g, x, y, r, o = {}) {
  const { t = 0, tilt = -0.12, disk = ['#fff0c8', '#ffb047', '#e0592a'], spin = 1 } = o;
  const st = inkStyle({ mode: o.mode, color: o.color, alpha: o.alpha ?? 1, lwK: Math.max(0.8, r / 160) }); const cartoon = st.mode === 'cartoon';
  const R1 = r * 1.35, R2 = r * 2.9, sq = 0.2;
  const half = (front) => { const p = new Path2D(), a0 = front ? 0 : Math.PI, a1 = front ? Math.PI : Math.PI * 2;
    p.ellipse(0, 0, R2, R2 * sq, 0, a0, a1); p.ellipse(0, 0, R1, R1 * sq, 0, a1, a0, true); p.closePath(); return p; };
  const diskFill = () => { const gr = g.createRadialGradient(0, 0, R1 * 0.9, 0, 0, R2); gr.addColorStop(0, disk[0]); gr.addColorStop(0.45, disk[1]); gr.addColorStop(1, disk[2]); return gr; };
  const streaks = (front) => { if (!cartoon) return; g.save(); g.clip(half(front)); g.strokeStyle = alpha('#fff6dc', 0.55); g.lineWidth = r * 0.035; g.setLineDash([r * 0.5, r * 0.7]);
    for (let k = 0; k < 3; k++) { const rr2 = lerp(R1, R2, 0.25 + k * 0.25); g.lineDashOffset = -t * spin * r * (2.2 - k * 0.5); g.beginPath(); g.ellipse(0, 0, rr2, rr2 * sq, 0, 0, Math.PI * 2); g.stroke(); } g.restore(); };
  if (st.mode !== 'silhouette') glow(g, x, y, r * 4, disk[1], 0.2);
  g.save(); g.translate(x, y); g.rotate(tilt);
  inked(g, half(false), cartoon ? '#000' : '#000', { ...st, fill: (c) => (cartoon ? diskFill() : st.fill(c)) }); streaks(false);
  const halo = new Path2D(); halo.arc(0, 0, r * 1.32, 0, Math.PI * 2); halo.moveTo(r * 1.04, 0); halo.arc(0, 0, r * 1.04, 0, Math.PI * 2, true);    // lensed light around the hole
  g.save(); g.fillStyle = cartoon ? diskFill() : st.fill('#000'); g.globalAlpha *= 0.95; g.fill(halo); g.lineWidth = st.lw; g.strokeStyle = st.line; g.stroke(halo); g.restore();
  const core = new Path2D(); core.arc(0, 0, r, 0, Math.PI * 2); g.fillStyle = '#000000'; g.fill(core);
  if (cartoon) { g.strokeStyle = alpha(disk[0], 0.9); g.lineWidth = r * 0.03; g.stroke(core); }
  inked(g, half(true), '#000', { ...st, fill: (c) => (cartoon ? diskFill() : st.fill(c)) }); streaks(true);
  g.restore();
}


// ---------- sperm whale (box head, narrow lower jaw, wrinkled skin; ≈ 1000 long at s = 1) ----------
export function spermWhale(g, x, y, s = 1, o = {}) {
  const { t = 0, facing = 1, rot = 0, top = '#8d8f92', belly = '#a9abae', swim = 1, teeth = false, scars = 0, jaw = 0, mouthOpen = 0 } = o; const st = styleFor(o, s);
  const sway = Math.sin(t * 1.2) * 0.16 * swim;
  begin(g, x, y, s, facing, rot);
  const fluke = rotPts([[-430, -6], [-480, -64], [-528, -92], [-536, -84], [-506, -24], [-498, 0], [-506, 24], [-536, 84], [-528, 92], [-480, 64], [-430, 6]], -432, 0, sway);
  inked(g, smoothPath(fluke, true, 0.3), shade(top, -0.1), st);
  if (mouthOpen > 0) inked(g, smoothPath(rotPts([[470, 60], [180, 82], [150, 98], [470, 80]], 170, 85, mouthOpen * 0.35), true, 0.2), shade(top, -0.05), st);
  const body = smoothPath([[500, -40], [496, -96], [430, -118], [250, -122], [100, -112], [-60, -96], [-130, -100], [-170, -80], [-260, -60], [-360, -34], [-436, -12], [-436, 12], [-360, 26], [-240, 50], [-60, 78], [120, 92], [190, 92], [470, 64], [500, 40]], true, 0.35);
  inked(g, body, top, st);
  if (st.mode === 'cartoon') {
    g.save(); g.clip(body); g.strokeStyle = alpha(S().ink, 0.18); g.lineWidth = 2; const R = rng(9);
    for (let i = 0; i < 26; i++) { const wx = -380 + R() * 760, wy = -90 + R() * 160; g.beginPath(); g.moveTo(wx, wy); g.bezierCurveTo(wx + 10, wy - 6, wx + 18, wy + 6, wx + 28, wy); g.stroke(); }
    if (scars) { g.strokeStyle = alpha('#ffffff', 0.55); g.lineWidth = 2.5; const C = rng(31); for (let i = 0; i < scars; i++) { const cx = 60 + C() * 420, cy = -90 + C() * 140; if (i % 2) { g.beginPath(); g.arc(cx, cy, 8 + C() * 10, 0, Math.PI * 2); g.stroke(); } else { g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - 60 - C() * 80, cy + 20 - C() * 40); g.stroke(); } } }
    g.restore(); g.save(); g.strokeStyle = st.line; g.lineWidth = st.lw; g.stroke(body); g.restore();
  }
  detail(g, [[470, 60], [300, 72], [180, 86]], st, 0.5);
  if (teeth) for (let i = 0; i < 10; i++) { const tx = 200 + i * 26, ty = 74 - i * 1.2; inked(g, polyPath([[tx, ty], [tx + 9, ty - 16], [tx + 18, ty]]), '#f3efe6', styleFor(o, s * 3)); }
  inked(g, smoothPath([[150, 70], [110, 120], [70, 138], [64, 128], [96, 84]], true, 0.4), shade(top, -0.12), st);
  inked(g, smoothPath([[-130, -98], [-150, -122], [-172, -118], [-176, -92]], true, 0.3), top, st);
  if (st.mode === 'cartoon') { circle(g, 180, 32, 5.5, S().ink); circle(g, 181.5, 30.5, 1.6, '#ffffff'); }
  g.restore();
}

// ---------- squid (giant / colossal): mantle, fins, eye, eight arms + two long tentacles that wave ----------
export function squid(g, x, y, s = 1, o = {}) {
  const { t = 0, facing = 1, rot = 0, color = '#c4503e', eye = true, hooks = false } = o; const st = styleFor(o, s);
  begin(g, x, y, s, facing, rot);
  for (let k = 0; k < 10; k++) { const long = k >= 8, L = long ? 520 : 260, spread = (k - 4.5) * (long ? 14 : 11), pts = [];
    for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push([-u * L, spread * u * 1.6 + Math.sin(t * 2.2 + k + u * 4) * 16 * u]); }
    inkSeg(g, pts, long ? 9 : 16 - k * 0.5, shade(color, k % 2 ? -0.06 : 0.04), styleFor(o, s * 2));
    if (long && st.mode === 'cartoon') { const e = pts[pts.length - 2]; inkEllipse(g, e[0], e[1], 26, 10, 0, shade(color, 0.08), styleFor(o, s * 2)); if (hooks) for (let h = 0; h < 4; h++) circle(g, e[0] - 14 + h * 9, e[1] - 3, 2.5, '#f4efe2'); } }
  const mantle = smoothPath([[20, -60], [200, -54], [330, -20], [360, 0], [330, 20], [200, 54], [20, 60], [-10, 30], [-10, -30]], true, 0.4); inked(g, mantle, color, st);
  inked(g, smoothPath([[300, -24], [380, -70], [372, 0], [380, 70], [300, 24]], true, 0.3), shade(color, -0.08), st);
  if (eye && st.mode !== 'glow') { inkCircle(g, 40, -6, 26, '#dcd8cf', styleFor(o, s * 2)); circle(g, 40, -6, 14, '#0c0f12'); if (st.mode === 'cartoon') circle(g, 45, -11, 4, '#ffffff'); }
  g.restore();
}

// ---------- orca ----------
export function orca(g, x, y, s = 1, o = {}) {
  const { t = 0, facing = 1, rot = 0, swim = 1 } = o; const st = styleFor(o, s); const sway = Math.sin(t * 2.4) * 0.16 * swim;
  begin(g, x, y, s, facing, rot);
  inked(g, smoothPath(rotPts([[-250, -6], [-300, -54], [-322, -60], [-300, 0], [-322, 60], [-300, 54], [-250, 6]], -255, 0, sway), true, 0.3), '#15181c', st);
  inked(g, smoothPath([[10, -60], [-10, -180], [-24, -184], [-60, -64]], true, 0.3), '#15181c', st);
  const body = smoothPath([[300, 8], [270, -36], [140, -66], [0, -64], [-150, -40], [-256, -8], [-256, 8], [-150, 34], [0, 60], [150, 58], [270, 34]], true, 0.4); inked(g, body, '#15181c', st);
  if (st.mode === 'cartoon') { g.save(); g.clip(body); g.fillStyle = '#f2f4f5'; g.beginPath(); g.ellipse(170, -30, 34, 13, -0.1, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(290, 22); g.bezierCurveTo(200, 46, 60, 62, -60, 48); g.bezierCurveTo(40, 40, 160, 30, 290, 22); g.fill(); g.fillStyle = '#8f979d'; g.beginPath(); g.ellipse(-50, -52, 50, 10, 0.1, 0, Math.PI * 2); g.fill(); g.restore(); g.save(); g.strokeStyle = st.line; g.lineWidth = st.lw; g.stroke(body); g.restore(); }
  inked(g, smoothPath([[150, 44], [110, 104], [90, 110], [100, 56]], true, 0.4), '#15181c', st);
  g.restore();
}

// ---------- generic dispatcher ----------
export const CREATURES = { shark, whale, spermWhale, squid, orca, fish, jelly };
export function creature(g, name, x, y, s, o) { (CREATURES[name] || shark)(g, x, y, s, o); }
