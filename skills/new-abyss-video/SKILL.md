---
name: new-abyss-video
description: "Use when the user runs /new-abyss-video or asks to start a new Abyss-style video (outlined cartoon ocean or space dread documentary): \"set up a video from this voiceover\", \"timestamp my voiceover\", \"transcribe and time my narration\", \"import my SRT/timestamped script\", or \"plan the shots for my ocean / space script\". Covers intake, installing or checking the Abyss studio, creating the project, word-level timestamps (Whisper or a timestamped script), and the story breakdown with the shot list and HUD plan."
metadata:
  version: "0.2.0"
  author: Ritesh (built with Claude)
---

# /new-abyss-video: intake → install → timeline → story breakdown

This command covers stages 1–4 of the Abyss 2D Studio pipeline. Shared references live in the sibling skill folder `../make-abyss-video/references/` (relative to this skill's base directory), and the studio kit lives in `../make-abyss-video/kit/`.

## 1. Intake
Ask once (AskUserQuestion when available), skipping anything the user already said:
- **Voiceover file** (required).
- **Script:** timestamped (SRT, VTT, JSON, or TXT with `[mm:ss]`), plain text, or none.
- **World:** ocean, space or both (default style `abyss` for ocean, `void` for space).
- **Aspect:** 16:9 or 9:16.
- **Resolution:** 720p / 1080p / 1440p / 2160p.
- **Captions:** default on for 9:16.
- **Look:** outlined or soft flat (no outlines).
- **Real footage:** on (up to 15, fewer if not needed) or off. Optional free Pexels/Pixabay keys (`../make-abyss-video/references/install.md` → Footage keys).
- **Music:** generated, own file, or none. **SFX:** on or off.
- **Title.**

Defaults: 16:9, 1080p, generated music + SFX, no letterbox bars.

## 2. Studio
If `abyss-2d-studio/render.mjs` doesn't exist in the workspace, follow `../make-abyss-video/references/install.md` in full. Otherwise run `python tools/doctor.py` inside it and fix anything reported.

## 3. Project and timestamps (inside `abyss-2d-studio/`)
```bash
python tools/new_project.py --name <slug> --voice "<voiceover>" [--script "<script>"] --aspect <16:9|9:16> --resolution <res> --style <abyss|void> --title "<title>" [--captions]
```
- **Timestamped script** → `python tools/parse_script.py --project projects/<slug> --script projects/<slug>/input/script.<ext>`. It accepts SRT, VTT, JSON (`[{start,end,text}]`, `{segments}`, `{words}`) and TXT lines like `[00:12.5] text`, `00:12 - 00:15 text` or `00:00:12,500 --> 00:00:15,000 text`. If the parser reports no timestamps, fall back to the plain-script route.
- **Plain script** → `python tools/transcribe.py --project projects/<slug> --script projects/<slug>/input/script.txt --lang <code> --model small`. It keeps the script's exact words with Whisper timing. Require ≥ 90% match; if lower, tell the user the script and audio differ.
- **No script** → `python tools/transcribe.py --project projects/<slug> --lang <code> --model small` (`base` for speed, `large-v3` for difficult audio). The first run downloads the model.

Open `timeline/transcript.txt` and confirm it reads correctly and ends near the voiceover length. Then run `python tools/beats.py --project projects/<slug>` (add `--force` to overwrite an existing shots.json).

## 4. Story breakdown
Read `../make-abyss-video/references/style-bible.md` and `../make-abyss-video/references/story-breakdown.md` fully, then:
1. Write `projects/<slug>/story/bible.md`: logline and tone, the cast (`kind` + signature look; "you" keeps the channel's look), worlds with moods and where they get darker, big subjects, the HUD and explainer-graphics plan (counters, comparisons, fact stacks, maps, callouts, tags, gauges, chapter cards, the options menu, humour beats), the footage plan (which lines, with search queries) and the music plan. Set `config.json` → `outlines` and `footage`.
2. Write `projects/<slug>/scenes/cast.js`.
3. Rewrite `projects/<slug>/story/shots.json` following the pacing rules (build-ups over cuts). Mark footage shots with `"footage": {"query": "…"}`. Every shot needs a concrete `scene` description naming its register (lit world / dark diagram / x-ray / scale / chapter), plus transitions, sfx and amb.
4. Send the user a 5–10 line summary: the cast, the worlds, the big subjects, the shot count, and the highlights per chapter.

Finish by saying the next step is `/abyss-styles` (or continue with the full pipeline in the `make-abyss-video` skill if the user asked for the whole video).
