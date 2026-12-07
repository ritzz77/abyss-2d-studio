// engine/env2d.js — reusable Abyss environments: open water with light rays, outlined seabed, kelp, rocks, bubbles,
// marine snow, the charcoal starfield, black voids and soft spotlights. Colours come from mood(); outlines from ink2d.
import { E, V, S, mood, layer, clamp, lerp, rng, noise, alpha, shade, mix, linGrad, radGrad, glow, circle, ring } from './core.js';
import { inkStyle, inked, inkSeg, inkEllipse, smoothPath, polyPath, detail } from './ink2d.js';
import * as FX from './fx2d.js';

// full-stage vertical gradient (works under any camera)
export function gradientBg(g, colors) { g.fillStyle = linGrad(g, 0, -E.H * 0.2, 0, E.H * 1.2, colors); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); }

// open water: gradient, light rays from the surface, haze, drifting particles. depth 0 (surface) .. 1 (deep) darkens it.
export function ocean(g, t, cam = {}, o = {}) {
  const M = mood(o.mood || 'shallow'), depth = o.depth ?? 0, rays = o.rays ?? 1;
  layer(g, cam, 0.08, (g) => {
    gradientBg(g, M.sky.map((c) => shade(c, -depth * 0.55)));
    if (rays > 0) {
      const src = [E.W * (o.sunX ?? 0.38), -E.H * 0.35];
      FX.godRays(g, src[0], src[1], { count: o.rayCount ?? 9, angle: Math.PI / 2 + 0.12, spread: 1.15, len: E.H * 1.9, color: M.key, a: 0.075 * rays * (1 - depth * 0.8), t, width: 0.045 });
      FX.godRays(g, src[0] + 260, src[1], { count: 5, angle: Math.PI / 2 + 0.02, spread: 0.7, len: E.H * 1.6, color: M.key, a: 0.05 * rays * (1 - depth * 0.8), t: t + 3, width: 0.03 });
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, 0, -E.H * 0.1, 0, E.H * 0.45, [alpha(M.key, 0.12 * rays * (1 - depth)), alpha(M.key, 0)]); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 1.45); g.restore();
    }
  });
  if (o.snow !== false) layer(g, cam, 0.3, (g) => FX.dust(g, t, { count: o.snowCount ?? 70, color: mix(M.key, '#ffffff', 0.4), size: 1.6, speed: -6, a: 0.35 * (1 - depth * 0.3), seed: 21 }));
  return { M };
}
// floating particles in front of everything (call last, depth > 1 for parallax)
export function marineSnow(g, t, cam = {}, o = {}) { const M = mood(o.mood || 'shallow'); layer(g, cam, o.depth ?? 1.3, (g) => FX.dust(g, t, { count: o.count ?? 26, color: mix(M.key, '#ffffff', 0.5), size: o.size ?? 2.4, speed: -9, a: o.a ?? 0.45, seed: o.seed ?? 77 })); }

// outlined sandy seabed: wavy top edge, darker speckles, a few outlined stones. Returns the ground line function y(x).
export function seabed(g, o = {}) {
  const M = mood(o.mood || 'shallow'), { y = E.H * V(0.82, 0.78), amp = 22, seed = 5, color = M.floor, stones = 5 } = o; const st = inkStyle();
  const gy = (x) => y + noise(x * 0.0025, seed) * amp + noise(x * 0.011, seed + 4) * amp * 0.25;
  const pts = []; for (let x = -E.W * 0.6; x <= E.W * 1.6; x += 40) pts.push([x, gy(x)]); pts.push([E.W * 1.6, E.H * 2], [-E.W * 0.6, E.H * 2]);
  const p = polyPath(pts, true); inked(g, p, color, st);
  g.save(); g.clip(p); g.fillStyle = linGrad(g, 0, y - amp, 0, E.H * 1.05, [alpha(shade(color, 0.08), 0), alpha(shade(color, -0.35), 0.75)]); g.fillRect(-E.W, y - amp * 2, E.W * 3, E.H);
  const R = rng(seed + 2); for (let i = 0; i < 70; i++) { const x = -E.W * 0.5 + R() * E.W * 2, yy = gy(x) + 12 + R() * (E.H - y); circle(g, x, yy, 1.5 + R() * 2.5, alpha(shade(color, -0.3), 0.5)); }
  g.restore(); g.save(); g.strokeStyle = st.line; g.lineWidth = st.lw; g.beginPath(); pts.slice(0, -2).forEach(([x, yy], i) => (i ? g.lineTo(x, yy) : g.moveTo(x, yy))); g.stroke(); g.restore();
  const R2 = rng(seed + 7); for (let i = 0; i < stones; i++) { const x = -E.W * 0.1 + R2() * E.W * 1.2; rock(g, x, gy(x) + 6, 40 + R2() * 70, 18 + R2() * 26, { color: o.stoneColor || mix(color, '#7a6f66', 0.6), seed: seed + i }); }
  return gy;
}
export function rock(g, x, y, w, h, o = {}) {
  const { color = '#7c736a', seed = 1 } = o; const R = rng(seed), pts = [];
  for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([x - w / 2 + u * w, y - Math.sin(u * Math.PI) * h * (0.7 + R() * 0.5)]); }
  pts.push([x + w / 2, y + 6], [x - w / 2, y + 6]); inked(g, smoothPath(pts, true, 0.3), color, inkStyle());
}
// swaying kelp stalk with alternating outlined leaves (x,y = root on the seabed)
export function kelp(g, x, y, h, t, o = {}) {
  const M = mood(o.mood || 'shallow'), { color = M.life, seed = 1, leaves = 9, sway = 1, w = 7 } = o; const st = inkStyle({ lwK: 0.7 });
  const pts = []; const n = 14;
  for (let i = 0; i <= n; i++) { const u = i / n; pts.push([x + Math.sin(t * 0.9 + seed + u * 2.4) * 26 * u * sway + noise(u * 3, seed) * 18 * u, y - u * h]); }
  inkSeg(g, pts, w, color, st);
  for (let i = 1; i <= leaves; i++) {
    const u = 0.12 + (i / leaves) * 0.86, k = Math.round(u * n), p = pts[Math.min(n, k)], side = i % 2 ? 1 : -1, len = 20 + 14 * Math.sin(u * Math.PI);
    const ang = -Math.PI / 2 + side * (0.85 + Math.sin(t * 1.3 + i) * 0.12);
    g.save(); g.translate(p[0], p[1]); g.rotate(ang + Math.PI / 2); inkEllipse(g, 0, -len * 0.55, len * 0.32, len * 0.6, 0, shade(color, i % 3 ? 0.05 : -0.08), st); g.restore();
  }
}
// rising outlined bubbles from a point (regulator, mouth, crack). t = shot time.
export function bubbles(g, x, y, t, o = {}) {
  const { count = 14, rise = 120, spread = 18, size = 6, color = '#dff8ff', seed = 3, life = 3 } = o; const R = rng(seed);
  for (let i = 0; i < count; i++) {
    const ph = ((t / life) + R()) % 1, s = size * (0.5 + R() * 0.9), yy = y - ph * rise * life * (0.7 + R() * 0.5), xx = x + Math.sin(t * 3 + i * 2.1) * spread * ph + (R() - 0.5) * spread;
    const a = Math.min(1, (1 - ph) * 3) * Math.min(1, ph * 12); if (a <= 0) continue;
    ring(g, xx, yy, s, Math.max(1.4, s * 0.28), alpha(color, 0.85 * a)); circle(g, xx - s * 0.35, yy - s * 0.35, s * 0.22, alpha('#ffffff', 0.8 * a));
  }
}
// near-black void with optional soft spotlight pool (the "dark diagram" and "inside the mouth" look)
export function voidBg(g, o = {}) { const M = mood(o.mood || 'black'); gradientBg(g, M.sky); if (o.vignette !== false) { g.fillStyle = radGrad(g, E.W / 2, E.H / 2, E.H * 0.2, E.H * 1.0, [alpha('#000', 0), alpha('#000', 0.55)]); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); } }
export function spotlight(g, x, y, rx, ry, o = {}) {
  const { color = '#e8fff8', a = 0.95, soft = 0.55, rot = 0 } = o;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(1, ry / rx);
  glow(g, 0, 0, rx * 1.9, color, 0.18 * a);
  g.fillStyle = radGrad(g, 0, 0, rx * (1 - soft), rx, [alpha(color, a), alpha(color, 0)]); g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill();
  g.restore();
}

// ---------- space ----------
// charcoal starfield (never pure black): soft white stars of varying sizes, a few with glows and cross sparkles
export function starfield(g, t, o = {}) {
  const { seed = 5, count = 220, area = [-E.W * 0.2, -E.H * 0.2, E.W * 1.4, E.H * 1.4], color = '#ffffff', big = 10, twinkle = 1 } = o; const R = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = area[0] + R() * area[2], y = area[1] + R() * area[3], s = R(), r = 0.7 + s * s * 2.4, tw = 0.65 + 0.35 * Math.sin(t * (1 + R() * 2) + i) * twinkle;
    circle(g, x, y, r, alpha(color, (0.35 + s * 0.6) * tw));
  }
  const B = rng(seed + 50); for (let i = 0; i < big; i++) { const x = area[0] + B() * area[2], y = area[1] + B() * area[3], r = 2.5 + B() * 2.5; glow(g, x, y, r * 7, color, 0.25); circle(g, x, y, r, color); if (B() < 0.5) FX.sparkle(g, x, y, r * 4.5, color, 0.6 + 0.3 * Math.sin(t * 2 + i)); }
}
// deep space backdrop: charcoal gradient + parallax starfields + faint coloured haze patches
export function space(g, t, cam = {}, o = {}) {
  const M = mood(o.mood || 'space');
  layer(g, cam, 0.03, (g) => { gradientBg(g, M.sky); if (o.haze !== false) { const R = rng(o.seed ?? 9); for (let i = 0; i < 3; i++) glow(g, R() * E.W, R() * E.H, E.H * (0.4 + R() * 0.4), i % 2 ? M.glow : M.rim, 0.06); } starfield(g, t, { seed: (o.seed ?? 9) + 1, count: 260, big: 0 }); });
  layer(g, cam, 0.12, (g) => starfield(g, t, { seed: (o.seed ?? 9) + 2, count: 60, big: 8 }));
  return { M };
}

// above/below-water split view: pale sky band on top, a wavy waterline at y, the water body below (ship history scenes, surfacing)
export function surfaceSplit(g, t, o = {}) {
  const M = mood(o.mood || 'shallow'), { y = E.H * 0.34, sky = ['#d9d3c2', '#b9b4a6'], amp = 6, depth = 0.2 } = o;
  gradientBg(g, M.sky.map((c) => shade(c, -depth * 0.5)));
  g.fillStyle = linGrad(g, 0, -E.H * 0.2, 0, y, sky); g.beginPath(); g.moveTo(-E.W, -E.H); g.lineTo(E.W * 2, -E.H);
  for (let x = E.W * 2; x >= -E.W; x -= 30) g.lineTo(x, y + Math.sin(x * 0.012 + t * 1.6) * amp); g.closePath(); g.fill();
  g.strokeStyle = alpha('#ffffff', 0.55); g.lineWidth = 3; g.beginPath(); for (let x = -E.W; x <= E.W * 2; x += 30) g.lineTo(x, y + Math.sin(x * 0.012 + t * 1.6) * amp); g.stroke();
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, 0, y, 0, y + E.H * 0.4, [alpha(M.key, 0.12), alpha(M.key, 0)]); g.fillRect(-E.W, y, E.W * 3, E.H * 0.4); g.restore();
  return { M, y };
}
