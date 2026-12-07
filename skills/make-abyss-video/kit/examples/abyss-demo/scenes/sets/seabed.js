// sets/seabed.js — shallow sandy seabed: teal water, light rays, kelp, a rope line down to a lobster trap.
import { E, V, S, mood, layer, alpha, shade, seg, circle } from '/engine/core.js';
import { inkStyle, inkRR, inkEllipse, detail } from '/engine/ink2d.js';
import { ocean, seabed as floor, kelp, marineSnow } from '/engine/env2d.js';

export function trap(g, x, y, o = {}) {
  const { w = 170, h = 104, color = '#e8c24a' } = o; const st = inkStyle({ lwK: 0.8 });
  inkRR(g, x - w / 2, y - h, w, h, 10, alpha(shade(color, -0.6), 0.35), st);
  inkEllipse(g, x + 12, y - h * 0.36, 30, 9, -0.1, '#d2462e', inkStyle({ lwK: 0.5 }));                  // the lobster inside
  g.save(); g.strokeStyle = color; g.lineWidth = 4;
  for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x - w / 2 + (w * i) / 6, y - h + 3); g.lineTo(x - w / 2 + (w * i) / 6, y - 3); g.stroke(); }
  for (let j = 1; j < 4; j++) { g.beginPath(); g.moveTo(x - w / 2 + 3, y - h + (h * j) / 4); g.lineTo(x + w / 2 - 3, y - h + (h * j) / 4); g.stroke(); }
  g.restore();
  g.save(); g.strokeStyle = S().ink; g.lineWidth = 5; g.beginPath(); g.roundRect(x - w / 2, y - h, w, h, 10); g.stroke(); g.strokeStyle = color; g.lineWidth = 4; g.stroke(); g.restore();
}

// draws the whole set; returns { M, gy } (gy(x) = seabed height at x, in character-plane units)
export function seabedSet(g, t, cam, o = {}) {
  const M = mood(o.mood || 'shallow');
  ocean(g, t, cam, { mood: o.mood || 'shallow', depth: o.depth ?? 0 });
  layer(g, cam, 0.45, (g) => {                                         // far kelp, hazed into the water
    for (const [x, h, s] of [[260, 420, 3], [1480, 520, 5], [1720, 380, 6]]) kelp(g, x, E.H * 0.86, h, t, { seed: s, color: shade(M.life, -0.35), w: 5 });
    g.fillStyle = alpha(M.fog, 0.45); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  });
  let gy;
  layer(g, cam, 1, (g) => {
    gy = floor(g, { mood: o.mood || 'shallow', y: E.H * V(0.86, 0.8), seed: 3 });
    seg(g, [[o.trapX ?? 1240, -E.H], [o.trapX ?? 1240, gy(o.trapX ?? 1240) - 104]], 3, alpha('#f3ecd2', 0.85));   // rope from the surface buoy
    trap(g, o.trapX ?? 1240, gy(o.trapX ?? 1240) + 4);
    kelp(g, 70, gy(70) + 8, 640, t, { seed: 2 }); kelp(g, 1640, gy(1640) + 8, 560, t, { seed: 4 }); kelp(g, 1780, gy(1780) + 8, 720, t, { seed: 7 });
  });
  return { M, gy };
}
export { marineSnow };
