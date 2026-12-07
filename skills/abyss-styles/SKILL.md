---
name: abyss-styles
description: "Use when the user runs /abyss-styles or, for an Abyss-style video (outlined cartoon ocean / space documentary), asks to \"show me style options\", \"compare the looks\", \"pick a colour style\", \"make it darker / colder / more purple / more red\", \"make the outlines thicker\", \"create a custom style\" or \"change the colour grade\". Renders the same shots of the user's story in the six presets (abyss, trench, void, nebula, crimson, soft) as a comparison grid, records the choice, and builds custom styles."
metadata:
  version: "0.2.0"
  author: Ritesh (built with Claude)
---

# /abyss-styles: render style options and lock the look

Work inside `abyss-2d-studio/` on the active project (`projects/<slug>`; if several exist, ask which one). Shared references are in `../make-abyss-video/references/` relative to this skill's base directory.

## 1. Make sure there is something representative to show
The grid uses the user's own shots, never the bundled example. If the project has fewer than 3 finished shots, first build (following `../make-abyss-video/references/style-bible.md` and `engine-api.md`):
- `scenes/cast.js` and the 1–2 most-used sets,
- a lit-world wide with "you" and the counter, a dark-diagram shot with a callout, and an x-ray, scale or space shot.

Pick one time inside each shot (about 45% through it) for the grid columns.

## 2. Render the grid
```bash
node render.mjs --project projects/<slug> --styles abyss,trench,void,nebula,crimson,soft --at <t1>,<t2>,<t3> --scale 0.5
```
Open `build/styles/style_grid.png` (one row per style) and check it, then send it to the user with one line each:
- **abyss — Abyss Teal:** teal water, pale light rays, near-black depths, orange HUD accents (the reference look).
- **trench — Cold Trench:** darker, colder, desaturated; for the deepest, scariest sections.
- **void — Deep Void:** charcoal-grey space, soft white stars, warm sunlit planets, cool rims.
- **nebula — Violet Nebula:** violet-magenta space haze, teal highlights, stronger glow; awe and alien sections.
- **crimson — Crimson Alert:** red-tinted danger grade; attacks, emergencies, the climax.
- **soft — Soft Flat:** no black outlines, flat grey shapes with a faint light edge, very dark navy water (the sperm-whale-video look).

Outlines can also be switched off for any colour style with `"outlines": false` in config.json.

Ask which they want (AskUserQuestion when available). Mixed videos (ocean and space) usually pick one style for the whole video and rely on the per-shot moods (`shallow`, `deep`, `black`, `space`, `orbit`, `alarm`…) for the world changes.

## 3. Save or customise
- Preset chosen → set `"style"` in `projects/<slug>/config.json`.
- Tweaks requested → add a new entry to `STYLES` in `engine/styles.js`. Copy the closest preset, give it a new id and a `name`/`desc`, then adjust:
  - `moods` overrides (per mood: `sky` gradient, `key` light rays, `floor` seabed, `life` kelp, `sil` silhouette colour, `glow`, `fog`, `practical`),
  - `lineW` (outline thickness at 1080p; 4–7 works), `ink` (outline colour),
  - `grade`: `lift` [r,g,b] tints the shadows, `gain` [r,g,b] tints the highlights, `gamma` [r,g,b], `sat`, `contrast`, `vignette`, `grain`,
  - `ui` colours (`gold` = callout/HUD accent, `accent` = red ✗ and danger, `good` = green ✓, `blueprint` + `bpBg` = x-ray grid).

  Re-render with `--styles <newid>,<closest preset> --at …` so the user can compare, iterate until they're happy, then set it in config.json. `tools/verify_kit.py` will now report `engine/styles.js` as changed; that's expected.

Scenes only follow a style switch if they take colours from `mood()` / `S()`. If one shot ignores the style, find the hard-coded colours in it and replace them.
