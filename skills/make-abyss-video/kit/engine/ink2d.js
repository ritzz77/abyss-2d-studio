// engine/ink2d.js — the outline toolkit for the Abyss look: every object is a flat fill wrapped in a thick dark outline.
// Three render modes are shared by characters, creatures and props:
//   'cartoon'    flat fill + thick ink outline (lit scenes)
//   'silhouette' one flat colour, faint darker inner lines, no ink (things in the dark, diagrams)
//   'glow'       one bright colour, light edge, soft outer glow (x-ray / scan shots)
import { S, alpha, shade, mix } from './core.js';

export const lineW = (k = 1) => (S().lineW ?? 5) * k;          // outline width in logical units (1080p reference)
export const inkCol = () => S().edge || S().ink;   // outline colour (edge) — dark ink normally, a faint light edge when outlines are off

// ink settings for a mode: { mode, color (silhouette/glow colour), lw (outline width), a (alpha) }
export function inkStyle(o = {}) {
  const mode = o.mode || 'cartoon', base = o.color || '#2a5258';
  if (mode === 'silhouette') return { mode, line: shade(base, -0.38), lw: lineW(o.lwK ?? 0.55), fill: () => base, a: o.alpha ?? 1, glow: 0 };
  if (mode === 'glow') return { mode, line: mix(base, '#ffffff', 0.45), lw: lineW(o.lwK ?? 0.7), fill: () => alpha(base, 0.82), a: o.alpha ?? 1, glow: o.glowSize ?? 28, glowColor: base };
  return { mode, line: o.ink || inkCol(), lw: lineW(o.lwK ?? 1), fill: (c) => c, a: o.alpha ?? 1, glow: 0 };
}
const withGlow = (g, st, fn) => { if (st.glow) { g.save(); g.shadowColor = alpha(st.glowColor, 0.9); g.shadowBlur = st.glow; fn(); g.restore(); } else fn(); };

// filled + outlined Path2D (path in the current transform; lw is in the same units)
export function inked(g, path, fill, st = inkStyle()) {
  g.save(); g.globalAlpha *= st.a; g.lineJoin = 'round'; g.lineCap = 'round';
  withGlow(g, st, () => { g.fillStyle = st.fill(fill); g.fill(path); });
  if (st.lw > 0) { g.strokeStyle = st.line; g.lineWidth = st.lw; g.stroke(path); }
  g.restore();
}
// thick capsule polyline (limbs, kelp stalks, hoses): outline first, then fill on top
export function inkSeg(g, pts, w, fill, st = inkStyle()) {
  if (pts.length < 2) return;
  const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); };
  g.save(); g.globalAlpha *= st.a; g.lineCap = 'round'; g.lineJoin = 'round';
  if (st.lw > 0) { withGlow(g, st, () => { g.strokeStyle = st.line; g.lineWidth = w + st.lw * 2; path(); g.stroke(); }); }
  g.strokeStyle = st.fill(fill); g.lineWidth = w; path(); g.stroke();
  g.restore();
}
export function inkCircle(g, x, y, r, fill, st = inkStyle()) { const p = new Path2D(); p.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2); inked(g, p, fill, st); }
export function inkEllipse(g, x, y, rx, ry, rot, fill, st = inkStyle()) { const p = new Path2D(); p.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, Math.PI * 2); inked(g, p, fill, st); }
export function inkRR(g, x, y, w, h, r, fill, st = inkStyle()) { const p = rrPath(x, y, w, h, r); inked(g, p, fill, st); }
export function inkPoly(g, pts, fill, st = inkStyle(), smooth = false) { inked(g, smooth ? smoothPath(pts, true) : polyPath(pts), fill, st); }

// ---------- path builders ----------
export function rrPath(x, y, w, h, r) { const p = new Path2D(); r = Math.min(r, w / 2, h / 2); p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); return p; }
export function polyPath(pts, closed = true) { const p = new Path2D(); p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); if (closed) p.closePath(); return p; }
// smooth closed (or open) curve through points (Catmull-Rom -> Bézier)
export function smoothPath(pts, closed = true, tension = 0.5) {
  const p = new Path2D(), n = pts.length; if (n < 3) return polyPath(pts, closed);
  const P = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  p.moveTo(P(0)[0], P(0)[1]);
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), k = tension / 3;
    p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]);
  }
  if (closed) p.closePath(); return p;
}
// thin interior detail line (gill slits, pleats, panel seams) in the outline colour
export function detail(g, pts, st = inkStyle(), k = 0.5) {
  if (st.mode === 'glow') return;
  g.save(); g.globalAlpha *= st.a * (st.mode === 'silhouette' ? 0.7 : 1); g.strokeStyle = st.line; g.lineWidth = Math.max(1, st.lw * k / (st.mode === 'silhouette' ? 0.55 : 1)); g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); g.restore();
}
// flat two-tone shading inside a path: clip to the path and fill a band (top highlight or belly shadow)
export function shadeInside(g, path, drawFn, st = inkStyle()) { if (st.mode !== 'cartoon') return; g.save(); g.clip(path); drawFn(g); g.restore(); }
