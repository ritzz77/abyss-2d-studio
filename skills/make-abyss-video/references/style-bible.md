# Style bible: the Abyss look

Follow this closely. It is the only description of the target look. `examples/abyss-demo` shows every building block working; use it to learn the API, never as finished pictures.

## Two looks: outlines on or off
Depth Theory itself switches between two looks, and so does this studio:
- **Outlined** (styles `abyss`, `trench`, `void`, `nebula`, `crimson`): thick dark outlines, as in the humpback video.
- **Soft flat** (style `soft`, or `"outlines": false` in config.json with any style): no black outlines, flat grey shapes with a faint light edge and very dark navy water, as in the sperm whale video.

Everything else in this bible applies to both.

## The look in one paragraph
Clean 2D cartoon art: **flat fills wrapped in thick dark outlines** (`S().lineW`, 5 units at 1080p), lit like a documentary film. Lit scenes are teal water with pale light rays and drifting particles over an outlined sandy seabed, or a charcoal starfield with outlined planets. Then the film drops into **near-black "dark diagram" shots** where subjects are flat silhouettes with faint inner lines, and **x-ray shots** where one glowing orange figure floats on a teal grid. On top rides a crisp **documentary HUD**: a running depth/altitude counter, a little globe naming the place, leader-line callouts, "SHARK?" / "TEETH ✗" tags and a danger gauge. "You" is a faceless suited figure (blank diver mask, dark astronaut visor) so the viewer becomes the character. The feel: "a calm narrator walking you, step by step, into something that could kill you."

## The three registers (every shot is one of these)
1. **Lit world** (`mode: 'cartoon'`, moods `shallow`, `deep`, `space`, `orbit`, `alarm`, `flesh`): the story happening. Full colour, outlines, light rays, particles.
2. **Dark diagram** (`mode: 'silhouette'` on `voidBg({mood:'black'})`): explanations, suspense and "what you would feel". Subjects are flat `M.sil` silhouettes; creatures fade out of the dark (`alpha` ramp over 1–2 s). Callouts and tags carry the information.
3. **X-ray / scan** (`HUD.xrayGrid` + `mode: 'glow'`, colour `S().ui.gold`): inside a body, a mechanism, a hidden structure. Walls and paths are `HUD.scanLine`s.

Plus **scale shots** (a huge subject with a tiny "you" and `HUD.sizeBar`), **chapter cards** (`HUD.chapterCard` over a dark or space backdrop) and **insert close-ups** (a gauge, a mask, a hand).

## Characters
- **Kinds** (`drawSuit` in `engine/suit2d.js`): `diver` (black suit, yellow tank, teal fins, pale mask, regulator), `astronaut` (white suit, dark visor with reflection, backpack, one accent stripe), `person` (skin head with hair and a simple face, shirt and trousers) for kayakers, fishermen, crew, scientists.
- **"You" is faceless.** Diver mask blank (`eyes` off) and astronaut visor dark by default. Show emotion through the **body**: `swim`, `glide`, `float`, `spread`, `flail`, `curl`, `tread`, plus every pose in `POSES` (`reach`, `point`, `handsOnHead`, `kneel`…). Use `visor: 'clear'` or `eyes: true` only for a rare emotional close-up.
- **Make the hero your own.** Each channel gives "you" a signature look in `scenes/cast.js` (tank colour, fins, suit trim, astronaut stripe). Keep it identical all video and across videos. Never copy another channel's exact character, logo or title cards.
- **Swimming and floating:** `center: true` + `rot: Math.PI/2` lays a figure horizontal, head forward, belly down. Animate with `swimPose(t)` (flutter kick) or `floatPose(t, {base})` (zero-g drift). Nobody is ever frozen.
- **Supporting people** (`person`): one strong shirt colour each, ink-coloured faces, expressions on the beat of the words (`expr`).
- **Scale:** characters are small in establishing shots (s 0.6–0.9 at 1080p) and big in diagrams (s 1.4–2). Outlines are auto-compensated for size.

## Creatures and objects (`engine/creatures2d.js`)
`shark`, `whale` (humpback), `fish` / `school`, `jelly`, `planet` (bands, craters, rings, atmosphere glow, night-side crescent, sketchy interior lines), `asteroid`, `blackHole`. All take `mode`, `color`, `alpha`, `t`, `facing`.
- **New creatures** (orca, squid, eel, alien, ship): build them in the project from `ink2d` (`inked`, `smoothPath`, `detail`, `shadeInside`): one closed body path, fins/tail drawn behind it, **flat fill + at most one belly/shadow tone**, outline, a dot eye with a tiny highlight, 2–5 thin `detail` lines (gills, pleats, panels). Give them the same three modes.
- Big subjects **move**: tails sway (`t`), bodies drift a few px/s, planets spin slowly.

## Environments and light (moods in `engine/styles.js`)
| mood | use | look |
|---|---|---|
| `shallow` | surface to ~40 m, beaches, reefs | teal gradient, pale rays, beige outlined seabed, olive kelp |
| `deep` | twilight / midnight zone | blue-black water, faint rays, grey seabed |
| `black` | dark diagrams, abyss, "you can't see" | near-black, `sil` teal-grey silhouettes |
| `flesh` | inside a mouth / body | deep red-pink, spotlight pool |
| `space` | deep space | charcoal (never pure black) starfield, warm key light |
| `orbit` | near a planet | navy with blue atmosphere glow |
| `alarm` | emergencies, suit/hull failure | red-black, red key light |
| `xray` | scan shots | teal field, cyan lines, orange glow |
- Builders (`engine/env2d.js`): `ocean`, `seabed`, `kelp`, `rock`, `bubbles`, `marineSnow`, `voidBg`, `spotlight`, `starfield`, `space`.
- **Depth = darkness.** Pass `depth` 0–1 to `ocean()` as the story goes deeper, and switch `shallow → deep → black` at the right words. The depth counter must agree.
- One bright accent per shot (light rays, a spotlight pool, a glowing scan, a planet's lit side). The rest stays dark.
- Atmosphere in every water shot (`marineSnow`, bubbles) and every space shot (twinkling stars).

## Camera
- A slow move in every shot: push-in 2–6 %, or a drift of 8–20 units/s. Use `layer(g, cam, depth, fn)` for parallax (backdrop 0.05–0.1, far kelp 0.4–0.5, character plane 1, foreground particles 1.2–1.4).
- Shakes only on impacts (`shake()` for ≤ 0.4 s). No whips except fast escapes.
- Keep "you" on the thirds, facing into the frame. Huge subjects may fill and break the frame.

## HUD (`engine/hud2d.js`) — always inside the shot's `hud(g, t, info)` hook
The `hud()` hook is drawn after the grade, vignette and grain, so it stays crisp white. Point HUD at moving things with `toScreen(cam, depth, point)` and `suitMouth(o)` / `suitPoint(o, name)`.
- `counterBadge`: top-left on every "where are you" shot (DEPTH in M, ALTITUDE / DISTANCE in KM). It counts with `HUD.count()` while the narration descends or climbs, and the number must match what is said.
- `globeInset`: top-right, once per place, popping on the place name (`HUD.wordAt(info, 'Cape')`).
- `infoCallout`: one at a time (two max). Title 1–2 words in CAPS, body ≤ 10 words. Dot on the exact part.
- `tag`: short guesses and verdicts ("SHARK?", "TEETH ✗", "AIR ✓"). Marks land on the spoken word.
- `gauge`: rising danger (PRESSURE, OXYGEN, TEMPERATURE). Needle eases, slight wobble.
- `sizeBar`: every "how big is it" moment. `chapterCard`: one per chapter (matches YouTube chapters).
- Fonts: Fredoka 700 for numbers and titles, Nunito 900 for labels. Colours: white text, `ui.gold` orange for callout titles and dots, `ui.accent` red for ✗ and danger, `ui.good` green for ✓.

## Real footage (`footage` in shots.json, `tools/footage.py`)
Real clips are short proof that this is a real animal or event. They are never the main show.
- **How many:** at most `config.footage.max` (default 15). The reference uses only 5 clips (about 18 s, 3 % of a 10-minute video), so use fewer when no moment truly needs one. Never invent a moment just to reach the maximum.
- **Where:** the first real look at the subject (in the cold open or the subject intro), "this actually happened" moments, things that look best real (a breach, a launch, a planet surface, a drone shot from above), and one late "real world" moment (today's threats, the real animal again).
- **How:** 2–5 s each, a hard `cut` in, and a `cut` or short `dip` out. Natural colours, full frame, slow push-in (`zoom` 0.03–0.06), at most one small label (`"label": "APEX PREDATOR"`). Never two footage shots in a row, and never more than 2 within 30 s.
- **Sources:** NASA (space; no key), Pexels / Pixabay (nature; free keys), Wikimedia Commons (PD / CC0 / CC BY only). Never YouTube, TV or other creators. Every clip's credit goes in `out/footage_credits.txt` for the description.
- If no candidate truly matches the line (wrong species, watermark, text burned in, shaky, low resolution), keep the shot animated.

## Explainer graphics (`engine/info2d.js`, `engine/props2d.js`) — draw them in `hud()` unless they are part of the world
- **Comparisons for every number:** sizes against familiar things (`bus`, a row of `elephant`s, `stickYou`), weights on the `balanceScale` (brain vs `bowlingBall`), small things in an `insetCard` (tooth vs `hand`), and 2- or 3-panel `splitScreen`s ("YOU vs A FLY" / "A SPERM WHALE vs YOU", "SHIP STRIKES · FISHING GEAR · UNDERWATER NOISE").
- **Text devices:** a red underlined `headline` for the question of a section ("WHAT DOES IT EAT?"), `bigWord` for one-word answers ("SQUID.", "YES."), a two-line `titleCard` ("NO LIGHT." / "SO HOW DOES IT HUNT?"), a `factStack` (2–4 lines building on the side, the shocking one in red), a `bracket` for parts ("THE HEAD: ~1/3 OF THE WHOLE ANIMAL"), and `pill`s for names, dates and places.
- **Data:** `counterBox` for every big number, `iconGrid` for populations (count up, then fade most to show loss), `pie` for diets and shares, `meterBar` for loudness, `compareBars` for speeds, `vuMeters` for "volume contests".
- **Dive tools:** `depthRuler` (right side, marker follows the dive), `ringTimer` (breath hold), `stopwatch` ("YOU" in a pool vs the animal).
- **Senses:** `sonarCone` ("a flashlight made of sound"), `radarScan` (green echolocation view with labelled targets, "YOU" in red), `lockOn` brackets ("LOCKED", "TRACKING").
- **Maps:** `mapView` for places (one region highlighted in red with a ring, name and counter).
- **Cutaways:** `sliceReveal` (a scan line reveals the inside: skull, brain, organs), glow mode for x-ray bodies (a green x-ray human with lungs works well for "it hears the air in your lungs").
- **History:** `surfaceSplit` (above/below the waterline), `sailShip` / `steamWhaler` / `rowboat`, a date pill ("THE ESSEX · NOVEMBER 1820 · PACIFIC OCEAN"), `parchment` maps ("Here be Monsters"), `book` covers.
- **Paper and stamps:** `paper` (letter, document, receipt) and red `stamp`s ("NEVER PROVEN", "STOPPED", "MONSTER?", "DENIED").
- **"What would you do?":** the `optionsMenu`. Show all options, highlight one, play it out, cross it out, repeat. End on "there's nothing you could do" or the real answer.
- **Humour beats (1 every 1–2 minutes, never during real danger):** fake UI (`popupUI` "TRANSLATING WHALE…"), absurd paperwork (an official complaint from the whale, a "SPERM WHALE DINER" receipt), `eyesInDark`, the stick-figure `stickYou` in cutaways, and a prop on the animal (a straw hat for "gardening the ocean").

## Editing and structure
"Why you'd never want to meet / survive / visit X" format (the sperm whale video, 10 min): cold open as "you" with reassuring ✓ tags ("SHARKS: RARE ✓", "NOTHING IS HUNTING YOU ✓") that turn into the threat ("IT KNOWS WHERE YOU ARE") → "DANGEROUS ___?" question with real footage → size and anatomy → what it eats → how deep and how long → its senses → its intelligence → history (real events, dated) → **"What would you do?"** options game → reality check ("no pattern of hunting humans") → the real danger (usually us) → its role in the world → recap words ("LISTENING · TALKING · REMEMBERING") → end screen with a question and a WATCH NEXT box.

General shape: **cold open in second person** ("Picture this. You're…" lit world → the hit → dark diagram of what you'd feel) → **chapter cards** for each danger (lit world for the event, dark diagram or x-ray for the explanation, a scale shot for size) → **"What would you actually do?"** ending with the survival steps as callouts/tags → end card.
- **Build-ups beat cuts:** the reference has only ~35 hard cuts in 10 minutes. Most scenes hold 5–20 s while labels, counters, comparisons and stamps arrive on the spoken words, with the camera drifting. Cut when the subject or place changes, not to show the next fact.
- Transitions: `cut` by default. `dip` (to black) when changing worlds or entering a dark diagram, `fade` for slow reveals, `flash` into x-ray. Bars: `none` (full frame), `scope` only for the single biggest moment.
- Real footage, if the creator adds it, is cut in during editing. The studio never imports video.

## 9:16
Use `V(h, v)` for every aspect-dependent number. Keep the subject in the middle third, the counter top-left below the safe margin, the globe/gauge top-right, and nothing important in the bottom 20 % (captions).

## Don'ts
No stick figures (`drawFigure` from rig2d is legacy, kept only for old projects). No rim lights, letterbox bars or film-grain heaviness. No gradients on characters or creatures (only the visor, disk and glows). No pure-black space (charcoal). No walls of text, no more than two callouts at once. No HUD drawn in `draw()` (it gets darkened by the vignette). No footage from YouTube, TV or other creators, and no footage marathons. No static shots or frozen figures. No hard-coded colours outside `mood()` / `S()` / `cast.js`. No `Math.random()` or `Date.now()` (use `rng(seed)` and `t`).
