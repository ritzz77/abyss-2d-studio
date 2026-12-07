---
name: abyss-sound
description: "Use when the user runs /abyss-sound or, for an Abyss-style video (ocean / space dread documentary), asks to \"add music\", \"add sound effects\", \"add underwater / space ambience\", \"design the sound\", \"change the music mood\", \"use my own music\", \"the music is too loud/quiet\", \"remix the audio\", or \"redo the soundtrack\". Plans mood-based generated music, places SFX (including bubbles, sonar, rumble, whale call, creak, radio, alarm) and ambience beds on the shot list, mixes them under the voiceover with ducking and loudness normalisation, and muxes the final MP4."
metadata:
  version: "0.2.0"
  author: Ritesh (built with Claude)
---

# /abyss-sound: music, SFX, ambience and the final mix

Work inside `abyss-2d-studio/` on the active project. Read `../make-abyss-video/references/sound-design.md` (relative to this skill's base directory) first.

## 1. Music plan
- Read `story/bible.md` and the shot list, then write `story/shots.json` → `"music"`: contiguous sections `{start, end, mood, intensity}` that change at story turns (cold open, the hit, each chapter, the scale reveal, the climax, the "what would you do" ending), typically every 30–90 s.
- Moods: `mystery, tension, action, wonder, hopeful, sad, triumph, playful, calm, dark, epic`. This style lives mostly in `mystery`, `tension` and `dark`, with `wonder` for scale and space beauty and `calm` for endings. Intensity 0–1 adds pulse, arpeggios and drums; keep it ≤ 0.6 except at the climax.
- Audition a mood: `python audio/music.py --mood dark --intensity 0.5 --dur 20 --out build/test_dark.wav`, and send the WAV if the user wants to listen.
- **User's own track:** copy it into `projects/<slug>/input/` and set `config.json` → `"music": {"enabled": true, "file": "input/<n>.mp3", "gainDb": -18}`. It loops or trims, and the end fades.
- **No music:** `"music": {"enabled": false}`.

## 2. SFX and ambience
- Per shot: `"sfx": [{"at": <s from shot start>, "name": "<effect>", "gain": -8}]` (optional `dur`, `seed`, `pitch`; `name` may be a path to the user's own WAV/MP3 inside the project). Per shot ambience: `"amb": {"name": "underwater|spacehum|rumble|hum|wind|roomtone", "gain": -20}`.
- One ambience bed per world on every shot: water → `underwater`, space → `spacehum`, inside a sub, ship or suit → `hum`. Dark diagrams a little quieter (about −24).
- List the library with `python audio/sfx.py --list`, or audition it with `python audio/sfx.py --demo build/sfx_demo`.
- Place cues on actions and graphics: `blip` when a counter, globe or tag appears, `pop` for callouts, `rumble` under silhouette reveals, `sonar` into x-ray shots, `bubbles` on breath and regulator moments, `whalecall` on whale reveals, `creak` for pressure, `radio` for comms, `alarm` + `heartbeat` for suit or oxygen failure, `riser` → `impact` / `stinger` for the hit. Never stack more than ~2 cues at the same instant.

## 3. Mix and mux
Run `python audio/mix.py --project projects/<slug>`. It ducks the music −9 dB and ambience −5 dB under the voice, normalises to `config.loudness` (−14 LUFS default), writes `build/mix.wav`, and, when `build/video_silent.mp4` exists, writes `out/<title>.mp4`. Without a voiceover file it mixes music + SFX only (useful for previews).
- Levels: `config.music.gainDb` (default −18 relative to the voice) and `config.sfx.gainDb` (default −6). Change them by 2–3 dB per iteration.
- QC: listen points or `ffmpeg -i out/<file>.mp4 -af ebur128=framelog=quiet -f null -` (integrated loudness about −14 LUFS) and check that the duration matches the video.
