// engine/info2d.js — explainer graphics for Abyss videos (most belong in a shot's hud() so they stay crisp):
// fact stacks, brackets, headlines and big words, two-line title cards, pie charts, icon-grid counters, gradient meters, compare bars,
// VU "volume contest" meters, vertical depth rulers, ring timers, stopwatches, split screens, the "YOUR OPTIONS" menu, rubber stamps,
// fake UI popups, inset cards, simple maps, sonar cones, radar scans, lock-on brackets, slice reveals and the end screen.
import { E, V, S, clamp, lerp, prog, ease, rng, noise, alpha, shade, mix, seg, circle, ring, rr, glow, text, measure, FONTS } from './core.js';

const ui = () => S().ui;
const pop = (t, s, d = 0.35) => ease.outBack(prog(t, s, s + d));
const fin = (t, s, d = 0.35) => ease.out(prog(t, s, s + d));
const card = (g, x, y, w, h, o = {}) => { rr(g, x, y, w, h, o.r ?? 6); g.fillStyle = o.fill || ui().card; g.fill(); if (o.line !== false) { g.strokeStyle = o.line || ui().cardLine; g.lineWidth = o.lw ?? 1.5; g.stroke(); } };
const fmt = (v, d = 0) => Number(v).toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
export const countTo = (t, from, to, s = 0, d = 1.2) => lerp(from, to, ease.inOut(prog(t, s, s + d)));

// ---------- text ----------
// red (or white) headline with an underline that draws on: "WHAT DOES IT EAT?", "IT KNOWS WHERE YOU ARE"
export function headline(g, t, o = {}) {
  const { str = '', x = E.W / 2, y = V(90, 260), size = V(40, 50), color = ui().accent, start = 0, underline = true, align = 'center', end = null } = o;
  const a = fin(t, start) * (end == null ? 1 : 1 - fin(t, end - 0.3)); if (a <= 0) return;
  const w = measure(g, str, size, FONTS.ui, 900) + str.length * 2;
  g.save(); g.globalAlpha *= a; text(g, str, x, y, { size, font: FONTS.ui, weight: 900, color, spacing: 2, align });
  if (underline) { const p = fin(t, start + 0.15, 0.4), x0 = align === 'left' ? x : x - w / 2; g.fillStyle = color; g.fillRect(x0, y + size * 0.62, w * p, Math.max(3, size * 0.08)); }
  g.restore();
}
// one huge word that pops: "SQUID." "YES." "IT GRABS."
export function bigWord(g, t, o = {}) {
  const { str = 'YES.', x = E.W / 2, y = E.H * 0.4, size = V(120, 130), color = ui().accent, start = 0, end = null } = o;
  const k = pop(t, start, 0.3) * (end == null ? 1 : 1 - fin(t, end - 0.25, 0.25)); if (k <= 0) return;
  g.save(); g.globalAlpha *= clamp(k); g.translate(x, y); g.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k); text(g, str, 0, 0, { size, font: FONTS.ui, weight: 900, color, spacing: 3 }); g.restore();
}
// black title card: white line + red line ("NO LIGHT." / "SO HOW DOES IT HUNT?")
export function titleCard(g, t, o = {}) {
  const { l1 = '', l2 = '', dur = 3, bg = '#030507', y = E.H / 2 } = o;
  g.fillStyle = bg; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  const a = fin(t, 0.1, 0.4) * clamp((dur - t) / 0.35);
  if (l1) text(g, l1, E.W / 2, y - V(30, 40), { size: V(64, 74), font: FONTS.ui, weight: 900, color: '#ffffff', spacing: 3, alpha: a });
  if (l2) text(g, l2, E.W / 2, y + V(36, 44), { size: V(32, 38), font: FONTS.ui, weight: 900, color: ui().accent, spacing: 2, alpha: a * fin(t, o.l2At ?? 0.6, 0.4) });
}
// stacking fact list (right side): items [{ str, at, red }] appear one under another
export function factStack(g, t, o = {}) {
  const { x = E.W * 0.6, y = E.H * 0.34, w = V(560, 860), items = [], size = V(24, 32), gap = V(16, 20) } = o;
  const h = size * 2;
  items.forEach((it, i) => { const p = fin(t, it.at ?? i * 0.8, 0.35); if (p <= 0) return; const yy = y + i * (h + gap);
    g.save(); g.globalAlpha *= p; g.translate((1 - p) * 30, 0);
    card(g, x, yy, w, h, { fill: it.red ? alpha(ui().accent, 0.22) : ui().card, line: it.red ? alpha(ui().accent, 0.6) : ui().cardLine });
    if (it.red) { g.fillStyle = ui().accent; g.fillRect(x, yy, 5, h); }
    text(g, it.str, x + 22, yy + h / 2 + 1, { size, font: FONTS.ui, weight: 900, color: it.red ? ui().accent : ui().text, align: 'left', spacing: 1.5 }); g.restore(); });
}
// measuring bracket over (or under) a span with a label: "THE HEAD: ~1/3 OF THE WHOLE ANIMAL"
export function bracket(g, t, o = {}) {
  const { x1, x2, y, str = '', start = 0, color = ui().accent, dir = -1, size = V(24, 30), tick = 16 } = o;
  const p = fin(t, start, 0.5); if (p <= 0) return; const mid = (x1 + x2) / 2, half = (x2 - x1) / 2 * p;
  g.save(); g.strokeStyle = color; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath();
  g.moveTo(mid - half, y - dir * tick); g.lineTo(mid - half, y); g.lineTo(mid + half, y); g.lineTo(mid + half, y - dir * tick); g.stroke(); g.restore();
  if (str) text(g, str, mid, y + dir * size * 1.1, { size, font: FONTS.ui, weight: 900, color, spacing: 1.5, alpha: fin(t, start + 0.3, 0.3) });
}
// small dark label pill: "SPERM WHALE", "FOREHEAD?", "2024 STUDY · PROJECT CETI"
export function pill(g, t, o = {}) {
  const { str = '', x = E.W / 2, y = V(70, 200), size = V(20, 26), start = 0, color = ui().text, align = 'center', end = null } = o;
  const a = fin(t, start, 0.3) * (end == null ? 1 : 1 - fin(t, end - 0.3, 0.3)); if (a <= 0) return;
  const w = measure(g, str, size, FONTS.ui, 900) + str.length * 1.6 + size * 1.2, h = size * 1.6, x0 = align === 'left' ? x : x - w / 2;
  g.save(); g.globalAlpha *= a; card(g, x0, y - h / 2, w, h, { fill: alpha('#060b0e', 0.85) }); text(g, str, x0 + w / 2, y + 1, { size, font: FONTS.ui, weight: 900, color, spacing: 1.6 }); g.restore();
}

// ---------- charts ----------
export function pie(g, t, o = {}) {
  const { x = E.W * 0.33, y = E.H * 0.55, r = V(200, 230), slices = [], start = 0, title = '', size = V(22, 28) } = o;
  const p = ease.inOut(prog(t, start, start + 1.0)); if (p <= 0) return; const tot = slices.reduce((s, v) => s + v.v, 0) || 1; let a0 = -Math.PI / 2;
  if (title) text(g, title, x, y - r - V(40, 50), { size, font: FONTS.ui, weight: 900, color: ui().text, spacing: 2 });
  for (const sl of slices) { const a1 = a0 + (sl.v / tot) * Math.PI * 2 * p; g.fillStyle = sl.c; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a0, a1); g.closePath(); g.fill();
    if (sl.label && p > 0.9) { const am = (a0 + a1) / 2, rr2 = sl.v / tot > 0.25 ? r * 0.55 : r * 0.72; text(g, sl.label, x + Math.cos(am) * rr2, y + Math.sin(am) * rr2, { size: size * 0.9, font: FONTS.ui, weight: 900, color: '#fff' }); }
    a0 = a1; }
  ring(g, x, y, r, 3, alpha('#000', 0.35));
}
// grid of icons that counts up (or down to `remain`): population estimates, "≈ 6–7 elephants"
export function iconGrid(g, t, o = {}) {
  const { x = E.W * 0.12, y = E.H * 0.25, cols = 14, rows = 8, cell = [V(52, 60), V(34, 44)], total = cols * rows, show = total, remain = null, start = 0, dur = 1.6, icon = null, color = '#d9e0e3', removeAt = null } = o;
  const n = Math.round(countTo(t, 0, show, start, dur)), keep = remain == null ? n : Math.round(lerp(n, remain, ease.inOut(prog(t, removeAt ?? start + dur, (removeAt ?? start + dur) + 1.2))));
  for (let i = 0; i < Math.min(n, cols * rows); i++) { const cx = x + (i % cols) * cell[0], cy = y + Math.floor(i / cols) * cell[1], dead = i >= keep;
    g.save(); g.globalAlpha *= dead ? 0.14 : 1; if (icon) icon(g, cx, cy, cell); else { g.fillStyle = color; g.beginPath(); g.ellipse(cx + cell[0] * 0.4, cy + cell[1] * 0.4, cell[0] * 0.36, cell[1] * 0.22, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(cx + 2, cy + cell[1] * 0.4); g.lineTo(cx - 8, cy + cell[1] * 0.2); g.lineTo(cx - 8, cy + cell[1] * 0.6); g.fill(); }
    g.restore(); }
}
// big counter box: "~1,100,000 / BEFORE COMMERCIAL WHALING"
export function counterBox(g, t, o = {}) {
  const { x = E.W * 0.8, y = E.H * 0.42, value = 0, prefix = '', suffix = '', sub = '', decimals = 0, start = 0, color = ui().text, size = V(46, 56) } = o;
  const a = fin(t, start); if (a <= 0) return; const str = prefix + fmt(value, decimals) + suffix;
  const w = Math.max(measure(g, str, size, FONTS.hud, 700), measure(g, sub, size * 0.32, FONTS.ui, 900) + sub.length * 1.5) + size * 0.8, h = size * (sub ? 1.75 : 1.3);
  g.save(); g.globalAlpha *= a; card(g, x - w / 2, y - h / 2, w, h); text(g, str, x, y - (sub ? size * 0.18 : 0), { size, font: FONTS.hud, weight: 700, color });
  if (sub) text(g, sub, x, y + size * 0.52, { size: size * 0.3, font: FONTS.ui, weight: 900, color: ui().sub, spacing: 1.5 }); g.restore();
}
// horizontal gradient meter green -> red with a counting number: LOUDEST ANIMAL 0 dB -> 236 dB
export function meterBar(g, t, o = {}) {
  const { x = E.W * 0.2, y = E.H * 0.5, w = E.W * 0.6, h = V(26, 32), value = 1, from = 0, max = 1, start = 0, dur = 1.4, unit = '', sub = '', decimals = 0 } = o;
  const a = fin(t, start, 0.3); if (a <= 0) return; const v = countTo(t, from, value, start + 0.2, dur), p = clamp(v / max);
  g.save(); g.globalAlpha *= a; rr(g, x, y - h / 2, w, h, h / 2); g.fillStyle = alpha('#ffffff', 0.08); g.fill();
  const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, ui().good); gr.addColorStop(0.55, ui().warn || '#f2c94c'); gr.addColorStop(1, ui().accent);
  g.save(); rr(g, x, y - h / 2, Math.max(h, w * p), h, h / 2); g.clip(); g.fillStyle = gr; g.fillRect(x, y - h, w, h * 2); g.restore();
  text(g, `${fmt(v, decimals)}${unit ? ' ' + unit : ''}`, x + w / 2, y + h * 2.1, { size: V(50, 60), font: FONTS.hud, weight: 700, color: '#fff' });
  if (sub) text(g, sub, x + w / 2, y + h * 3.6, { size: V(18, 22), font: FONTS.ui, weight: 800, color: ui().sub }); g.restore();
}
// labelled horizontal bars that grow: speeds, sizes. rows [{ label, value, str, color, at }]
export function compareBars(g, t, o = {}) {
  const { x = E.W * 0.12, y = E.H * 0.7, w = E.W * 0.5, rows = [], max = 1, h = V(16, 22), gap = V(16, 22), size = V(18, 22) } = o;
  rows.forEach((r, i) => { const p = ease.out(prog(t, r.at ?? i * 0.5, (r.at ?? i * 0.5) + 0.9)); if (p <= 0) return; const yy = y + i * (h + gap);
    text(g, r.label, x, yy + h / 2, { size, font: FONTS.ui, weight: 900, color: r.color || ui().text, align: 'left', alpha: clamp(p * 2) });
    const bx = x + V(300, 320); rr(g, bx, yy, w, h, 3); g.fillStyle = alpha('#fff', 0.06); g.fill(); rr(g, bx, yy, Math.max(4, w * clamp(r.value / max) * p), h, 3); g.fillStyle = r.color || '#e8eef0'; g.fill();
    if (r.str) text(g, r.str, bx + w * clamp(r.value / max) * p + 14, yy + h / 2, { size, font: FONTS.ui, weight: 900, color: r.color || ui().text, align: 'left', alpha: p }); });
}
// vertical segmented meters side by side ("VOLUME CONTEST"): cols [{ label, value 0..1, at }]
export function vuMeters(g, t, o = {}) {
  const { x = E.W / 2, y = E.H * 0.8, h = E.H * 0.55, cols = [], segs = 14, w = V(80, 120), gap = V(260, 300), title = '' } = o;
  if (title) text(g, title, x, y - h - V(50, 60), { size: V(28, 34), font: FONTS.ui, weight: 900, color: ui().text, spacing: 2 });
  cols.forEach((c, i) => { const cx = x + (i - (cols.length - 1) / 2) * gap, v = countTo(t, 0, c.value, c.at ?? 0.3, 1.0) + (c.value > 0.9 ? Math.sin(t * 20) * 0.02 : 0), sh = h / segs;
    card(g, cx - w / 2 - 10, y - h - 10, w + 20, h + 20, { fill: alpha('#000', 0.35) });
    for (let k = 0; k < segs; k++) { const on = k < v * segs, col = k / segs > 0.85 ? ui().accent : k / segs > 0.65 ? (ui().warn || '#f2c94c') : ui().good; rr(g, cx - w / 2, y - (k + 1) * sh + 3, w, sh - 6, 2); g.fillStyle = on ? col : alpha('#fff', 0.06); g.fill(); }
    text(g, c.label, cx, y + V(40, 46), { size: V(18, 22), font: FONTS.ui, weight: 900, color: ui().sub, spacing: 1.5 });
    if (c.str && v > c.value * 0.95) text(g, c.str, cx + w / 2 + V(60, 50), y - h + 20, { size: V(22, 26), font: FONTS.hud, weight: 700, color: '#fff' }); });
}

// ---------- dive tools ----------
// vertical depth ruler on the right with a moving marker: value in metres, max = bottom of the ruler
export function depthRuler(g, t, o = {}) {
  const { x = E.W - V(150, 120), y1 = V(90, 220), y2 = E.H - V(90, 260), max = 2500, value = 0, ticks = 500, unit = 'm', start = 0 } = o;
  const a = fin(t, start); if (a <= 0) return; g.save(); g.globalAlpha *= a;
  seg(g, [[x, y1], [x, y2]], 2, alpha('#fff', 0.35));
  for (let d = 0; d <= max; d += ticks) { const yy = lerp(y1, y2, d / max); seg(g, [[x - 10, yy], [x, yy]], 2, alpha('#fff', 0.35)); text(g, `${fmt(d)} ${unit}`, x + 14, yy, { size: V(14, 18), font: FONTS.ui, weight: 800, color: alpha('#fff', 0.45), align: 'left' }); }
  const yy = lerp(y1, y2, clamp(value / max));
  g.fillStyle = ui().accent; g.beginPath(); g.moveTo(x - 4, yy); g.lineTo(x - 18, yy - 8); g.lineTo(x - 18, yy + 8); g.closePath(); g.fill();
  text(g, `${fmt(value)}${value >= max ? '+' : ''} ${unit}`, x - 28, yy, { size: V(30, 34), font: FONTS.hud, weight: 700, color: '#fff', align: 'right' }); g.restore();
}
// circular timer: ring fills as minutes pass ("23 MIN") — value/max
export function ringTimer(g, t, o = {}) {
  const { x = V(130, 140), y = E.H - V(140, 330), r = V(62, 72), value = 0, max = 60, label = 'MIN', start = 0, color = ui().accent } = o;
  const a = fin(t, start); if (a <= 0) return; g.save(); g.globalAlpha *= a;
  ring(g, x, y, r, 8, alpha('#fff', 0.1)); g.strokeStyle = color; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(value / max)); g.stroke();
  text(g, fmt(Math.floor(value)), x, y - 6, { size: r * 0.62, font: FONTS.hud, weight: 700, color: '#fff' }); text(g, label, x, y + r * 0.42, { size: r * 0.2, font: FONTS.ui, weight: 900, color: ui().sub, spacing: 1.5 }); g.restore();
}
// digital stopwatch box "0:56" (turns red past `warnAt` seconds)
export function stopwatch(g, t, o = {}) {
  const { x = E.W - V(170, 160), y = V(80, 220), sec = 0, warnAt = 45, start = 0 } = o; const a = fin(t, start); if (a <= 0) return;
  const str = `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`, w = V(150, 170), h = V(70, 80);
  g.save(); g.globalAlpha *= a; card(g, x - w / 2, y - h / 2, w, h, { fill: alpha('#05090b', 0.88) }); text(g, str, x, y + 2, { size: h * 0.62, font: FONTS.hud, weight: 700, color: sec >= warnAt ? ui().accent : '#fff' }); g.restore();
}

// ---------- layout ----------
// side-by-side panels: panels [fn(g, w, h, i)], labels optional. Each panel is drawn in its own local space (0..w, 0..h), clipped.
export function splitScreen(g, t, panels, o = {}) {
  const { gap = 4, labels = [], at = [], labelColor = ui().text } = o; const n = panels.length, w = (E.W - gap * (n - 1)) / n;
  panels.forEach((fn, i) => { const p = fin(t, at[i] ?? 0, 0.4); if (p <= 0) return; const x0 = i * (w + gap);
    g.save(); g.beginPath(); g.rect(x0, 0, w, E.H); g.clip(); g.translate(x0, 0); g.globalAlpha *= p; fn(g, w, E.H, i);
    if (labels[i]) text(g, labels[i], w / 2, V(60, 140), { size: V(24, 30), font: FONTS.ui, weight: 900, color: labelColor, spacing: 2 }); g.restore(); });
  g.fillStyle = '#05080a'; for (let i = 1; i < n; i++) g.fillRect(i * (w + gap) - gap, 0, gap, E.H);
}
// framed inset card with any drawing inside (tooth vs hand, a map, a close-up)
export function insetCard(g, t, o = {}) {
  const { x = E.W * 0.7, y = E.H * 0.55, w = V(300, 420), h = V(300, 420), start = 0, label = '', draw = null, labelColor = ui().accent } = o;
  const k = pop(t, start, 0.4); if (k <= 0) return; g.save(); g.globalAlpha *= clamp(k); g.translate(x + w / 2, y + h / 2); g.scale(k, k); g.translate(-w / 2, -h / 2);
  card(g, 0, 0, w, h, { fill: alpha('#081014', 0.92) }); g.save(); rr(g, 0, 0, w, h, 6); g.clip(); if (draw) draw(g, w, h); g.restore();
  if (label) text(g, label, w / 2, h - V(24, 30), { size: V(20, 26), font: FONTS.ui, weight: 900, color: labelColor, spacing: 1.5 }); g.restore();
}

// ---------- interactive / humour ----------
// "YOUR OPTIONS" menu: items, active index (highlighted), struck = indices crossed out
export function optionsMenu(g, t, o = {}) {
  const { title = 'YOUR OPTIONS', items = [], active = -1, struck = [], x = E.W / 2, y = E.H * 0.3, size = V(30, 36), start = 0, gap = V(64, 80), w = V(620, 900) } = o;
  const a = fin(t, start); if (a <= 0) return; g.save(); g.globalAlpha *= a;
  text(g, title, x, y, { size: size * 1.1, font: FONTS.ui, weight: 900, color: '#fff', spacing: 3 });
  items.forEach((it, i) => { const yy = y + gap * (i + 1.2), p = fin(t, start + 0.15 + i * 0.15, 0.3), on = i === active, gone = struck.includes(i);
    g.save(); g.globalAlpha *= p * (gone ? 0.45 : 1);
    if (on) { rr(g, x - w / 2, yy - size * 0.8, w, size * 1.6, 8); g.fillStyle = alpha(ui().accent, 0.18); g.fill(); g.strokeStyle = ui().accent; g.lineWidth = 2.5; g.stroke(); }
    const str = `${i + 1}. ${it}`; text(g, str, x, yy, { size, font: FONTS.ui, weight: 900, color: gone ? ui().accent : on ? '#fff' : ui().text, spacing: 1.5 });
    if (gone) { const sw = measure(g, str, size, FONTS.ui, 900) + str.length * 1.5; g.fillStyle = ui().accent; g.fillRect(x - sw / 2, yy - 2, sw, 4); }
    g.restore(); });
  g.restore();
}
// rubber stamp that slams in: "NEVER PROVEN", "STOPPED", "MONSTER?", "CANCEL"
export function stamp(g, t, o = {}) {
  const { str = 'NEVER PROVEN', x = E.W / 2, y = E.H * 0.7, rot = -0.12, color = ui().accent, start = 0, size = V(40, 48) } = o;
  const p = prog(t, start, start + 0.22); if (p <= 0) return; const s = lerp(2.2, 1, ease.in(p)), w = measure(g, str, size, FONTS.ui, 900) + str.length * 2 + size * 0.9, h = size * 1.5;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.globalAlpha *= clamp(p * 1.5) * 0.92;
  g.strokeStyle = color; g.lineWidth = 5; rr(g, -w / 2, -h / 2, w, h, 6); g.stroke(); text(g, str, 0, 2, { size, font: FONTS.ui, weight: 900, color, spacing: 2.5 });
  g.restore();
}
// fake app dialog with a progress bar: "TRANSLATING WHALE…"
export function popupUI(g, t, o = {}) {
  const { title = 'TRANSLATING…', body = '', x = E.W * 0.62, y = E.H * 0.4, w = V(460, 700), start = 0, dur = 2.5, done = null } = o;
  const k = pop(t, start, 0.3); if (k <= 0) return; const h = V(130, 170), p = ease.inOut(prog(t, start + 0.3, start + dur));
  g.save(); g.globalAlpha *= clamp(k); g.translate(x, y); g.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k);
  card(g, -w / 2, -h / 2, w, h, { fill: alpha('#0d1a20', 0.95), line: alpha('#fff', 0.25), r: 10 });
  text(g, title, 0, -h / 2 + 30, { size: V(20, 24), font: FONTS.ui, weight: 900, color: '#fff', spacing: 1.5 });
  rr(g, -w / 2 + 30, -6, w - 60, 14, 7); g.fillStyle = alpha('#fff', 0.1); g.fill(); rr(g, -w / 2 + 30, -6, Math.max(14, (w - 60) * p), 14, 7); g.fillStyle = ui().blueprint; g.fill();
  const msg = p >= 1 && done ? done : body; if (msg) text(g, msg, 0, h / 2 - 32, { size: V(18, 22), font: FONTS.ui, weight: 700, color: ui().text });
  g.restore();
}
// end screen: "THANKS FOR WATCHING", a question bubble and a dashed "WATCH NEXT" box for YouTube's end-screen element
export function endScreen(g, t, o = {}) {
  const { title = 'THANKS FOR WATCHING', question = '', watchNext = 'WATCH NEXT' } = o; const a = fin(t, 0.2, 0.5);
  text(g, title, V(130, 80), E.H * V(0.42, 0.3), { size: V(40, 46), font: FONTS.ui, weight: 900, color: '#fff', align: 'left', spacing: 2, alpha: a });
  if (question) { const p = fin(t, 1.2, 0.4), w = measure(g, question, V(22, 26), FONTS.ui, 800) + 44; g.save(); g.globalAlpha *= p; card(g, V(130, 80), E.H * V(0.42, 0.3) + V(50, 60), w, V(52, 60), { fill: alpha('#1b2a30', 0.9), r: 10 }); text(g, question, V(130, 80) + 22, E.H * V(0.42, 0.3) + V(76, 90), { size: V(22, 26), font: FONTS.ui, weight: 800, color: ui().text, align: 'left' }); g.restore(); }
  if (watchNext) { const p = fin(t, 2.0, 0.4), bw = V(560, 820), bh = bw * 9 / 16, bx = V(E.W - 560 - 130, 130), by = V(E.H * 0.42 - 20, E.H * 0.55); g.save(); g.globalAlpha *= p; g.setLineDash([10, 8]); g.strokeStyle = alpha('#fff', 0.45); g.lineWidth = 2; g.strokeRect(bx, by, bw, bh); g.setLineDash([]); text(g, watchNext, bx + bw / 2, by + bh + V(34, 40), { size: V(22, 26), font: FONTS.ui, weight: 900, color: ui().accent, spacing: 2 }); g.restore(); }
}

// ---------- maps ----------
// simple stylised map: islands are [[x,y]...] polygons (logical units) or generated; one highlighted with ring + label + optional counter
export function mapView(g, t, o = {}) {
  const { islands = null, highlight = 0, label = '', start = 0, seed = 8, land = '#3c5a3a', hi = ui().accent, x = E.W / 2, y = E.H / 2 } = o;
  const isl = islands || genIslands(seed, x, y);
  isl.forEach((pts, i) => { const on = i === highlight; g.fillStyle = on ? hi : land; g.beginPath(); pts.forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath(); g.fill(); });
  const c = centroid(isl[highlight] || isl[0]), p = pop(t, start, 0.5);
  if (p > 0) { ring(g, c[0], c[1], V(70, 80) * p, 3, alpha(hi, 0.9)); ring(g, c[0], c[1], V(70, 80) * (1 + ((t * 0.6) % 1) * 0.5), 2, alpha(hi, 0.5 * (1 - ((t * 0.6) % 1)))); if (label) text(g, label, c[0] + V(110, 100), c[1], { size: V(30, 36), font: FONTS.ui, weight: 900, color: '#fff', align: 'left', spacing: 2, alpha: clamp(p) }); }
  return c;
}
function genIslands(seed, cx, cy) { const R = rng(seed), out = []; const spots = [[0, 0, 1], [-0.25, -0.33, 0.7], [0.18, 0.38, 0.8], [-0.12, 0.2, 0.5], [0.3, -0.25, 0.6]];
  for (const [dx, dy, s] of spots) { const x = cx + dx * E.W * 0.6, y = cy + dy * E.H, r = V(60, 70) * s, pts = []; for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2, rr2 = r * (0.7 + R() * 0.5); pts.push([x + Math.cos(a) * rr2 * 0.6, y + Math.sin(a) * rr2 * 1.2]); } out.push(pts); } return out; }
function centroid(pts) { let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; } return [x / pts.length, y / pts.length]; }

// ---------- sonar ----------
// cone of sound from a point (x, y) along angle: arcs travel outward
export function sonarCone(g, t, o = {}) {
  const { x, y, angle = 0, spread = 0.38, len = E.W * 0.6, start = 0, color = '#bfe9f0' } = o; const p = ease.out(prog(t, start, start + 0.8)); if (p <= 0) return;
  g.save(); g.translate(x, y); g.rotate(angle); const L = len * p, gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, alpha(color, 0.35)); gr.addColorStop(1, alpha(color, 0));
  g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, L, -spread, spread); g.closePath(); g.fill();
  for (let k = 0; k < 5; k++) { const r = ((t * 260 + k * L / 5) % L); g.strokeStyle = alpha(color, 0.5 * (1 - r / L)); g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, r, -spread, spread); g.stroke(); }
  g.restore();
}
// green radar / echolocation view with labelled targets [{x, y, label, w, h, you}] — draws its own dark background
export function radarScan(g, t, o = {}) {
  const { targets = [], color = '#46e07a', start = 0, horizon = E.H * 0.42 } = o;
  g.fillStyle = '#020604'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  g.strokeStyle = alpha(color, 0.12); g.lineWidth = 1.5;
  for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(E.W / 2 + i * 40, horizon); g.lineTo(E.W / 2 + i * 260, E.H * 1.2); g.stroke(); }
  for (let k = 0; k < 10; k++) { const yy = horizon + Math.pow(k / 10, 1.8) * E.H; g.beginPath(); g.moveTo(-E.W, yy); g.lineTo(E.W * 2, yy); g.stroke(); }
  const sw = ((t - start) * 0.5) % 1; seg(g, [[E.W * -0.1 + sw * E.W * 1.2, horizon], [E.W * -0.3 + sw * E.W * 1.6, E.H * 1.1]], 3, alpha(color, 0.55));
  targets.forEach((tg, i) => { const p = fin(t, tg.at ?? start + 0.3 + i * 0.3, 0.3); if (p <= 0) return; const c = tg.you ? ui().accent : color;
    g.save(); g.globalAlpha *= p; glow(g, tg.x, tg.y, (tg.w || 80), c, 0.35); g.fillStyle = c; g.beginPath(); g.ellipse(tg.x, tg.y, (tg.w || 80) / 2, (tg.h || 22) / 2, 0, 0, Math.PI * 2); g.fill();
    text(g, tg.label || '', tg.x, tg.y - (tg.h || 22) - 14, { size: V(18, 22), font: FONTS.ui, weight: 900, color: c, spacing: 1.5 }); g.restore(); });
}
// red lock-on corner brackets + readout ("LOCKED", "TRACKING 00:04")
export function lockOn(g, t, o = {}) {
  const { x, y, w = 160, h = 90, label = 'LOCKED', start = 0, color = ui().accent, readout = null } = o; const p = ease.out(prog(t, start, start + 0.35)); if (p <= 0) return;
  const s = lerp(1.8, 1, p), hw = w / 2 * s, hh = h / 2 * s, c = 22; g.save(); g.globalAlpha *= clamp(p * 1.4); g.strokeStyle = color; g.lineWidth = 3;
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(x + sx * hw, y + sy * (hh - c)); g.lineTo(x + sx * hw, y + sy * hh); g.lineTo(x + sx * (hw - c), y + sy * hh); g.stroke(); }
  text(g, label, x, y - hh - 16, { size: V(16, 20), font: FONTS.ui, weight: 900, color, spacing: 2 });
  if (readout) text(g, readout, E.W - V(60, 50), E.H - V(50, 260), { size: V(16, 20), font: FONTS.ui, weight: 900, color: '#46e07a', align: 'right', spacing: 1.5 }); g.restore();
}
// slice reveal: a scan line sweeps from x1 to x2; left of it draws `inside(g)`, right of it `outside(g)` (anatomy cutaways)
export function sliceReveal(g, t, o = {}) {
  const { x1 = 0, x2 = E.W, start = 0, dur = 1.6, outside, inside, color = ui().blueprint } = o; const xs = lerp(x1, x2, ease.inOut(prog(t, start, start + dur)));
  if (outside) { g.save(); g.beginPath(); g.rect(xs, -E.H, E.W * 3, E.H * 3); g.clip(); outside(g); g.restore(); }
  if (inside) { g.save(); g.beginPath(); g.rect(-E.W, -E.H, xs + E.W, E.H * 3); g.clip(); inside(g); g.restore(); }
  if (xs > x1 && xs < x2) { glow(g, xs, E.H / 2, E.H * 0.5, color, 0.12); seg(g, [[xs, -10], [xs, E.H + 10]], 4, alpha(color, 0.9)); }
}
