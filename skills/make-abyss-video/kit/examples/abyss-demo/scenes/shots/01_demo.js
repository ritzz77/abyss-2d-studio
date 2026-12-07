// shots/01_demo.js — one shot per building block of the Abyss look (use these as API patterns, not as finished pictures).
import { E, V, S, registerShot, mood, layer, toScreen, ease, prog, clamp, lerp, alpha, shade } from '/engine/core.js';
import { drawSuit, swimPose, floatPose, suitMouth, POSES } from '/engine/suit2d.js';
import { shark, whale, planet, blackHole, school } from '/engine/creatures2d.js';
import { ocean, voidBg, bubbles, marineSnow, space, spotlight } from '/engine/env2d.js';
import * as HUD from '/engine/hud2d.js';
import { seabedSet } from '../sets/seabed.js';
import { YOU_DIVER, YOU_ASTRO } from '../cast.js';

// s001 — establishing: lobster diver over the seabed, depth counter ticks 12 -> 14 m, globe pops in with the place name
const cam1 = (t, info) => ({ z: 1 + 0.05 * ease.inOut(t / info.dur), x: 18 * t });
registerShot('s001', {
  draw(g, t, info) {
    const cam = cam1(t, info);
    seabedSet(g, t, cam);
    layer(g, cam, 1, (g) => drawSuit(g, { ...YOU_DIVER, x: 500 + 40 * t, y: 600 + Math.sin(t * 1.4) * 6, s: 0.9, center: true, rot: Math.PI / 2 - 0.05, pose: swimPose(t) }));
    marineSnow(g, t, cam);
  },
  hud(g, t, info) {                                                     // HUD sits above the grade so it stays crisp white
    HUD.counterBadge(g, t, { value: HUD.count(t, 12, 14, 0.3, info.dur - 0.8) });
    HUD.globeInset(g, t, { start: HUD.wordAt(info, 'Cape', 1.5), label: 'CAPE COD' });
  },
});

// s002 — dark diagram: the diver as a flat silhouette in a black void, bubbles, one callout on the regulator
const diver2 = (t) => ({ ...YOU_DIVER, x: E.W * 0.36, y: E.H * 0.56, s: 1.6, center: true, rot: Math.PI / 2, pose: swimPose(t * 0.4, { kick: 6 }), mode: 'silhouette', color: mood('black').sil });
const cam2 = (t, info) => ({ z: 1.02 + 0.03 * ease.inOut(t / info.dur), x: -10 * t });
registerShot('s002', {
  draw(g, t, info) {
    voidBg(g, { mood: 'black' });
    layer(g, cam2(t, info), 1, (g) => { const o = diver2(t); drawSuit(g, o); const m = suitMouth(o); bubbles(g, m[0] + 10, m[1] - 8, t, { count: 16, size: 8, color: '#c9e7ee', rise: 80 }); });
  },
  hud(g, t, info) { const m = toScreen(cam2(t, info), 1, suitMouth(diver2(t))); HUD.infoCallout(g, t, { at: m, box: [m[0] + 130, m[1] + 20], title: 'REGULATOR', body: 'Still in your mouth. Still feeding you air.', start: 0.5 }); },
});

// s003 — the wrong guess: a shark silhouette fades out of the dark, "SHARK?" then "TEETH" gets crossed out
registerShot('s003', { draw(g, t, info) {
  const M = mood('black');
  voidBg(g, { mood: 'black' });
  const a = ease.inOut(prog(t, 0.1, 1.6));
  shark(g, E.W * 0.56 - 30 * t, E.H * 0.6, 1.25, { t, facing: -1, mode: 'silhouette', color: M.sil, alpha: a * 0.85 });
}, hud(g, t) {
  HUD.tag(g, t, { x: E.W * 0.5, y: E.H * 0.24, str: 'SHARK?', start: 0.7 });
  HUD.tag(g, t, { x: E.W * 0.42, y: E.H * 0.36, str: 'TEETH', mark: 'x', start: 1.6, markAt: 2.1 });
} });

// s004 — scale: a humpback in open water with a tiny diver for size, size bar draws on
registerShot('s004', { draw(g, t, info) {
  const cam = { z: 1.04 - 0.04 * ease.inOut(t / info.dur), x: -12 * t };
  ocean(g, t, cam, { mood: 'shallow', depth: 0.35 });
  layer(g, cam, 0.6, (g) => school(g, t, { x: E.W * 0.75, y: E.H * 0.2, count: 14, s: 0.3, color: shade(mood('shallow').fog, 0.15), mode: 'silhouette', alpha: 0.6 }));
  layer(g, cam, 1, (g) => {
    whale(g, E.W * 0.46 + 16 * t, E.H * 0.5, 1.15, { t });
    drawSuit(g, { ...YOU_DIVER, x: E.W * 0.86, y: E.H * 0.72, s: 0.34, center: true, rot: Math.PI / 2 + Math.PI, facing: -1, pose: swimPose(t, { kick: 8 }) });
  });
  marineSnow(g, t, cam);
}, hud(g, t) { HUD.sizeBar(g, t, { x1: E.W * 0.46 - 600, x2: E.W * 0.46 + 600, y: E.H * 0.9, str: '16 m', start: 0.6 }); } });

// s005 — x-ray: glowing orange diver inside the whale's throat walls, pressure gauge climbing
registerShot('s005', { draw(g, t, info) {
  const cam = { z: 1.06 + 0.04 * ease.inOut(t / info.dur), x: 8 * t };
  layer(g, cam, 0.5, (g) => HUD.xrayGrid(g));
  layer(g, cam, 1, (g) => {
    const sq = 1 - 0.18 * ease.inOut(prog(t, 0.5, info.dur));
    HUD.scanLine(g, [[-200, E.H * 0.24], [500, E.H * (0.5 - 0.22 * sq)], [1100, E.H * (0.5 - 0.2 * sq)], [2100, E.H * 0.42]]);
    HUD.scanLine(g, [[-200, E.H * 0.94], [600, E.H * (0.5 + 0.3 * sq)], [1300, E.H * (0.5 + 0.26 * sq)], [2100, E.H * 0.7]]);
    drawSuit(g, { ...YOU_DIVER, x: E.W * 0.52, y: E.H * 0.52, s: 1.15, center: true, rot: Math.PI / 2 + 0.3 + Math.sin(t) * 0.05, pose: floatPose(t, { base: 'flail', amt: 0.6 }), mode: 'glow', color: S().ui.gold });
  });
}, hud(g, t) { HUD.gauge(g, t, { value: 0.86, start: 0.3, label: 'PRESSURE' }); } });

// s006 — space: astronaut drifting above a ringed gas giant; altitude counter, visor callout, oxygen gauge
const cam6 = (t, info) => ({ z: 1 + 0.04 * ease.inOut(t / info.dur), x: 10 * t });
const astro6 = (t) => ({ ...YOU_ASTRO, x: E.W * 0.36, y: E.H * 0.5 + Math.sin(t * 0.8) * 10, s: 1.25, center: true, rot: -0.35 + Math.sin(t * 0.4) * 0.06, pose: floatPose(t, { base: 'float' }) });
registerShot('s006', {
  draw(g, t, info) {
    const cam = cam6(t, info);
    space(g, t, cam);
    layer(g, cam, 0.3, (g) => planet(g, E.W * 0.8, E.H * 0.98, 420, { base: '#d98a4a', bands: ['#e7a865', '#c8763e', '#f0c08a'], ring: { color: '#d9c08a', tilt: -0.22 }, atmo: '#ffb26b', t, light: [-1, -0.8] }));
    layer(g, cam, 1, (g) => drawSuit(g, astro6(t)));
  },
  hud(g, t, info) {
    const v = toScreen(cam6(t, info), 1, suitMouth(astro6(t)));
    HUD.counterBadge(g, t, { value: HUD.count(t, 2400, 1900, 0.2, info.dur - 0.6), unit: 'KM', label: 'ALTITUDE' });
    HUD.infoCallout(g, t, { at: v, box: [v[0] + 170, v[1] - 150], title: 'VISOR', body: 'Gold film. Without it, this sunlight burns.', start: 0.8 });
    HUD.gauge(g, t, { value: 0.22, from: 0.6, start: 1.2, label: 'OXYGEN' });
  },
});

// s007 — chapter card under a black hole
registerShot('s007', {
  draw(g, t, info) {
    space(g, t, { z: 1 + 0.03 * t });
    blackHole(g, E.W / 2, E.H * 0.36, 95, { t });
  },
  hud(g, t, info) { HUD.chapterCard(g, t, { index: '02', title: 'THE EVENT HORIZON', dur: info.dur, y: E.H * 0.72 }); },
});
