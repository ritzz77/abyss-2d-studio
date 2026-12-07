---
name: render-abyss-video
description: "Use when the user runs /render-abyss-video or, for an Abyss-style video (outlined cartoon ocean / space documentary), asks to \"build the scenes\", \"check the shots\", \"show me a contact sheet\", \"preview the video\", \"render the video\", \"render in 4K / 9:16\", \"re-render after a fix\", or \"export the final MP4\". Writes or repairs shot code in batches with contact-sheet QC, makes preview clips, runs the full frame-by-frame render, and muxes the final video with sound."
metadata:
  version: "0.2.0"
  author: Ritesh (built with Claude)
---

# /render-abyss-video: build, QC, preview and final render

Work inside `abyss-2d-studio/` on the active project (`projects/<slug>`; if several exist, ask which one). Shared references are in `../make-abyss-video/references/` relative to this skill's base directory. Read `engine-api.md`, `style-bible.md` and `render-qc.md` before writing or fixing scenes.

## 1. Build or repair shots (batches of 8–12)
- List what's missing: `node render.mjs --project projects/<slug> --sheet --scale 0.4`. The console lists MISSING shots and shot errors, and `build/sheets/sheet_XX.png` shows one still per shot.
- Write `scenes/sets/*.js` and `scenes/shots/NN_name.js` (`registerShot(id, { draw, hud })` for each shot id). Put all HUD (counters, globes, callouts, tags, gauges, size bars, chapter cards) in `hud()` so it stays crisp. Study `examples/abyss-demo/scenes/` for working patterns.
- After each batch, re-run the sheet and **open every sheet PNG** against the QC checklist in `render-qc.md`. Fix and repeat until there are no MISSING or ERROR frames and every shot passes.
- To check motion, use `--stills t1,t2,t3` (several moments of one shot) or `--from A --to B --scale 0.5` (writes `build/preview.mp4`).

## 1b. Real footage
Footage shots (`"footage"` in shots.json) need no scene file. Find clips with `python tools/footage.py search … / pick …` (look at each `footage/candidates/<id>/sheet.png` yourself before picking; see `../make-abyss-video/SKILL.md` → Stage 6b), then run `python tools/footage.py prepare --project projects/<slug>` and `check`. Re-run `prepare` after any timing change. A red FOOTAGE NOT PREPARED frame means `prepare` hasn't run.

## 2. Preview checkpoint
Render `node render.mjs --project projects/<slug> --from 0 --to 30 --scale 0.5` and send the user the preview, or the contact sheets, before the long render. Mention the expected render time (speed guide in `render-qc.md`: frames = seconds × 24; about 1–2 frames/s at 720p on a small cloud CPU, much faster on a desktop).

## 3. Final render
- To change resolution or aspect, edit `projects/<slug>/config.json` (`resolution`, `aspect`). Switching aspect needs a fresh sheet review, because 9:16 framing differs.
- Run `node render.mjs --project projects/<slug> [--workers N] [--format jpeg]` and run it in the background for anything over a minute or two: `nohup node render.mjs --project projects/<slug> > build/render.log 2>&1 &`. Poll the log and report progress and ETA at sensible intervals. If background processes get killed in this environment, render in ranges (`--from A --to B --out build/part_N.mp4`) and join them with ffmpeg's concat demuxer into `build/video_silent.mp4`.
- Use fewer workers if memory is tight (about 1–1.5 GB each at 1080p, more at 4K). With no GPU, add `--gl swiftshader` (already the Linux default).
- Output: `build/video_silent.mp4`. The end of the log lists any shot errors. Fix them and re-render if there are any.

## 4. Sound, mux and deliver
Make sure the music plan, ambience beds and SFX are set (see `/abyss-sound`), then run `python audio/mix.py --project projects/<slug>`, which writes `out/<title>.mp4`. QC: `ffprobe` duration ≈ `story/shots.json` duration, an audio stream is present, and a contact sheet of the final file (`ffmpeg -i out/<file>.mp4 -vf fps=1/10,scale=320:-1,tile=6x5 -frames:v 1 build/final_sheet.png`) looks right. Run `python tools/footage.py credits --project projects/<slug>` if the video has footage. Send the MP4 (and `out/footage_credits.txt` for the YouTube description) to the user and say in plain words where it was saved.
