# Installing the studio (once per machine or workspace)

The studio is a small Node + Python toolkit that ships inside this plugin, in the `kit/` folder of the `make-abyss-video` skill. Copy it into a writable workspace folder, because the plugin folder may be read-only and the studio needs `node_modules`, projects and renders next to it.

## 1. Locate the kit
- The kit is `kit/` inside the `make-abyss-video` skill's base directory. Stage commands (`new-abyss-video`, `abyss-styles`, `render-abyss-video`, `abyss-sound`) reach it at `../make-abyss-video/kit/` from their own base directory.
- If the path is unclear, search for it: `find / -path "*make-abyss-video/kit/render.mjs" 2>/dev/null | head -1` (Linux/macOS/Cowork VM), or `Get-ChildItem -Recurse -Filter render.mjs -Path $HOME\.claude | Select-Object -First 1` (PowerShell).

## 2. Choose the workspace and copy
- Use the user's connected project folder if there is one, otherwise the current working directory. Create `abyss-2d-studio/` there.
- If `abyss-2d-studio/` already exists with `render.mjs` inside, it's already installed. Skip to step 4 (doctor), and never overwrite the user's `projects/` folder.
- Copy all of `kit/` into it: `cp -r "<kit>/." abyss-2d-studio/` (bash) or `Copy-Item -Recurse "<kit>\*" abyss-2d-studio\` (PowerShell).
- Run `python tools/verify_kit.py` inside `abyss-2d-studio/`. It must report every file verified (e.g. 40/40). If anything is missing or mismatched, copy those files again.

## 3. Install dependencies
Tell the user, in one short list, what is being installed and why: ffmpeg (video/audio encoding), Node.js packages (renderer, Three.js, fonts), a headless Chromium (draws the frames), and numpy, scipy and faster-whisper (sound synthesis and timestamps).

| Need | Windows | macOS | Linux |
|---|---|---|---|
| ffmpeg + ffprobe | `winget install --id Gyan.FFmpeg -e` (then open a new terminal) | `brew install ffmpeg` | `sudo apt-get install -y ffmpeg` |
| Node.js ≥ 18 | `winget install OpenJS.NodeJS.LTS` | `brew install node` | nodesource or distro package |
| Python ≥ 3.9 | python.org installer | `brew install python` | distro package |
| JS packages | `npm install` (inside abyss-2d-studio) | same | same |
| Headless Chromium | `npx playwright install chromium` | same | same (`npx playwright install-deps chromium` if libraries are missing) |
| Python packages | `python -m pip install numpy scipy faster-whisper` | same | add `--break-system-packages` on managed Pythons |

## 4. Check and self-test
1. `python tools/doctor.py`. Use `python3` where `python` isn't Python 3, and `py -3` on some Windows setups. Repeat until every line is OK. `python tools/doctor.py --install` runs the npm, playwright and pip fixes automatically.
2. Self-test: `python tools/footage.py prepare --project examples/abyss-demo`, then `node render.mjs --project examples/abyss-demo --sheet --scale 0.4`. It should write `examples/abyss-demo/build/sheets/sheet_01.png` and `sheet_02.png` with 26 finished frames (the first 7: (outlined seabed with a diver and depth counter, a silhouette diver with a REGULATOR callout, a shark silhouette with tags, a whale with a size bar, an orange x-ray diver, an astronaut over a ringed planet, a black-hole chapter card; then a footage test clip and one frame for each v0.2 graphic: bus scale, fact stack, squid, dive ruler, radar, loudness meter, options menu, the Essex, icon grid, pie + popup, split screen, map, balance scale, complaint letter, title card, parchment, x-ray slice, end screen) and print no errors. Open the PNG to confirm, then delete `examples/abyss-demo/build/`.
3. Whisper downloads its model the first time it runs (~75 MB for `base`, ~500 MB for `small`). That needs internet access to huggingface.co.

## Notes
- On Linux servers and the Cowork VM there's no GPU. Chromium uses SwiftShader automatically (`--gl swiftshader` is the Linux default), so everything works, just slower.
- Disk: ~600 MB for node_modules + Chromium, plus renders (a 10-minute 1080p video is ~150–300 MB).
- Updating: when the plugin is updated, copy the new `kit/` over the existing install. It never touches `projects/`, so the user's videos are safe. Custom styles added to `engine/styles.js` would need re-adding, so check first.
- This studio lives in its own folder (`abyss-2d-studio/`) and never touches an existing `aitrends-2d-studio/` install, so both plugins can be used side by side.

## Footage keys (optional)
NASA and Wikimedia Commons footage need no key. Pexels and Pixabay each need a free API key: the user signs up on pexels.com/api and pixabay.com/api/docs, then either sets `PEXELS_API_KEY` / `PIXABAY_API_KEY` as environment variables, or Claude writes them into `abyss-2d-studio/keys.json` (`{"pexels": "…", "pixabay": "…"}`) when the user pastes them. Never print the keys back, never put them in a project folder, and never share keys.json. Without keys, footage search uses NASA and Wikimedia only.
