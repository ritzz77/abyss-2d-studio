# Story breakdown (the creative pass)

Read the whole transcript twice. Then write `story/bible.md` (short, practical):
- **Logline and tone.** This style is a calm, second-person dread documentary ("Picture this. You're…"). Say who "you" is in each world (diver, astronaut, swimmer, crew member).
- **Cast table.** For each recurring character: id, `kind` (`diver | astronaut | person`), `look` overrides, signature colour, role. "You" keeps the channel's own signature look (tank colour, fins, stripe) in every video. Put them in `scenes/cast.js`.
- **Worlds and sets.** For each: name, mood (`shallow | deep | black | flesh | space | orbit | alarm | xray`), where the light comes from, 3–6 signature props, and the layers (backdrop → far → character plane → foreground particles). Note when the story goes deeper or darker, and at which words the mood changes.
- **Big subjects.** Each creature or object with its builder (`shark`, `whale`, `planet`…) or a note to build a new one from `ink2d` (style-bible.md → Creatures).
- **HUD plan.** Which counter (DEPTH m / ALTITUDE km / DISTANCE km) and its values through the video, which places get a globe, the 5–15 callouts (title + ≤ 10 words), the tags and gauges, and the chapter cards (they should match the YouTube chapters).
- **Footage plan.** The 0–`config.footage.max` lines that deserve real footage (style-bible.md → Real footage), each with 1–2 search queries ("sperm whale freediver underwater", "humpback whale breach", "Saturn rings Cassini"). Fewer is fine.
- **Act / music plan:** sections with a mood and intensity (sound-design.md). Ambience bed per world (`underwater`, `spacehum`, `hum`, `wind`, `roomtone`).

Then **rewrite `story/shots.json`** (schema in engine-api.md, story/shots.json). For every shot set:
`id, start, end, line, scene` (one concrete sentence: register + subject + action + HUD, e.g. "DARK DIAGRAM: diver silhouette, bubbles, REGULATOR callout on 'mouth'"), `set`, `bars` (`none`), `in` (transition), `sfx`, `amb`, `notes`.

Shot vocabulary (mix them; never more than 3 of one register in a row):
- **Lit world wide** (establishing a place or depth, counter visible), **lit world medium** (the action), **insert** (gauge, mask, hand, eye, crack).
- **Dark diagram** (silhouette + callout/tag): what you feel, what your gear is doing, what the creature is.
- **Silhouette reveal**: a creature fading out of the dark over 1–2 s, a "?" tag first, verdict tags on the words.
- **X-ray**: inside a body or mechanism, glowing figure between scan lines, gauge rising.
- **Scale**: huge subject + tiny you + size bar on every size number.
- **Chapter card**: one per chapter.
- **Footage**: 2–5 s of a real clip as proof. Mark it in shots.json with `"footage": {"query": "…", "label": ""}` and no scene file (the footage tool fills in the rest).
- **Comparison / data / history / paper / options-menu / humour beats**: see style-bible.md → Explainer graphics.

Pacing rules:
- Shots are **contiguous**: each `end` equals the next `start`. The first starts at 0 and the last ends at `duration`, which is the voiceover length plus about 1.5 s.
- Cut on phrase boundaries. Start a shot **0.1–0.2 s before** the phrase it illustrates.
- Target a **median of 3–6 s** per shot. This style builds information on screen instead of cutting: a shot often holds 6–15 s while labels, counters and comparisons arrive word by word. Tense moments: 1–2 s cuts. Reveals and dark diagrams: 3–6 s holds with HUD building up. Never go beyond ~8 s without a new action, HUD element or camera move.
- Every new world or depth opens with an establishing shot that shows the counter.
- Expect roughly **8–16 shots per minute** of narration.

Give the user a 5–10 line summary: the cast, the worlds, the big subjects, the number of shots, and the highlights per chapter. Continue unless they object.
