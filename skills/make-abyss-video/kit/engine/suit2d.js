// engine/suit2d.js — outlined cartoon characters for the Abyss look: divers, astronauts and ordinary people.
// They use the same 11-point skeleton and pose library as rig2d (POSES, posesAt, breathe, walkPose), but every body part is a
// thick flat-filled capsule wrapped in a dark outline instead of a stick line.
// Local space: feet on y = 0, up is -y, the figure faces +x, base height ≈ 240 units at s = 1.
// Horizontal swimmers / floaters: pass center: true (pivot = hip) and rot: Math.PI / 2 (head forward, belly down).
import { E, S, clamp, lerp, mixVal, seg, circle, alpha, shade, mix, linGrad, noise } from './core.js';
import { POSES, posesAt, breathe, walkPose, blendPose, face } from './rig2d.js';
import { inkStyle, inkSeg, inkCircle, inkEllipse, inked, rrPath, smoothPath, detail, lineW } from './ink2d.js';

// ---------- extra poses for water and zero-g (upright coordinates; use rot to lay them down) ----------
Object.assign(POSES, {
  swim:   { head: [2, -210], sh: [0, -176], hip: [0, -100], eF: [16, -150], hF: [30, -176], eB: [12, -152], hB: [24, -180], kF: [3, -50], fF: [2, 0], kB: [-3, -50], fB: [-4, -2] },
  glide:  { head: [2, -212], sh: [0, -176], hip: [0, -100], eF: [8, -208], hF: [10, -246], eB: [-4, -208], hB: [-2, -246], kF: [2, -50], fF: [1, 0], kB: [-2, -50], fB: [-3, -1] },
  float:  { head: [2, -208], sh: [0, -174], hip: [0, -100], eF: [24, -142], hF: [40, -118], eB: [-20, -144], hB: [-34, -122], kF: [12, -52], fF: [16, -4], kB: [-8, -50], fB: [-14, -4] },
  spread: { head: [0, -210], sh: [0, -176], hip: [0, -100], eF: [34, -180], hF: [64, -190], eB: [-34, -180], hB: [-64, -190], kF: [18, -52], fF: [30, -6], kB: [-18, -52], fB: [-30, -6] },
  flail:  { head: [0, -210], sh: [0, -176], hip: [0, -100], eF: [30, -196], hF: [46, -228], eB: [-28, -192], hB: [-48, -220], kF: [22, -62], fF: [30, -16], kB: [-16, -48], fB: [-24, -6] },
  curl:   { head: [14, -196], sh: [6, -166], hip: [0, -100], eF: [30, -140], hF: [42, -118], eB: [22, -142], hB: [36, -120], kF: [42, -96], fF: [30, -50], kB: [34, -90], fB: [22, -46] },
  tread:  { head: [3, -208], sh: [0, -174], hip: [0, -100], eF: [30, -150], hF: [52, -140], eB: [-26, -150], hB: [-48, -140], kF: [14, -54], fF: [6, -8], kB: [-10, -50], fB: [-2, 0] },
});
export { POSES, posesAt, breathe, walkPose, blendPose };

// flutter-kick swim cycle (use with center: true, rot: Math.PI / 2)
export function swimPose(t, o = {}) {
  const { speed = 1.6, kick = 12, base = 'swim', seed = 0 } = o; const p = { ...(typeof base === 'string' ? POSES[base] : base) };
  const k = Math.sin(t * speed * Math.PI * 2 + seed);
  p.fF = [p.fF[0] + k * kick, p.fF[1]]; p.kF = [p.kF[0] + k * kick * 0.4, p.kF[1]];
  p.fB = [p.fB[0] - k * kick, p.fB[1]]; p.kB = [p.kB[0] - k * kick * 0.4, p.kB[1]];
  const a = Math.sin(t * speed * 0.5 * Math.PI * 2 + seed) * 4; p.hF = [p.hF[0] + a, p.hF[1]]; p.hB = [p.hB[0] - a, p.hB[1]];
  return p;
}
// slow zero-g / drifting idle: limbs wander gently around a base pose
export function floatPose(t, o = {}) {
  const { base = 'float', amt = 1, seed = 1 } = o; const b = typeof base === 'string' ? POSES[base] : base; const p = {};
  for (const k in b) { const w = k === 'hip' || k === 'sh' ? 0.25 : k === 'head' ? 0.5 : 1; p[k] = [b[k][0] + noise(t * 0.35, seed + k.length * 7 + k.charCodeAt(0)) * 10 * amt * w, b[k][1] + noise(t * 0.3, seed + 31 + k.charCodeAt(k.length - 1)) * 8 * amt * w]; }
  return p;
}

// ---------- looks ----------
// kind: 'diver' | 'astronaut' | 'person'. Override any colour with o.look = { ... }.
export const LOOKS = {
  diver:     { suit: '#1d2329', trim: '#e04a3a', tank: '#f2c21a', fins: '#2bb3a6', mask: '#cfeaf2', gear: '#5b6670', armW: 17, legW: 20, torsoW: 44, headR: 24 },
  astronaut: { suit: '#e9edf1', trim: '#ff7a2f', pack: '#d3d9df', boots: '#7d8794', gloves: '#8a94a1', joint: '#aab3bd', visor: '#15212c', visorHi: '#5fd6e8', armW: 24, legW: 27, torsoW: 58, headR: 34 },
  person:    { top: '#3a6ea5', legs: '#2b303b', skin: '#f0c8a0', hair: '#2a1c14', shoes: '#1b1d22', armW: 14, legW: 17, torsoW: 40, headR: 26 },
};
export const look = (kind, over = {}) => ({ ...LOOKS[kind] || LOOKS.person, ...over });

// ---------- geometry helpers ----------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mul = (a, k) => [a[0] * k, a[1] * k];
const nrm = (a) => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
const lerp2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
function alongRR(g, c, dir, len, wid, r, fill, st) {
  g.save(); g.translate(c[0], c[1]); g.rotate(Math.atan2(dir[1], dir[0])); inked(g, rrPath(-len / 2, -wid / 2, len, wid, r), fill, st); g.restore();
}

// world position of a skeleton point for a figure drawn with options o (for callouts, props, bubbles, hoses)
export function suitPoint(o, name = 'head') {
  const { x = 0, y = 0, s = 1, facing = 1, rot = 0, center = false } = o;
  const p = (o.pose || POSES.stand)[name] || [0, -100];
  let px = p[0], py = p[1] + (center ? 100 : 0);
  const c = Math.cos(rot), sn = Math.sin(rot); const rx = px * c - py * sn, ry = px * sn + py * c;
  return [x + rx * s * facing, y + ry * s];
}

// world position of the mouth / regulator / visor centre (for bubbles and callouts)
export function suitMouth(o) { const L = look(o.kind || 'diver', o.look), R = L.headR, P = o.pose || POSES.stand; const h = P.head;
  const off = o.kind === 'astronaut' ? [R * 0.34, 2] : o.kind === 'person' ? [R * 0.4, R * 0.4] : [R * 0.82, R * 0.46];
  return suitPoint({ ...o, pose: { ...P, __m: [h[0] + off[0], h[1] + off[1]] } }, '__m'); }

// ---------- the figure ----------
// drawSuit(g, { x, y, s, facing, rot, center, pose, kind, look, mode, color, alpha, expr, blink, talk, eyes, visor })
//   mode: 'cartoon' (default) | 'silhouette' (flat colour in the dark) | 'glow' (x-ray scan)   color: silhouette/glow colour
//   eyes: show eyes behind a diver mask (true) — off by default for the blank-mask look.  visor: 'dark' | 'clear' (astronaut face shows)
export function drawSuit(g, o = {}) {
  const { x = 0, y = 0, s = 1, facing = 1, rot = 0, center = false, kind = 'diver', mode = 'cartoon' } = o;
  const L = look(kind, o.look), P = o.pose || POSES.stand;
  const lwK = Math.pow(Math.max(0.05, s), -0.65);                  // keep outlines visually consistent across figure sizes
  const st = inkStyle({ mode, color: o.color || S().ui?.blueprint, alpha: o.alpha ?? 1, lwK });
  const stFar = mode === 'cartoon' ? st : inkStyle({ mode, color: shade(o.color || '#2a5258', mode === 'glow' ? -0.12 : -0.18), alpha: o.alpha ?? 1, lwK });
  const far = (c) => (mode === 'cartoon' ? shade(c, -0.24) : c);
  g.save(); g.translate(x, y); g.scale(s * facing, s); g.rotate(rot); if (center) g.translate(0, 100);

  const hip = P.hip, sh = P.sh, head = P.head;
  const u = nrm(sub(sh, hip)), front = [-u[1], u[0]], back = mul(front, -1);
  const hipF = add(hip, mul(front, 4)), hipB = add(hip, mul(front, -4));
  const isD = kind === 'diver', isA = kind === 'astronaut';
  const armC = isD ? L.suit : isA ? L.suit : L.top, legC = isD ? L.suit : isA ? L.suit : L.legs;
  const handC = isD ? L.suit : isA ? L.gloves : L.skin;

  const foot = (k, f, col, sty) => {
    const d = nrm(sub(f, k));
    if (isD) {                                                       // long swim fin continuing the shin line
      const dir = nrm(add(d, [0.28, 0])), n = [-dir[1], dir[0]], Lf = 74;
      const at = (a, b) => add(f, add(mul(dir, a), mul(n, b)));
      const pts = [at(-6, -10), at(Lf * 0.45, -14), at(Lf, -21), at(Lf - 13, 0), at(Lf, 21), at(Lf * 0.45, 14), at(-6, 10)];
      inked(g, smoothPath(pts, true, 0.25), col, sty);
      detail(g, [at(4, 0), at(Lf - 16, 0)], sty, 0.45);
    } else {                                                         // boot / shoe pointing forward
      const fw = [d[1], -d[0]], toe = isA ? 30 : 22, heel = isA ? 12 : 8, hgt = isA ? 22 : 13;
      const at = (a, b) => add(f, add(mul(fw, a), mul(d, b)));
      inked(g, smoothPath([at(-heel, -hgt * 0.7), at(toe * 0.6, -hgt * 0.55), at(toe, hgt * 0.05), at(toe * 0.85, hgt * 0.45), at(-heel, hgt * 0.45)], true, 0.35), col, sty);
    }
  };
  const limb = (a, b, c2, w, col, sty) => inkSeg(g, [a, b, c2], w, col, sty);
  const hand = (h, col, sty) => { if (isA) inkCircle(g, h[0], h[1], L.armW * 0.62, col, sty); else if (!isD) circle(g, h[0], h[1], L.armW * 0.55, sty.mode === 'cartoon' ? col : sty.fill(col)); };

  // 1. far leg + foot, far arm
  limb(hipB, P.kB, P.fB, L.legW, far(legC), stFar);
  foot(P.kB, P.fB, far(isD ? L.fins : isA ? L.boots : L.shoes), stFar);
  limb(sh, P.eB, P.hB, L.armW, far(armC), stFar); hand(P.hB, far(handC), stFar);

  // 2. back gear
  if (isD) {
    const c = add(lerp2(hip, sh, 0.62), mul(back, L.torsoW / 2 + 6));
    alongRR(g, c, u, 80, 27, 13, L.tank, st);
    if (mode === 'cartoon') { g.save(); g.translate(c[0], c[1]); g.rotate(Math.atan2(u[1], u[0])); g.fillStyle = L.trim; g.fillRect(-14, -13.5 + lineW(0.25), 7, 27 - lineW(0.5)); g.restore(); }
    const top = add(c, mul(u, 44)); inkCircle(g, top[0], top[1], 6, L.gear, st);
  }
  if (isA) { const c = add(lerp2(hip, sh, 0.58), mul(back, L.torsoW / 2 + 8)); alongRR(g, c, u, 104, 40, 10, L.pack, st); detail(g, [add(c, add(mul(u, 30), mul(back, -12))), add(c, add(mul(u, 30), mul(back, 12)))], st, 0.4); }

  // 3. torso
  inkSeg(g, [hip, lerp2(hip, sh, 0.5), sh], L.torsoW, isD ? L.suit : isA ? L.suit : L.top, st);
  if (isA && mode === 'cartoon') {
    const c = add(lerp2(hip, sh, 0.62), mul(front, L.torsoW * 0.18)); alongRR(g, c, u, 24, 22, 4, L.joint, inkStyle({ lwK: lwK * 0.6 }));
    circle(g, c[0] + front[0] * 4, c[1] + front[1] * 4, 2.6, L.trim); circle(g, c[0] - u[0] * 6 + front[0] * 4, c[1] - u[1] * 6 + front[1] * 4, 2.6, '#62d48a');
  }

  // 4. head
  const R = L.headR;
  if (isD) {
    const hp = new Path2D(); hp.arc(head[0], head[1], R, 0, Math.PI * 2); inked(g, hp, L.suit, st);
    const mc = add(head, [R * 0.5, -R * 0.12]);
    g.save(); g.translate(mc[0], mc[1]); g.rotate(-0.08); inked(g, rrPath(-R * 0.44, -R * 0.36, R * 0.9, R * 0.66, R * 0.22), L.mask, st);
    if (mode === 'cartoon') { seg(g, [[-R * 0.22, -R * 0.2], [R * 0.08, -R * 0.2]], 2.6, alpha('#ffffff', 0.85)); if (o.eyes) { circle(g, R * 0.02, 0, R * 0.09, S().ink); circle(g, R * 0.27, 0, R * 0.09, S().ink); } }
    g.restore();
    const rg = add(head, [R * 0.82, R * 0.46]); const tankTop = add(add(lerp2(hip, sh, 0.62), mul(back, L.torsoW / 2 + 6)), mul(u, 44));
    if (mode === 'cartoon') seg(g, [tankTop, add(sh, mul(u, 6)), add(rg, [-6, 4])], 4.5, shade(L.gear, -0.45));
    inkCircle(g, rg[0], rg[1], R * 0.27, L.gear, st);
  } else if (isA) {
    if (mode === 'cartoon') inkEllipse(g, sh[0], sh[1] - 4, L.torsoW * 0.42, 9, Math.atan2(u[1], u[0]) + Math.PI / 2, L.joint, st);
    const hp = new Path2D(); hp.arc(head[0], head[1] + 6, R, 0, Math.PI * 2); inked(g, hp, L.suit, st);
    const vc = add(head, [R * 0.34, 2]);
    const vp = new Path2D(); vp.ellipse(vc[0], vc[1], R * 0.62, R * 0.56, 0, 0, Math.PI * 2);
    if (mode === 'cartoon') {
      if (o.visor === 'clear') {
        inked(g, vp, '#cfe6ee', inkStyle({ lwK: lwK * 0.8 }));
        g.save(); g.clip(vp); circle(g, vc[0] - 4, vc[1] + 2, R * 0.5, L.skin || '#f0c8a0'); face(g, vc[0] - 10, vc[1] + 2, R * 0.5, { expr: o.expr, blink: o.blink, talk: o.talk, look: o.lookDir, color: S().ink }); g.restore();
        g.save(); g.clip(vp); g.globalAlpha = 0.25; g.fillStyle = '#ffffff'; g.fillRect(vc[0] - R, vc[1] - R, R * 2, R * 0.55); g.restore();
      } else {
        g.save(); g.fillStyle = linGrad(g, 0, vc[1] - R * 0.56, 0, vc[1] + R * 0.56, [L.visor, mix(L.visor, L.visorHi, 0.55)]); g.fill(vp);
        g.lineWidth = lineW(0.8) * lwK; g.strokeStyle = S().ink; g.stroke(vp); g.clip(vp);
        g.strokeStyle = alpha('#ffffff', 0.75); g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); g.arc(vc[0], vc[1], R * 0.4, Math.PI * 1.1, Math.PI * 1.45); g.stroke();
        circle(g, vc[0] + R * 0.28, vc[1] - R * 0.22, 3.2, alpha('#ffffff', 0.8)); g.restore();
      }
    } else inked(g, vp, '#000', { ...st, fill: () => alpha(st.line, mode === 'glow' ? 0.5 : 0.6) });
  } else {
    const hp = new Path2D(); hp.arc(head[0], head[1], R, 0, Math.PI * 2); inked(g, hp, L.skin, st);
    if (mode === 'cartoon') {
      g.save(); g.clip(hp); g.fillStyle = L.hair; g.beginPath(); g.arc(head[0] - R * 0.25, head[1] - R * 0.35, R * 1.0, Math.PI * 0.95, Math.PI * 2.05); g.fill(); g.restore();
      g.lineWidth = lineW() * lwK; g.strokeStyle = S().ink; g.stroke(hp);
      face(g, head[0], head[1], R, { expr: o.expr, blink: o.blink, talk: o.talk, look: o.lookDir, color: S().ink });
    }
  }

  // 5. near leg + foot, near arm
  limb(hipF, P.kF, P.fF, L.legW, legC, st);
  foot(P.kF, P.fF, isD ? L.fins : isA ? L.boots : L.shoes, st);
  limb(sh, P.eF, P.hF, L.armW, armC, st);
  if (isA && mode === 'cartoon') seg(g, [lerp2(sh, P.eF, 0.42), lerp2(sh, P.eF, 0.6)], L.armW - 0.5, L.trim);
  hand(P.hF, handC, st);
  if (typeof o.prop === 'function') o.prop(g, P, st);
  g.restore();
}
