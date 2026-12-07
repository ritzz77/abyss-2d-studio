"""tools/verify_kit.py — confirm every studio file was written exactly (run right after installing).

  python tools/verify_kit.py
Prints MISMATCH/MISSING for any file that differs from the tested version; copy those files again from the plugin kit folder.
(Line endings and leading/trailing blank lines are ignored. Files you customise later, e.g. engine/styles.js, will of course differ.)
Abyss 2D Studio kit.
"""
import hashlib, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXPECTED = {
    "audio/dsp.py": "589d305d94d8acc3",
    "audio/mix.py": "f5c657707931a525",
    "audio/music.py": "2fb3ce1df2fe5c7d",
    "audio/sfx.py": "7377fbc881339803",
    "engine/core.js": "46b1def4a2ff7de0",
    "engine/creatures2d.js": "fe97dc24cd7be308",
    "engine/env2d.js": "ee1cad23671e2b69",
    "engine/footage2d.js": "e7e3dbdce36b47a2",
    "engine/fx2d.js": "d09f93f6d44366fa",
    "engine/hud2d.js": "04ddceb4230823b7",
    "engine/info2d.js": "cb24397b30f8204b",
    "engine/ink2d.js": "02befc236cad0032",
    "engine/player.js": "16c5e54c2314b840",
    "engine/props2d.js": "414cadbe7ccd83f5",
    "engine/rig2d.js": "ec2a665e0aa8ffed",
    "engine/styles.js": "92f2a8e308f9d753",
    "engine/suit2d.js": "44c009fb04c41eb2",
    "engine/three-kit.js": "02e249e302b95420",
    "engine/ui2d.js": "babd2978a5d2a6db",
    "examples/abyss-demo/config.json": "2b3d4457dc8bdf8a",
    "examples/abyss-demo/footage/credits.json": "68ef55958dd67aca",
    "examples/abyss-demo/footage/s008.mp4": "d1df963f621324b8",
    "examples/abyss-demo/scenes/cast.js": "28c965d4c085a42f",
    "examples/abyss-demo/scenes/sets/seabed.js": "1fbf1d9a07504dcb",
    "examples/abyss-demo/scenes/shots/01_demo.js": "bac8892135da989a",
    "examples/abyss-demo/scenes/shots/02_v02.js": "cac6e02c725883ea",
    "examples/abyss-demo/story/bible.md": "b5d247eb37600d9c",
    "examples/abyss-demo/story/shots.json": "3857f27c1be1fb78",
    "package.json": "881c405c15968323",
    "player.html": "5ffdd7da4a48cd4b",
    "render.mjs": "ba9779c796616616",
    "tools/beats.py": "eb42a8aef4d87584",
    "tools/common.py": "e237321f2f12416e",
    "tools/doctor.py": "ce17e8e1bfcb9b86",
    "tools/footage.py": "e998d1d7f9863966",
    "tools/new_project.py": "f99d42210c4201bb",
    "tools/parse_script.py": "5163cf3162b2579b",
    "tools/transcribe.py": "ecd48d05a6655d13",
}
bad = 0
for rel, want in EXPECTED.items():
    p = os.path.join(ROOT, *rel.split("/"))
    if not os.path.exists(p):
        print(f"MISSING   {rel}"); bad += 1; continue
    got = hashlib.sha256(open(p, "rb").read().replace(b"\r\n", b"\n").strip()).hexdigest()[:16]
    if got != want:
        print(f"MISMATCH  {rel}"); bad += 1
print(f"{len(EXPECTED) - bad}/{len(EXPECTED)} files verified." + ("" if not bad else "  Copy the files listed above again from the plugin's kit folder, then run this again."))
sys.exit(1 if bad else 0)
