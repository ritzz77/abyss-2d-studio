// engine/styles.js — colour moods + switchable visual styles.
// A MOOD is the lighting situation of a location (day, dusk, night, storm, interiors, void).
// A STYLE re-grades every mood (palette overrides + a lift/gamma/gain colour grade on the final frame + post settings).
// grade: contrast (around mid-grey), sat (saturation), lift/gamma/gain per RGB channel (lift tints shadows, gain tints highlights).
// Scenes must take colours from mood()/S() so a style switch re-themes the whole video.
// Abyss presets: abyss (reference), trench, void (space), nebula, crimson. Default: abyss.

export const BASE_MOODS = {
  day:          { sky: ['#8fb0d8', '#cfdcea', '#efe3d2'], ambient: '#6f7d96', key: '#fff3dc', rim: '#fff1d6', wall: '#8d8496', floor: '#5f5866', dark: '#2f2a36', practical: '#ffe2a8', grass: '#4f8a55', road: '#5d5a66', fog: '#dfe4f0' },
  golden:       { sky: ['#6b5a8e', '#e89a6a', '#f9d49c'], ambient: '#4a3a50', key: '#ffcf8f', rim: '#ffc68a', wall: '#5a3a34', floor: '#45302a', dark: '#2a1814', practical: '#ffe7b0', grass: '#4d6b3c', road: '#4a3c40', fog: '#f0c49a' },
  dusk:         { sky: ['#3d3360', '#8a5a86', '#e8956b', '#f7cf98'], ambient: '#3b2b3d', key: '#ffc68a', rim: '#ffc68a', wall: '#4a3646', floor: '#3d2c38', dark: '#231a27', practical: '#ffd59a', grass: '#3d5a48', road: '#3a3040', fog: '#c08a8a' },
  night:        { sky: ['#0b1028', '#1d2550', '#3a3570'], ambient: '#1e2444', key: '#c9d4ff', rim: '#a9b8ff', wall: '#262a46', floor: '#1b1e33', dark: '#0f1122', practical: '#ffb860', grass: '#22433a', road: '#24263a', fog: '#3a4270' },
  storm:        { sky: ['#141a33', '#2a3358', '#3d4670'], ambient: '#232a48', key: '#dfe6ff', rim: '#cfd9ff', wall: '#2b3150', floor: '#1c2238', dark: '#0d1020', practical: '#bcd0ff', grass: '#25483e', road: '#232838', fog: '#4a5580' },
  interiorWarm: { sky: ['#c98a74', '#f2b585', '#f7cf98'], ambient: '#4a3646', key: '#ffd59a', rim: '#ffcf8f', wall: '#4f3a40', floor: '#3a2a2e', dark: '#21171c', practical: '#ffd28a', grass: '#3d5a48', road: '#3a3040', fog: '#a87a70' },
  interiorCool: { sky: ['#2a3560', '#5a6aa0'], ambient: '#2a2c48', key: '#cbd6ff', rim: '#b8c6ff', wall: '#2e3150', floor: '#22243a', dark: '#121426', practical: '#9fe0ff', grass: '#22433a', road: '#24263a', fog: '#4a5080' },
  void:         { sky: ['#0a0e1a', '#121a2e'], ambient: '#151c30', key: '#ffffff', rim: '#8fb8e8', wall: '#121a2e', floor: '#0d1322', dark: '#070a12', practical: '#ffd47e', grass: '#1d3a33', road: '#151a28', fog: '#1d2740' },
  // ---- Abyss moods (ocean + space dread). sky = water/space gradient top -> bottom, key = light rays, floor = seabed/ground,
  //      life = kelp/plants, sil = silhouette colour in the dark, glow = x-ray / bioluminescent accent.
  shallow:      { sky: ['#3f8e88', '#226463', '#123f45', '#0b2a31'], ambient: '#1d4f53', key: '#c9fff1', rim: '#bff3e6', wall: '#1d5458', floor: '#c4b58a', dark: '#0a2229', practical: '#ffd36e', fog: '#2f7570', life: '#b8973a', sil: '#2a5258', glow: '#7fe6f0' },
  deep:         { sky: ['#123f4a', '#0a2a33', '#06171d', '#030b0f'], ambient: '#0f2e36', key: '#9fe8e0', rim: '#86d6d0', wall: '#0e2c34', floor: '#55594c', dark: '#03090c', practical: '#ffcf6e', fog: '#16434b', life: '#6d6a3a', sil: '#1e3a41', glow: '#6ff0e6' },
  black:        { sky: ['#06090c', '#05080a', '#040608'], ambient: '#0b1216', key: '#e8fbff', rim: '#7fb4bd', wall: '#080c0f', floor: '#0b0f12', dark: '#020304', practical: '#ffb347', fog: '#0e171b', life: '#24302c', sil: '#1f3a42', glow: '#7fe6f0' },
  flesh:        { sky: ['#140608', '#1e080d', '#2a0b13'], ambient: '#2a0d15', key: '#dffaf2', rim: '#ff9fb0', wall: '#3a1220', floor: '#5a1c2c', dark: '#070203', practical: '#ffcf9a', fog: '#3a1622', life: '#2b2a2c', sil: '#3b1a24', glow: '#ff8aa0' },
  space:        { sky: ['#1a1d24', '#14171d', '#0f1116'], ambient: '#1f2430', key: '#fff6e8', rim: '#cfe2ff', wall: '#1c2029', floor: '#3a3f4a', dark: '#090a0d', practical: '#ffd27a', fog: '#2a3040', life: '#3a4a5a', sil: '#2c3442', glow: '#8fd8ff' },
  orbit:        { sky: ['#0d1626', '#101d33', '#17305a'], ambient: '#1a2844', key: '#ffffff', rim: '#9fd0ff', wall: '#1a2236', floor: '#2b3550', dark: '#05070c', practical: '#ffcf6e', fog: '#2e5a9a', life: '#3a6a5a', sil: '#22304a', glow: '#7fd0ff' },
  alarm:        { sky: ['#1a0607', '#2a0a0b', '#120405'], ambient: '#3a0d0f', key: '#ff5a4f', rim: '#ff8a7a', wall: '#2a1012', floor: '#1e0c0d', dark: '#070202', practical: '#ff3b30', fog: '#4a1414', life: '#3a2a2a', sil: '#3a1a1c', glow: '#ff5a4f' },
  xray:         { sky: ['#1d5a64', '#174c56', '#123e47'], ambient: '#1b5059', key: '#bff8ff', rim: '#7fe6f0', wall: '#1a5560', floor: '#16464f', dark: '#0c2a30', practical: '#ffb366', fog: '#2a7480', life: '#3c8792', sil: '#2a6a74', glow: '#ffb366' },
};

const UI = { card: 'rgba(7,16,20,.86)', cardLine: 'rgba(170,215,222,.32)', text: '#eef6f7', sub: '#9fb9be', accent: '#ff5a4f', gold: '#ffb347', cream: '#f2f6f6', blueprint: '#7fe6f0', bpBg: '#174c56', good: '#62d48a', warn: '#f2c94c', hud: '#ffffff' };
const OLD_UI = { card: 'rgba(18,28,48,.94)', cardLine: 'rgba(150,180,230,.25)', text: '#9fb6d8', sub: '#6f84a6', accent: '#ff6f61', gold: '#ffd47e', cream: '#fff1dc', blueprint: '#8fb8e8', bpBg: '#0b1324', good: '#5fd39a', warn: '#f2c94c', hud: '#ffffff' };

// Abyss look: clean cartoon art with thick dark outlines (lineW at 1080p logical units), flat fills, cinematic dark light.
// ink = outline colour, inkFar = far-limb outline, feature = face features on dark heads, lineW = outline width.
export const STYLES = {
  abyss: {
    name: 'Abyss Teal', desc: 'Reference look: teal water, pale light rays, near-black depths, crisp dark outlines, orange HUD accents, almost no grain.',
    ink: '#0a1114', inkFar: '#0a1114', feature: '#f4f8f8', lineW: 5, rimWidth: 4, ui: UI,
    grade: { contrast: 1.02, sat: 1.0, lift: [0, 0.006, 0.01], gamma: [1, 1, 1], gain: [1, 1, 1], vignette: 0.42, grain: 0.022, bloom: 0.5 },
    moods: {},
  },
  trench: {
    name: 'Cold Trench', desc: 'Darker, colder and more desaturated: blue-black water, thin cyan light, heavier vignette. For the scariest, deepest sections.',
    ink: '#05090c', inkFar: '#05090c', feature: '#eef6ff', lineW: 5, rimWidth: 4, ui: { ...UI, gold: '#7fe6f0', accent: '#ff4d5e' },
    grade: { contrast: 1.1, sat: 0.78, lift: [0, 0.01, 0.03], gamma: [0.94, 0.98, 1.06], gain: [0.86, 0.96, 1.1], vignette: 0.62, grain: 0.03, bloom: 0.6 },
    moods: { shallow: { sky: ['#2a6878', '#174a58', '#0c2c38', '#06161d'], key: '#bfe8ff', life: '#7d7a4a', floor: '#8f8a72' } },
  },
  void: {
    name: 'Deep Void', desc: 'Space look: charcoal-grey starfield (never pure black), soft white stars, warm sunlight on planets, cool blue rims.',
    ink: '#0b0d12', inkFar: '#0b0d12', feature: '#f4f6fa', lineW: 5, rimWidth: 4, ui: { ...UI, card: 'rgba(12,14,20,.86)', cardLine: 'rgba(200,210,230,.3)', gold: '#ffc061' },
    grade: { contrast: 1.04, sat: 1.04, lift: [0.006, 0.006, 0.012], gamma: [1, 1, 1.02], gain: [1.02, 1, 0.98], vignette: 0.45, grain: 0.025, bloom: 0.6 },
    moods: { shallow: { sky: ['#1a1d24', '#14171d', '#0f1116', '#0b0c10'] } },
  },
  nebula: {
    name: 'Violet Nebula', desc: 'Space with colour: violet-magenta haze, teal highlights, stronger glow. For awe and alien sections.',
    ink: '#0b0812', inkFar: '#0b0812', feature: '#f6f0ff', lineW: 5, rimWidth: 4, ui: { ...UI, card: 'rgba(16,10,26,.86)', cardLine: 'rgba(210,170,255,.3)', gold: '#ff9ad5', blueprint: '#8ff2ff' },
    grade: { contrast: 1.06, sat: 1.22, lift: [0.02, 0.0, 0.04], gamma: [1.02, 0.96, 1.06], gain: [1.08, 0.94, 1.12], vignette: 0.5, grain: 0.03, bloom: 0.8 },
    moods: { space: { sky: ['#1c1230', '#140e24', '#0d0a16'], rim: '#d8b8ff', glow: '#8ff2ff' }, black: { sky: ['#0c0814', '#09060f', '#06040a'] } },
  },
  crimson: {
    name: 'Crimson Alert', desc: 'Danger grade: red-tinted shadows, hot highlights, strong contrast. Use for attacks, emergencies and the climax.',
    ink: '#0d0606', inkFar: '#0d0606', feature: '#fff2ee', lineW: 5, rimWidth: 4, ui: { ...UI, gold: '#ff8a5c', accent: '#ff3b30' },
    grade: { contrast: 1.12, sat: 1.05, lift: [0.04, 0.0, 0.0], gamma: [1.06, 0.95, 0.95], gain: [1.14, 0.9, 0.88], vignette: 0.66, grain: 0.035, bloom: 0.7 },
    moods: { shallow: { sky: ['#5a3a36', '#3a2224', '#22121a', '#120a0e'], key: '#ffd0c0' } },
  },
};
STYLES.soft = {
  name: 'Soft Flat', desc: 'No black outlines: flat grey shapes with a faint light edge, very dark navy water, clean white HUD. The quieter Depth Theory look.',
  ink: '#0a1114', edge: 'rgba(214,232,238,0.24)', inkFar: '#0a1114', feature: '#f4f8f8', lineW: 2.2, rimWidth: 4, ui: { ...UI, gold: '#ffffff', accent: '#ff4b4b' },
  grade: { contrast: 1.04, sat: 0.92, lift: [0, 0.008, 0.016], gamma: [1, 1, 1.02], gain: [0.98, 1, 1.02], vignette: 0.5, grain: 0.02, bloom: 0.5 },
  moods: { shallow: { sky: ['#2b6f86', '#18485c', '#0c2a38', '#061620'], key: '#d6f1ff', floor: '#5b6a70', life: '#5f6f5a' }, deep: { sky: ['#0f2c3a', '#0a1d27', '#06121a', '#03090d'] } },
};
// Legacy presets from aiTrends 2D Studio stay available for old projects (stick-figure look; not for Abyss videos).
STYLES.dusk = { name: 'Cinematic Dusk (legacy)', desc: 'aiTrends stick-figure reference look.', ink: '#0e0b12', inkFar: '#2b2333', feature: '#f4efe6', lineW: 5, rimWidth: 4, ui: OLD_UI, grade: { contrast: 1.0, sat: 1.0, lift: [0, 0, 0], gamma: [1, 1, 1], gain: [1, 1, 1], vignette: 0.55, grain: 0.055, bloom: 0.55 }, moods: {} };
export const STYLE_IDS = Object.keys(STYLES);
export const DEFAULT_STYLE = 'abyss';
