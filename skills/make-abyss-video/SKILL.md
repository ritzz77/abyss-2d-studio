---
name: make-abyss-video
description: "Use this skill when the user wants a narrated animated video in the Abyss style: clean 2D cartoon art (outlined, or soft flat with no outlines) for deep-ocean or deep-space dread documentaries, with divers or astronauts, sharks, sperm whales, squid, planets and black holes, dark silhouette diagrams, x-ray shots, a documentary HUD (depth counter, globe, callouts, tags, gauges), explainer graphics (comparisons, fact stacks, maps, sonar, options menus, stamps) and up to 15 short real-footage clips it finds and downloads itself (NASA, Pexels, Pixabay, Wikimedia). Triggers: \"make an Abyss video\", \"Depth Theory-like style\", \"Why You'd Never Want To Meet A ___ video\", \"animate my ocean / space script\", \"make my space channel video\", or \"do the whole video\" with this plugin. Full pipeline: install, timestamps, story, style, scenes, footage, render, music, SFX, final MP4 (16:9 or 9:16, 720p to 4K). Not for the stick-figure aiTrends look."
metadata:
  version: "0.2.0"
  author: Ritesh (built with Claude, forked from aiTrends 2D Studio)
---

# Abyss 2D Studio: full video pipeline

Turn a voiceover (plus an optional script) into a finished MP4 where every frame is drawn by code (HTML canvas), captured frame by frame in headless Chromium and encoded with ffmpeg. No image or video generation models are used, so characters stay consistent and text stays crisp. Invent the visuals fresh for every script; only the style is fixed.

**Bundled resources (this skill's base directory):**
- `kit/`: the tested studio (renderer, engine, tools, audio, the `examples/abyss-demo` reference project). Install it into the workspace as `abyss-2d-studio/` (see `references/install.md`). It never touches an existing `aitrends-2d-studio/` folder.
- `references/install.md`: install, dependency table, doctor, self-test.
- `references/style-bible.md`: **the look** (three registers, characters, creatures, moods, camera, HUD, structure, 9:16, don'ts). Read it fully before designing any shot.
- `references/story-breakdown.md`: writing `story/bible.md` and `story/shots.json`, shot vocabulary and pacing.
- `references/engine-api.md`: the scene API (`ink2d`, `suit2d`, `creatures2d`, `env2d`, `hud2d`), config and shots.json schemas.
- `references/sound-design.md`: the music plan, SFX library (with the ocean/space pack), ambience and levels.
- `references/render-qc.md`: preview and final render, speed guide, QC checklist, troubleshooting.

The footage tool is `kit/tools/footage.py` (search → pick → prepare → check → credits).

Stage commands from this plugin re-run one stage: `/new-abyss-video` (stages 1–4), `/abyss-styles` (5), `/render-abyss-video` (6 and 8), `/abyss-sound` (7). When running end to end, follow this file and load references as each stage needs them.

## Golden rules
1. **Keep the narration intact.** Never rewrite, add, drop or reorder spoken words. Every shot illustrates the words spoken while it is on screen.
2. **Same style, new pictures.** Invent worlds, creatures, actions and HUD from this script. Use `examples/abyss-demo` only to learn the API.
3. **Show what is said, literally.** Numbers become counters, size bars and gauges; parts of gear or anatomy become callouts; guesses become tags; mechanisms become x-ray shots.
4. **Draft, look, fix, then render.** Open contact sheets and stills yourself (read the PNGs) before any full render. Rendering is slow; looking is fast.
5. **Three user checkpoints:** setup choices, style choice from rendered samples, and the preview before the final render. If the user is away, take the defaults, state what was assumed, and continue.
6. **Files are the truth.** Each video lives in `abyss-2d-studio/projects/<slug>/`, and `story/shots.json` owns all timing.

## Stage 1: Intake
Ask once (AskUserQuestion when available) for:
- **Voiceover file** (required).
- **Script:** timestamped (SRT/VTT/JSON/TXT with `[mm:ss]`), plain text (best: aligned to the audio, keeping exact wording), or none (transcribed).
- **World:** ocean, space or both (sets the default style: `abyss` for ocean, `void` for space).
- **Aspect:** 16:9 or 9:16.
- **Resolution:** 720p / 1080p (recommended) / 1440p / 2160p (4K). Mention that higher resolutions take much longer to render.
- **Captions:** default on for 9:16, off for 16:9.
- **Look:** outlined (default) or soft flat with no outlines (`soft` style or `"outlines": false`).
- **Real footage:** on (default, up to 15 clips, fewer when not needed) or off. Pexels/Pixabay keys are optional (see install.md → Footage keys); NASA and Wikimedia work without keys.
- **Music:** generated, the user's own file, or none. **SFX:** on or off.
- **Title.**

Defaults: 16:9, 1080p, 24 fps, generated music + SFX, style `abyss` (ocean) or `void` (space), no letterbox bars.

## Stage 2: Install or check the studio
Follow `references/install.md`: copy `kit/` to `abyss-2d-studio/` in the workspace (skip if already present), install dependencies, run `python tools/verify_kit.py` and `python tools/doctor.py`, then run the example self-test. Report what was installed in one short list.

## Stage 3: Project + timeline
Run inside `abyss-2d-studio/`. Use `python3` where `python` isn't Python 3.
```bash
python tools/new_project.py --name <slug> --voice "<voiceover path>" [--script "<script path>"] --aspect 16:9 --resolution 1080p --style abyss --title "<title>" [--captions]
```
- Timestamped script: `python tools/parse_script.py --project projects/<slug> --script projects/<slug>/input/script.<ext>`
- Plain script: `python tools/transcribe.py --project projects/<slug> --script projects/<slug>/input/script.txt --lang en --model small`. The match must be ≥ 90%; if it's lower, tell the user the script and audio differ.
- No script: `python tools/transcribe.py --project projects/<slug> --lang en --model small` (`base` on slow machines, `large-v3` for hard audio).

Check `timeline/transcript.txt` (its end should be near the voiceover length), then run `python tools/beats.py --project projects/<slug>` to get the beat sheet and a draft `story/shots.json`.

## Stage 4: Story breakdown
Read `references/style-bible.md` and `references/story-breakdown.md`. Write `story/bible.md` (logline, cast with `kind` + signature look, worlds with moods, big subjects, HUD plan, chapters, music plan). Write `scenes/cast.js`. Rewrite `story/shots.json`: contiguous shots, cut on phrase boundaries 0.1–0.2 s early, a median of 2.5–4 s, an establishing shot with the counter for each new world or depth, a mix of the three registers, and a concrete `scene` description for each. Send the user a 5–10 line plan summary and continue unless they object.

## Stage 5: Style choice
Build the 1–2 most-used sets plus 3 representative shots (a lit-world wide with "you" and the counter, a dark-diagram shot with a callout, and an x-ray, scale or space shot). Then render:
```bash
node render.mjs --project projects/<slug> --styles abyss,trench,void,nebula,crimson,soft --at <t1>,<t2>,<t3> --scale 0.5
```
Open `build/styles/style_grid.png`, then show it with one line per style: **abyss** (teal water, pale rays, outlined), **trench** (darker, colder), **void** (charcoal space), **nebula** (violet space), **crimson** (red danger grade), **soft** (no outlines, the sperm-whale-video look). Include `soft` in `--styles` when the user is unsure about outlines. Save the pick in `config.json` → `style`. For tweaks, add a custom entry to `STYLES` in `engine/styles.js` (mood overrides, `lineW`, `ui` colours, and the `grade` lift/gamma/gain, sat, contrast, vignette, grain) and re-render that row. Individual shots can still use any mood; the style only re-grades them.

## Stage 6: Build every shot
Read `references/engine-api.md` and `examples/abyss-demo/scenes/` once. Work in batches of 8–12 shots:
1. Write `scenes/sets/<world>.js` (reusable, built from `env2d`, returning `{ M, gy }`) and `scenes/shots/NN_<n>.js` with `registerShot('<id>', { draw, hud })` for the ids in shots.json. Put every counter, globe, callout, tag, gauge, size bar and chapter card in `hud()`.
2. Run `node render.mjs --project projects/<slug> --sheet --scale 0.5`. Open every `build/sheets/sheet_XX.png` and check it against the QC checklist in `references/render-qc.md`. Fix any MISSING shots, errors printed by the renderer, and composition problems.
3. Check motion with `--stills t1,t2,t3` or `--from A --to B --scale 0.5` (writes `build/preview.mp4`).

Non-negotiables from the style bible:
- Thick dark outlines and flat fills on everything in lit scenes; silhouettes in dark diagrams; glow only in x-ray shots.
- "You" keeps the channel's signature look and is faceless by default.
- Colours from `mood()` / `S()` / `cast.js`.
- A camera move and atmosphere (particles, bubbles, stars, moving creatures) in every shot.
- HUD in `hud()`, synced to words with `HUD.wordAt()` / `wordTime()`, numbers matching the narration.
- `V()` for every aspect-dependent value. No `Math.random` / `Date.now`.

## Stage 6b: Real footage (skip if off)
For each shot marked with `"footage"` in shots.json (at most `config.footage.max`, usually 4–10):
1. `python tools/footage.py search --project projects/<slug> --shot <id> --query "<query>"` (space → `--sources nasa,wikimedia` first; nature → all sources). Use short concrete English queries and try 1–2 alternatives if the first finds nothing good.
2. **Open `footage/candidates/<id>/sheet.png` and look at it yourself.** Pick only a clip that clearly shows what the line says (right species or object, no watermark, no burned-in text, steady, at least 720p). Use `--in` to choose the best seconds.
3. `python tools/footage.py pick --project projects/<slug> --shot <id> --candidate N [--in S] [--label "…"]`.
4. If nothing fits, `python tools/footage.py remove …` and animate that shot instead.
Then run `python tools/footage.py prepare --project projects/<slug>` and `check`, add the footage stills to the next contact sheet, and run `credits` (send the user `out/footage_credits.txt` with the final video for the YouTube description). Re-run `prepare` whenever shot timing changes.

## Stage 7: Sound
Read `references/sound-design.md`. Fill `story/shots.json` → `music` (contiguous mood sections) and add per-shot `sfx` cues and `amb` beds (`underwater` for water, `spacehum` for space). Mixing happens after the final render (Stage 8), or run `python audio/mix.py --project projects/<slug>` now to audition `build/mix.wav`.

## Stage 8: Render and deliver
Read `references/render-qc.md`.
1. Preview: `node render.mjs --project projects/<slug> --from 0 --to 30 --scale 0.5`. Show the user the preview or a contact sheet before the long render.
2. Final: `node render.mjs --project projects/<slug>`. Run it in the background for long videos and poll the log. The log prints fps and ETA, so share the estimate.
3. Run `python audio/mix.py --project projects/<slug>`, which generates music and SFX, ducks the music under the voice, normalises to −14 LUFS and muxes `out/<title>.mp4`.
4. QC the final file: duration matches, audio is present, and a 1-frame-per-10-s contact sheet looks right. Deliver the MP4 (send the file), then give the location in plain words and one line on what to tweak next if needed.

## Defaults and judgement calls
- When unsure about a visual, choose the more literal, more documentary option: a callout for a part, a tag for a guess, a size bar for a size, an x-ray for a mechanism, a silhouette reveal for a threat.
- Keep about 8–16 shots per minute and let scenes build (labels, counters, comparisons arriving on the words). One chapter card per chapter, a comparison for every number, an x-ray or cutaway every 1–2 minutes, a humour beat every 1–2 minutes, and footage only where real proof helps.
- Keep "you"'s look and screen direction consistent within a scene. Depth and darkness only increase until the story surfaces again.
- Prefer re-rendering a fixed shot range over the whole video only when the user is comfortable splicing. Otherwise re-render everything.
