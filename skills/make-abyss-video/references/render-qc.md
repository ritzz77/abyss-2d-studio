# Rendering, QC and troubleshooting

## Render

**Preview first.** `node render.mjs --project projects/my-video --from 0 --to 30 --scale 0.5` writes `build/preview.mp4`. Watch it (or sample stills). Then send the user a preview or a contact sheet before the long final render.

**Final render:**
```bash
node render.mjs --project projects/my-video [--workers N] [--format jpeg]
python audio/mix.py --project projects/my-video        # builds music + SFX, mixes, muxes -> out/<title>.mp4
```
- Workers default to half the CPU threads (max 8). Each worker is a separate Chromium. Lower the count if RAM is short (about 0.6–1.5 GB per worker at 1080p, more at 4K).
- On machines without a GPU (most Linux servers), Chromium uses SwiftShader (`--gl swiftshader`, the default on Linux). On Windows and macOS desktops the GPU is used (`--gl auto`).
- **Speed guide** (frames = seconds × 24): roughly 1–2 frames/s at 720p on a small cloud CPU, so a 10-minute 1080p video can take hours there. A modern 8-core desktop is ~4–8× faster. Glow mode and big blurs are the most expensive things. Long renders should run in the background (`nohup … &` or a separate terminal) while you poll the log.
- `--format jpeg` speeds up capture (~1.5×) with negligible quality loss.
- **Partial re-render after a fix:** re-run the whole video (simple and safe), or render only the changed range with `--from/--to --out build/fix.mp4` and splice it in with ffmpeg if you're comfortable.
- **Final QC:** `ffprobe` duration ≈ the shots.json duration, audio present, then make a contact sheet of the final file with ffmpeg (`-vf fps=1/10,scale=320:-1,tile=6x5`) and look at it.

## QC checklist (run on every contact sheet)
- [ ] No `MISSING SHOT` or red `ERROR` frames, and the console printed no shot errors.
- [ ] Each picture matches its `line`, and the key action or HUD element lands on the key word.
- [ ] Everything in lit scenes has the dark outline; nothing is a stick figure; no gradients on characters or creatures.
- [ ] "You" has the channel's signature look and is readable (not lost against the background, not cut off, not under HUD).
- [ ] Value structure: mostly dark with 1–3 bright accents; depth/darkness matches the counter; space is charcoal, not pure black.
- [ ] Every shot has camera motion and atmosphere (particles, bubbles, twinkling stars, swaying kelp, moving creatures).
- [ ] HUD is crisp white (drawn in `hud()`), inside the safe area, never covering the subject. At most two callouts at once; titles 1–2 words, bodies ≤ 10 words. Numbers match the narration.
- [ ] Register variety: no more than 3 consecutive lit, dark-diagram or x-ray shots.
- [ ] 9:16: subjects in the middle, nothing important under the captions.
- [ ] Footage: ≤ `footage.max` clips, 2–5 s each, never back to back, the clip really shows what the line says (right animal/planet, no watermark, no burned-in text, not shaky), `footage.py check` says OK, and `out/footage_credits.txt` exists.
- [ ] Info graphics: every spoken number has a counter or comparison; text cards are short; no more than 3 graphic elements arriving at once.
- [ ] Audio: voice clear, music ducked, ambience bed continuous per world, no SFX pile-ups, final loudness about −14 LUFS.

## Troubleshooting
- **FOOTAGE NOT PREPARED frame** → run `python tools/footage.py prepare --project projects/<slug>` (always after changing shot timing).
- **Footage search finds nothing / 401 / 403** → Pexels/Pixabay need keys (keys.json or environment). NASA and Wikimedia need no key but need internet. Try simpler English queries ("whale underwater", "rocket launch"). If still nothing fits, keep the shot animated.
- **Footage looks too orange/teal** → the style grade is tinting it. Set `"grade": false` on that shot.
- **Fonts look like serif defaults** → the `@fontsource` packages are missing. Run `npm install` in abyss-2d-studio.
- **`Player failed to boot`** → read the message. Usually it's a JSON syntax error in shots.json/config.json or an import path in a scene. Scene import errors are listed at the end of a render.
- **HUD looks grey or dim** → it is being drawn inside `draw()`. Move it into the shot's `hud(g, t, info)` hook.
- **Callout dot misses the part** → the subject is inside a camera `layer`. Map the point with `toScreen(cam, depth, point)` using the same `cam` as `draw()`.
- **Outlines too thin / thick** → change `lineW` in the style (`engine/styles.js`), not per shot.
- **Out of memory or crashes at 4K** → use `--workers 1` or `2`, and avoid huge glow/blur on 4K.
- **Whisper slow** → use `--model base`. **Script match < 90%** → the wrong script or audio. Ask the user.
- **The video is longer or shorter than the audio** → `story.duration` must equal the last shot's `end`. Re-run `beats.py --force` or fix by hand.
- **Windows paths** → quote paths with spaces. Use `python` (or `py -3`) instead of `python3`.
