# Engine reference

## Folder layout
```
abyss-2d-studio/
  render.mjs  player.html  package.json
  engine/   core.js styles.js ink2d.js suit2d.js creatures2d.js env2d.js hud2d.js info2d.js props2d.js footage2d.js fx2d.js ui2d.js player.js
            rig2d.js three-kit.js   (legacy stick-figure rig and 3D kit; rig2d's POSES are shared, its drawFigure is not used)
  tools/    doctor.py verify_kit.py new_project.py transcribe.py parse_script.py beats.py footage.py common.py
  keys.json (optional, never shared): {"pexels": "…", "pixabay": "…"}
  audio/    dsp.py sfx.py music.py mix.py
  examples/abyss-demo/   (reference project: one shot per building block)
  projects/<slug>/
     config.json   input/ (voiceover, script, music)   timeline/ (words, sentences, beats)
     story/shots.json  story/bible.md   scenes/cast.js  scenes/sets/*.js  scenes/shots/*.js
     footage/ (chosen clips, candidates/<shot>/ with sheet.png, credits.json)
     build/ (sheets, stills, styles, parts, music.wav, mix.wav, video_silent.mp4)   out/<title>.mp4
```
Every `.js` under `scenes/` is loaded automatically (files starting with `_` are skipped). Import the engine with absolute paths (`'/engine/suit2d.js'`) and project files relatively (`'../cast.js'`).

## config.json
`{ title, aspect: "16:9"|"9:16", outlines: true|false, footage: {enabled, max: 15, sources: ["nasa","pexels","pixabay","wikimedia"], allowShareAlike: false}, resolution: "720p"|"1080p"|"1440p"|"2160p", fps: 24, style: "abyss", voiceover, script, duration, captions: bool, captionStyle?: {y,size,max}, bars: "none"|"scope"|"wide"|number, fadeIn: 0.5, fadeOut: 0.8, music: {enabled, gainDb, file?, seed?, key?}, sfx: {enabled, gainDb}, loudness: -14 }`

## story/shots.json
```json
{ "title": "…", "duration": 312.4,
  "shots": [ { "id": "s001", "start": 0, "end": 3.4, "line": "spoken words", "scene": "what we see", "set": "seabed",
               "bars": "none", "in": {"type": "cut|fade|dip|dipWhite|flash|whip|zoom", "dur": 0.4, "dir": 1},
               "sfx": [{"at": 0.4, "name": "bubbles", "gain": -12}], "amb": {"name": "underwater", "gain": -20},
               "params": {}, "vignette": true, "grade": true, "captions": true, "notes": "",
               "footage": {"query": "sperm whale underwater", "file": "footage/s004.mp4", "in": 2.5, "frames": 120, "zoom": 0.05, "label": "APEX PREDATOR", "focus": [0.5, 0.5], "flip": false, "speed": 1, "credit": {…}} } ],
  "music": [ {"start": 0, "end": 42, "mood": "mystery", "intensity": 0.4} ],
  "sfx": [ {"t": 120.5, "name": "impact", "gain": -6} ] }
```

## Shot modules
```js
import { E, V, S, registerShot, mood, layer, toScreen, ease, prog, wordTime } from '/engine/core.js';
import { drawSuit, swimPose, floatPose, suitMouth, suitPoint, POSES, posesAt } from '/engine/suit2d.js';
import { shark, whale, school, planet, asteroid, blackHole } from '/engine/creatures2d.js';
import { ocean, seabed, kelp, bubbles, marineSnow, voidBg, spotlight, space } from '/engine/env2d.js';
import * as HUD from '/engine/hud2d.js';
import { seabedSet } from '../sets/seabed.js';  import { YOU_DIVER } from '../cast.js';

const cam = (t, info) => ({ z: 1 + 0.05 * ease.inOut(t / info.dur), x: 18 * t });          // share it between draw() and hud()
const you = (t) => ({ ...YOU_DIVER, x: 520 + 40 * t, y: 600, s: 0.9, center: true, rot: Math.PI / 2, pose: swimPose(t) });
registerShot('s001', {
  draw(g, t, info) {                       // the picture: g = canvas ctx in logical units, t = seconds into the shot
    seabedSet(g, t, cam(t, info));
    layer(g, cam(t, info), 1, (g) => drawSuit(g, you(t)));
    marineSnow(g, t, cam(t, info));
  },
  hud(g, t, info) {                        // drawn AFTER grade + vignette + grain → crisp white HUD
    HUD.counterBadge(g, t, { value: HUD.count(t, 12, 14, 0.3, info.dur - 0.8) });
    HUD.globeInset(g, t, { start: HUD.wordAt(info, 'Cape', 1.5), label: 'CAPE COD' });
    const m = toScreen(cam(t, info), 1, suitMouth(you(t)));
    HUD.infoCallout(g, t, { at: m, box: [m[0] + 130, m[1] + 20], title: 'REGULATOR', body: 'Still feeding you air.', start: 1 });
  },
});
```
`info = { dur, globalT, p, line, shot, ...shot.params }`. An exception inside a shot is printed to the console and drawn as red text on the frame, so check the render output. 3D shots (`kind: '3d'`, see three-kit) still work but are rarely needed in this style; never use `figure3D` (stick figure).

## API (logical units: 16:9 → 1920×1080, 9:16 → 1080×1920)
- **core.js:** `E` (W, H, PX, fps, vertical, cfg, words, shots), `V(h, v)`, `clamp lerp prog ease{linear,in,out,inOut,sine,outBack,outElastic} key(t, [[t,v],…], ease) mixVal rng(seed) noise(x, seed) shake(t, amp, freq, seed) talkAmount wordTime(word, afterGlobalT)`, colour `rgb css mix alpha shade`, `mood(name) S() setStyle`, draw `rr seg poly circle ring linGrad radGrad glow fillRect backdrop veil text measure FONTS{title,ui,serif,hud}`, camera `layer(g, cam, depth, fn) blurLayer(g, amount, fn, cam?, depth?) toScreen(cam, depth, [x,y])`, `registerShot getShot`.
- **ink2d.js** (the outline toolkit): `inkStyle({mode, color, alpha, lwK})`, `inked(g, path2d, fill, st)`, `inkSeg(g, pts, w, fill, st)`, `inkCircle inkEllipse inkRR inkPoly`, paths `rrPath polyPath smoothPath(pts, closed, tension)`, `detail(g, pts, st, k)` (thin inner lines), `shadeInside(g, path, fn, st)` (belly tone), `lineW(k)`. Modes: `'cartoon' | 'silhouette' | 'glow'`.
- **suit2d.js:** `drawSuit(g, {x, y, s, facing, rot, center, pose, kind: 'diver'|'astronaut'|'person', look:{…}, mode, color, alpha, expr, blink, talk, eyes, visor:'dark'|'clear', prop(g, P, st)})`. Looks: `LOOKS.diver {suit, trim, tank, fins, mask, gear}`, `LOOKS.astronaut {suit, trim, pack, boots, gloves, joint, visor, visorHi}`, `LOOKS.person {top, legs, skin, hair, shoes}`. Poses: everything in `POSES` plus `swim glide float spread flail curl tread`; helpers `swimPose(t, {speed, kick, base})`, `floatPose(t, {base, amt, seed})`, `posesAt`, `breathe`, `walkPose`. Anchors: `suitPoint(o, 'head'|'hF'|'fF'|…)`, `suitMouth(o)` (regulator / visor centre / mouth).
- **creatures2d.js:** `shark(g, x, y, s, {t, facing, rot, top, belly, fin, swim, mode, color, alpha})`, `whale(g, x, y, s, {t, facing, top, belly, flipper, pleats, …})`, `fish`, `school(g, t, {x, y, count, spread, s, speed, color, facing, mode, alpha})`, `jelly(g, x, y, s, {t, color})`, `planet(g, x, y, r, {base, bands:[…], craters, ring:{color, tilt, inner, outer}, atmo, light:[dx,dy], night, spin, t, lines, face(g,x,y,r)})`, `asteroid(g, x, y, r, {t, spin, color, seed, craters})`, `blackHole(g, x, y, r, {t, tilt, disk:[…], spin})`.
- **env2d.js:** `ocean(g, t, cam, {mood, depth, rays, sunX, rayCount, snow})`, `seabed(g, {mood, y, amp, seed, color, stones}) → gy(x)`, `rock`, `kelp(g, x, y, h, t, {color, seed, leaves, sway, w})`, `bubbles(g, x, y, t, {count, rise, spread, size, color, life})`, `marineSnow(g, t, cam, {count, depth})`, `voidBg(g, {mood})`, `spotlight(g, x, y, rx, ry, {color, a, soft, rot})`, `starfield(g, t, {seed, count, big})`, `space(g, t, cam, {mood, haze, seed})`, `gradientBg(g, colors)`.
- **hud2d.js:** `count(t, from, to, start, dur)`, `wordAt(info, word, fallback)`, `counterBadge(g, t, {value, decimals, unit, label, x, y, start, end, align})`, `globeInset(g, t, {x, y, r, label, start, end, ocean, land, marker:[u,v], spin})`, `infoCallout(g, t, {at, box, w, title, body, start, end, accent})`, `tag(g, t, {x, y, str, mark:'x'|'check'|'?', start, markAt, end})`, `gauge(g, t, {x, y, r, value, from, start, dur, label})`, `chapterCard(g, t, {index, title, dur, y})`, `xrayGrid(g, {grid, bg, line})`, `scanLine(g, pts, {color, w})`, `sizeBar(g, t, {x1, x2, y, str, start})`, `wrap`.
- **fx2d.js / ui2d.js** (still available): `dust godRays lightCone sparkle rings speedLines fog stars …`, `titleCard bigLine badge readout callout dimension dataCard compareBars meter captions …`.

## Footage (`tools/footage.py` + `engine/footage2d.js`)
```bash
python tools/footage.py search  --project P --shot s004 --query "humpback whale breach" [--sources nasa,pexels] [--n 3]   # downloads candidates + footage/candidates/s004/sheet.png
python tools/footage.py pick    --project P --shot s004 --candidate 2 [--in 3.5] [--label "APEX PREDATOR"] [--zoom 0.05]
python tools/footage.py use     --project P --shot s004 --file clip.mp4 [--credit "…"]      # the creator's own clip
python tools/footage.py prepare --project P [--shot s004]       # JPEG frames at output size → build/footage/<id>/ (re-run after timing changes)
python tools/footage.py check   --project P                     # count, spacing, prepared, credits
python tools/footage.py credits --project P                     # out/footage_credits.txt
python tools/footage.py remove  --project P --shot s004         # make it an animated shot again
```
A shots.json entry with `footage` and no scene file is drawn automatically: the clip full-frame with a slow push-in, its `label` top-left. To add HUD on top (a counter, a callout), write a normal scene and call `drawFootage(g, t, info)` from `'/engine/footage2d.js'` inside `draw()`, then your HUD in `hud()`. Set `"grade": false` on a shot to keep the clip's natural colours under a strong style grade.

## Explainer graphics
- **info2d.js:** `headline(g,t,{str,x,y,size,color,start,underline,align})`, `bigWord(g,t,{str,x,y,size,color,start})`, `titleCard(g,t,{l1,l2,dur,l2At})`, `factStack(g,t,{x,y,w,items:[{str,at,red}]})`, `bracket(g,t,{x1,x2,y,str,start,dir})`, `pill(g,t,{str,x,y,start,align})`, `pie(g,t,{x,y,r,title,slices:[{v,c,label}],start})`, `iconGrid(g,t,{x,y,cols,rows,cell,show,remain,start,dur,removeAt,icon(g,x,y,cell)})`, `counterBox(g,t,{x,y,value,prefix,suffix,sub,decimals,color})`, `countTo`, `meterBar(g,t,{x,y,w,value,from,max,unit,sub,start})`, `compareBars(g,t,{x,y,w,max,rows:[{label,value,str,color,at}]})`, `vuMeters(g,t,{x,y,h,title,cols:[{label,value,str,at}]})`, `depthRuler(g,t,{x,y1,y2,max,value,ticks,unit})`, `ringTimer(g,t,{x,y,r,value,max,label})`, `stopwatch(g,t,{x,y,sec,warnAt})`, `splitScreen(g,t,[fn(g,w,h,i)…],{labels,at})`, `insetCard(g,t,{x,y,w,h,label,draw(g,w,h)})`, `optionsMenu(g,t,{title,items,active,struck,start})`, `stamp(g,t,{str,x,y,rot,color,start})`, `popupUI(g,t,{title,body,done,start,dur})`, `endScreen(g,t,{title,question,watchNext})`, `mapView(g,t,{islands,highlight,label,start}) → centre`, `sonarCone(g,t,{x,y,angle,spread,len})`, `radarScan(g,t,{targets:[{x,y,label,w,h,you,at}]})`, `lockOn(g,t,{x,y,w,h,label,readout})`, `sliceReveal(g,t,{x1,x2,start,dur,outside(g),inside(g)})`.
- **props2d.js:** `bus`, `elephant`, `bowlingBall`, `brain`, `balanceScale(g,t,{x,y,tilt,left(g,x,y),right(g,x,y)})`, `tooth`, `hand`, `sailShip(g,x,y,s,{t,tilt,sink})`, `steamWhaler`, `rowboat`, `book(g,x,y,s,{title,sub,year,art})`, `paper(g,t,{title,rows,kind:'letter'|'receipt',footer})`, `parchment(g,t,{title})`, `eyesInDark(g,t,{count,start})`, `stickYou(g,x,y,s,{label,pose:'stand'|'wave'})`, `whiteboard(g,x,y,w,h,{draw})`.
- **creatures2d.js (v0.2):** `spermWhale(g,x,y,s,{t,teeth,scars,mouthOpen,…})`, `squid(g,x,y,s,{t,color,hooks})`, `orca`.
- **env2d.js (v0.2):** `surfaceSplit(g,t,{y,sky,depth}) → {M, y}`.
