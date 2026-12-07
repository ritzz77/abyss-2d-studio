# Abyss 2D Studio

A sister plugin to aiTrends 2D Studio. It uses the same pipeline (voiceover → Whisper timestamps → story breakdown → code-drawn shots → render → music/SFX → MP4) with a new look: clean outlined 2D cartoon art for deep-ocean and deep-space dread documentaries.

## Commands
| Command | What it does |
|---|---|
| `/abyss-2d-studio:make-abyss-video` | The whole video, start to finish |
| `/abyss-2d-studio:new-abyss-video` | Setup, timestamps, story and shot plan |
| `/abyss-2d-studio:abyss-styles` | Compare the 5 colour styles on your own shots, or make a custom one |
| `/abyss-2d-studio:render-abyss-video` | Build shots, contact sheets, preview, final render |
| `/abyss-2d-studio:abyss-sound` | Music, sound effects, ambience, final mix |

## What's inside
- **Look:** thick dark outlines, flat colours, teal water with light rays, near-black "dark diagram" shots, orange x-ray scans, charcoal starfields.
- **Characters:** diver, astronaut, person (swim, float, flail, curl, tread + all standard poses), each drawable as cartoon, silhouette or glow.
- **Creatures and objects:** shark, humpback whale, fish schools, jellyfish, planets with rings, asteroids, black hole.
- **HUD:** depth/altitude counter, location globe, callout boxes, SHARK? / TEETH ✗ tags, danger gauge, size bar, chapter cards, x-ray grid.
- **Styles:** abyss (default), trench, void (space), nebula, crimson, soft (no outlines). Outlines can be switched off for any style.
- **Real footage (v0.2):** Claude finds, checks and downloads up to 15 short clips per video from NASA, Pexels, Pixabay and Wikimedia Commons, cuts them in, and writes the credits for your description. NASA and Wikimedia need no key; Pexels and Pixabay need a free key.
- **Explainer graphics (v0.2):** bus/elephant/balance-scale comparisons, split screens, fact stacks, brackets, headlines, pie charts, icon-grid counters, loudness and volume meters, depth ruler, breath timer, sonar and radar views, lock-on brackets, maps, x-ray slice reveals, history scenes with sailing ships, paper props, rubber stamps, the "YOUR OPTIONS" menu, fake popups, end screen.
- **New creatures (v0.2):** sperm whale, squid, orca.
- **Sound pack:** underwater, bubbles, rumble, whalecall, sonar, creak, spacehum, radio, alarm (plus all the original effects).

## Install
Install this folder (or the zip) the same way you installed aiTrends 2D Studio. On first use it copies its studio into an `abyss-2d-studio/` folder in your workspace. It never touches your `aitrends-2d-studio/` folder, so both plugins work side by side.

## Make it yours
Set your channel's hero look once in each project's `scenes/cast.js` (tank colour, fins, suit trim, astronaut stripe) and keep it the same in every video. That is your channel's identity; don't copy another channel's exact character, logo or title cards.

## Self-test
Inside `abyss-2d-studio/`: `node render.mjs --project examples/abyss-demo --sheet --scale 0.4` → 7 frames, no errors.
