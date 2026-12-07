// shots/02_v02.js — v0.2 building blocks: footage, comparisons, info graphics, dive tools, sonar, maps, cutaways, history,
// paper props, stamps, the options menu, humour beats, title cards and the end screen. API patterns, not finished pictures.
import { E, V, S, registerShot, mood, layer, toScreen, ease, prog, clamp, lerp, alpha, shade } from '/engine/core.js';
import { drawSuit, swimPose, floatPose, POSES } from '/engine/suit2d.js';
import { spermWhale, squid, orca, shark } from '/engine/creatures2d.js';
import { ocean, voidBg, bubbles, marineSnow, surfaceSplit, spotlight } from '/engine/env2d.js';
import * as HUD from '/engine/hud2d.js';
import * as INFO from '/engine/info2d.js';
import * as P from '/engine/props2d.js';
import { YOU_DIVER } from '../cast.js';

const deep = (g, t, cam) => ocean(g, t, cam, { mood: 'deep', depth: 0.2, rays: 0.6 });

// s008 is a footage shot: no scene file — shots.json "footage" + tools/footage.py prepare is all it needs.

// s009 — scale: sperm whale, head bracket, a city bus underneath for size
registerShot('s009', { draw(g, t, info) { const cam = { z: 1 + 0.03 * t / info.dur, x: 6 * t }; deep(g, t, cam);
  layer(g, cam, 1, (g) => { spermWhale(g, E.W * 0.47, E.H * 0.42, 1.05, { t }); P.bus(g, E.W * 0.47, E.H * 0.9, 0.95, {}); }); marineSnow(g, t, cam); },
  hud(g, t) { INFO.bracket(g, t, { x1: E.W * 0.47 + 120, x2: E.W * 0.47 + 530, y: E.H * 0.2, str: 'THE HEAD: ~1/3 OF THE WHOLE ANIMAL', start: 0.5 }); INFO.pill(g, t, { str: '~16 M', x: E.W * 0.47, y: E.H * 0.66, start: 1.2 }); } });

// s010 — fact stack beside the whale (last line red)
registerShot('s010', { draw(g, t, info) { voidBg(g, { mood: 'deep' }); spermWhale(g, E.W * 0.26, E.H * 0.56, 0.6, { t }); marineSnow(g, t, {}); },
  hud(g, t) { INFO.factStack(g, t, { x: E.W * 0.55, y: E.H * 0.3, items: [{ str: 'BIGGEST PREDATOR WITH TEETH, EVER', at: 0.3 }, { str: 'HUNTS WHERE NO MAMMAL CAN', at: 1.1 }, { str: 'SANK A SHIP ON PURPOSE', at: 1.9, red: true }] }); } });

// s011 — prey reveal: squid in a spotlight, species pill, big red word
registerShot('s011', { draw(g, t) { voidBg(g, { mood: 'black' }); spotlight(g, E.W * 0.55, E.H * 0.56, 520, 300, { color: '#2a4450', a: 0.6 }); squid(g, E.W * 0.62, E.H * 0.58, 0.95, { t, hooks: true }); },
  hud(g, t) { INFO.bigWord(g, t, { str: 'SQUID.', x: E.W * 0.32, y: E.H * 0.26, start: 0.3 }); INFO.pill(g, t, { str: 'COLOSSAL SQUID', x: E.W * 0.3, y: E.H * 0.82, start: 1.0 }); } });

// s012 — the dive: whale heading down, depth ruler on the right, breath-hold ring timer
registerShot('s012', { draw(g, t, info) { const d = lerp(0, 1, t / info.dur); ocean(g, t, { y: -40 * t }, { mood: 'deep', depth: d, rays: 1 - d }); spermWhale(g, E.W * 0.42, E.H * 0.5, 0.55, { t, rot: Math.PI / 2 - 0.25, swim: 1.4 }); marineSnow(g, t, {}); },
  hud(g, t, info) { INFO.depthRuler(g, t, { value: Math.round(HUD.count(t, 0, 2000, 0.2, info.dur - 0.6)), max: 2000 }); INFO.ringTimer(g, t, { value: HUD.count(t, 0, 23, 0.2, info.dur - 0.6), max: 90, label: 'MIN' }); } });

// s013 — echolocation: green radar scan with labelled targets, red lock-on on "you"
registerShot('s013', { draw(g, t) { INFO.radarScan(g, t, { targets: [{ x: E.W * 0.36, y: E.H * 0.56, label: 'SQUID', w: 120 }, { x: E.W * 0.52, y: E.H * 0.66, label: 'FISH', w: 70 }, { x: E.W * 0.72, y: E.H * 0.5, label: 'YOU', w: 90, h: 18, you: true, at: 1.2 }] }); },
  hud(g, t) { INFO.lockOn(g, t, { x: E.W * 0.72, y: E.H * 0.5, w: 170, h: 90, start: 1.7, readout: 'TRACKING 00:04' }); INFO.headline(g, t, { str: 'IT HEARD YOU FIRST', y: V(80, 240), color: '#ffffff', underline: false, start: 2.2 }); } });

// s014 — loudness meter + "NEVER PROVEN" stamp
registerShot('s014', { draw(g) { voidBg(g, { mood: 'black' }); },
  hud(g, t) { INFO.headline(g, t, { str: 'LOUDEST ANIMAL ON EARTH', y: E.H * 0.28 }); INFO.meterBar(g, t, { value: 236, max: 240, unit: 'dB', sub: 'measured underwater', start: 0.4 }); INFO.stamp(g, t, { str: 'NEVER PROVEN', x: E.W * 0.72, y: E.H * 0.82, start: 2.2 }); } });

// s015 — "YOUR OPTIONS" menu: second option highlighted, first crossed out
registerShot('s015', { draw(g, t) { voidBg(g, { mood: 'deep' }); },
  hud(g, t) { INFO.optionsMenu(g, t, { items: ['SWIM AWAY', 'DIVE DOWN AND HIDE', 'STAY PERFECTLY STILL', 'SCARE IT OFF'], active: t > 1.5 ? 1 : 0, struck: t > 1.5 ? [0] : [], start: 0.1 }); } });

// s016 — history: above/below-water split, sailing whaler, date pill, "RAMMED"
registerShot('s016', { draw(g, t) { surfaceSplit(g, t, { y: E.H * 0.36 }); P.sailShip(g, E.W * 0.66, E.H * 0.36, 0.55, { t }); spermWhale(g, E.W * 0.3 + 60 * t, E.H * 0.5, 0.45, { t, rot: -0.1 }); },
  hud(g, t) { INFO.pill(g, t, { str: 'THE ESSEX · NOVEMBER 1820 · PACIFIC OCEAN', y: V(50, 190), start: 0.2 }); INFO.headline(g, t, { str: 'RAMMED', y: E.H * 0.86, start: 2.0 }); } });

// s017 — icon-grid population counter with a counter box (count up, then most go dark)
registerShot('s017', { draw(g) { voidBg(g, { mood: 'deep' }); },
  hud(g, t, info) { INFO.headline(g, t, { str: 'SPERM WHALES (ONE WIDELY CITED ESTIMATE)', y: V(70, 200), color: '#ffffff', underline: false, size: V(26, 32) }); INFO.iconGrid(g, t, { x: E.W * 0.08, y: E.H * 0.2, cols: 14, rows: 9, show: 126, remain: 44, start: 0.3, dur: 1.2, removeAt: 2.0 });
    INFO.counterBox(g, t, { x: E.W * 0.83, y: E.H * 0.5, value: t < 2 ? HUD.count(t, 0, 1100000, 0.3, 1.2) : HUD.count(t, 1100000, 380000, 2.0, 1.2), prefix: '~', sub: t < 2 ? 'BEFORE WHALING' : 'TODAY', size: V(40, 50) }); } });

// s018 — pie chart + humour popup
registerShot('s018', { draw(g) { voidBg(g, { mood: 'deep' }); },
  hud(g, t) { INFO.pie(g, t, { x: E.W * 0.3, y: E.H * 0.56, title: 'WHAT SPERM WHALES EAT', slices: [{ v: 85, c: '#c4503e', label: 'MOSTLY SQUID' }, { v: 15, c: '#4f7d93', label: 'FISH' }] });
    INFO.popupUI(g, t, { title: 'TRANSLATING WHALE…', body: 'please wait', done: '"…the small one with the flashlight."', start: 1.0, dur: 1.8 }); } });

// s019 — split screen comparison with stick-figure "YOU" + inset card (tooth vs hand)
registerShot('s019', { draw(g, t) {
    INFO.splitScreen(g, t, [(g, w, h) => { g.fillStyle = '#2b2622'; g.fillRect(0, 0, w, h); P.stickYou(g, w * 0.4, h * 0.78, 1.4, { t, pose: 'wave', label: '' }); },
      (g, w, h) => { g.fillStyle = '#123a4a'; g.fillRect(0, 0, w, h); spermWhale(g, w * 0.5, h * 0.62, 0.42, { t }); P.stickYou(g, w * 0.82, h * 0.42, 0.3, { label: 'YOU' }); }], { labels: ['YOU vs A FLY', 'A SPERM WHALE vs YOU'], at: [0, 0.4] }); },
  hud(g, t) { INFO.insetCard(g, t, { x: E.W * 0.04, y: E.H * 0.18, w: V(260, 340), h: V(260, 340), start: 1.6, label: '~1 KG EACH', draw: (g, w, h) => { P.tooth(g, w * 0.32, h * 0.82, 0.9); P.hand(g, w * 0.7, h * 0.86, 0.8); } }); } });

// s020 — map with a highlighted island, ring and counter
registerShot('s020', { draw(g, t) { voidBg(g, { mood: 'deep' }); INFO.mapView(g, t, { label: 'DOMINICA', start: 0.4 }); },
  hud(g, t) { INFO.pill(g, t, { str: '2024 STUDY · PROJECT CETI', y: V(60, 190), start: 0.2 }); INFO.counterBox(g, t, { x: E.W * 0.2, y: E.H * 0.8, value: HUD.count(t, 2350, 9000, 1.0, 1.6), prefix: '~', sub: 'CODAS ANALYSED', color: '#ff6b5e', size: V(38, 46) }); } });

// s021 — balance scale: brain vs bowling ball
registerShot('s021', { draw(g, t) { voidBg(g, { mood: 'deep' }); P.balanceScale(g, t, { tilt: 0.35, start: 0.8, left: (g, x, y) => P.brain(g, x, y - 4, 0.9), right: (g, x, y) => P.bowlingBall(g, x, y - 2, 46) }); },
  hud(g, t) { INFO.headline(g, t, { str: 'LARGEST BRAIN OF ANY ANIMAL, EVER', y: V(80, 230) }); INFO.pill(g, t, { str: '~8 KG', x: E.W / 2 - 280, y: E.H * 0.9, start: 1.4 }); INFO.pill(g, t, { str: 'BOWLING BALL ~7 KG', x: E.W / 2 + 280, y: E.H * 0.9, start: 1.6 }); } });

// s022 — paper prop + stamp (humour)
registerShot('s022', { draw(g, t) { g.fillStyle = '#17110d'; g.fillRect(0, 0, E.W, E.H); },
  hud(g, t) { P.paper(g, t, { title: 'OFFICIAL COMPLAINT', rows: [['FILED BY:', 'one (1) sperm whale'], ['AGAINST:', 'the whaleship Essex'], ['REASON:', 'you came here to hunt my family'], ['DATE:', 'November 20, 1820']], start: 0.1 });
    INFO.stamp(g, t, { str: 'DENIED', x: E.W * 0.58, y: E.H * 0.7, start: 2.0 }); } });

// s023 — title card
registerShot('s023', { draw(g, t, info) { INFO.titleCard(g, t, { l1: 'NO LIGHT.', l2: 'SO HOW DOES IT HUNT?', dur: info.dur }); } });

// s024 — parchment "Here be Monsters" + stamp
registerShot('s024', { draw(g, t) { P.parchment(g, t); spermWhale(g, E.W * 0.45, E.H * 0.58, 0.6, { t, top: '#6b5a3c', belly: '#8a7650' }); P.sailShip(g, E.W * 0.64, E.H * 0.5, 0.28, { t, tilt: 0.5 }); },
  hud(g, t) { INFO.stamp(g, t, { str: 'MONSTER?', x: E.W * 0.3, y: E.H * 0.82, start: 1.4 }); } });

// s025 — x-ray cutaway: a scan line sweeps and reveals the brain inside the head
registerShot('s025', { draw(g, t) { voidBg(g, { mood: 'deep' });
    INFO.sliceReveal(g, t, { x1: E.W * 0.15, x2: E.W * 0.9, start: 0.3, dur: 2.2,
      outside: (g) => spermWhale(g, E.W * 0.45, E.H * 0.55, 0.85, { t: 0 }),
      inside: (g) => { spermWhale(g, E.W * 0.45, E.H * 0.55, 0.85, { t: 0, mode: 'glow', color: '#7fe6f0', alpha: 0.5 }); P.brain(g, E.W * 0.45 + 300, E.H * 0.52, 0.8); } }); } });

// s026 — end screen
registerShot('s026', { draw(g, t) { voidBg(g, { mood: 'deep' }); spermWhale(g, E.W * 0.2 + 30 * t, E.H * 0.85, 0.3, { t }); },
  hud(g, t) { INFO.endScreen(g, t, { question: 'Which deep-sea creature next?' }); } });
