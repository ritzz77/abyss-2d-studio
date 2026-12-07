"""tools/footage.py — real footage for Abyss videos: search free libraries, download candidates, pick, prepare, credit.

  python tools/footage.py search  --project P --shot s012 --query "sperm whale underwater" [--sources nasa,pexels,pixabay,wikimedia] [--n 3]
  python tools/footage.py pick    --project P --shot s012 --candidate 2 [--in 3.5] [--label "APEX PREDATOR"] [--zoom 0.05]
  python tools/footage.py use     --project P --shot s012 --file my_clip.mp4 [--in 0] [--credit "Own footage"]
  python tools/footage.py prepare --project P [--shot s012]          # JPEG frames for the renderer (run after any timing change)
  python tools/footage.py check   --project P                        # count / spacing / prepared frames
  python tools/footage.py credits --project P                        # out/footage_credits.txt for the YouTube description
  python tools/footage.py remove  --project P --shot s012            # back to an animated shot
  python tools/footage.py demo-clip --out path.mp4                   # synthetic clip for the offline self-test

Sources (only libraries whose licences allow use in a monetised YouTube video):
  nasa      NASA Image and Video Library — no key. NASA media is generally not copyrighted (no NASA logos/endorsement implied).
  pexels    Pexels — free API key (https://www.pexels.com/api/). Pexels License: free use, credit appreciated.
  pixabay   Pixabay — free API key (https://pixabay.com/api/docs/). Pixabay Content License.
  wikimedia Wikimedia Commons — no key. Only Public Domain, CC0 and CC BY are accepted (CC BY-SA only with --allow-sa).
Keys: environment PEXELS_API_KEY / PIXABAY_API_KEY, or abyss-2d-studio/keys.json {"pexels": "...", "pixabay": "..."}.
Never downloads from YouTube, social media or other creators' videos.
"""
import argparse, json, os, re, shutil, subprocess, sys, urllib.parse, urllib.request
from html import unescape

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = "AbyssStudio/0.2 (documentary video tool; contact via the user's channel)"
MAX_BYTES = 250 * 1024 * 1024
OK_LICENSES = ("public domain", "pd", "cc0", "cc by ", "cc-by ", "cc by-", "cc-by-")


def jload(p, d=None):
    try:
        with open(p, encoding="utf-8") as f: return json.load(f)
    except FileNotFoundError: return d


def jsave(p, data):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as f: json.dump(data, f, indent=1, ensure_ascii=False)


def keys():
    k = jload(os.path.join(ROOT, "keys.json"), {}) or {}
    return {"pexels": os.environ.get("PEXELS_API_KEY") or k.get("pexels"), "pixabay": os.environ.get("PIXABAY_API_KEY") or k.get("pixabay")}


def http_json(url, headers=None):
    req = urllib.request.Request(url, headers={"User-Agent": UA, **(headers or {})})
    with urllib.request.urlopen(req, timeout=30) as r: return json.loads(r.read().decode("utf-8"))


def download(url, out):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        size = int(r.headers.get("Content-Length") or 0)
        if size and size > MAX_BYTES: raise RuntimeError(f"file too large ({size // 1e6:.0f} MB)")
        n = 0
        with open(out, "wb") as f:
            while True:
                b = r.read(1 << 20)
                if not b: break
                n += len(b); f.write(b)
                if n > MAX_BYTES: raise RuntimeError("file too large")
    return out


def probe(path):
    try:
        out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "json", path], capture_output=True, text=True, timeout=60).stdout
        d = json.loads(out); s = (d.get("streams") or [{}])[0]
        return {"width": s.get("width"), "height": s.get("height"), "duration": float(d.get("format", {}).get("duration") or 0)}
    except Exception: return {}


def strip_html(s): return re.sub(r"<[^>]+>", "", unescape(s or "")).strip()


# ---------------- source adapters: each returns [{url, title, author, license, page, source, credit, duration?, width?, height?}] ----------------
def src_nasa(q, n, **_):
    d = http_json("https://images-api.nasa.gov/search?" + urllib.parse.urlencode({"q": q, "media_type": "video"}))
    out = []
    for it in (d.get("collection", {}).get("items") or [])[: n * 3]:
        meta = (it.get("data") or [{}])[0]
        try: files = http_json(it["href"])
        except Exception: continue
        files = [f.replace("http://", "https://") for f in files if isinstance(f, str) and f.lower().endswith(".mp4")]
        pick = next((f for pref in ("~large.mp4", "~medium.mp4", "~small.mp4", "~orig.mp4", "~mobile.mp4") for f in files if f.endswith(pref)), files[0] if files else None)
        if not pick: continue
        center = meta.get("center") or ""
        out.append({"url": pick, "title": meta.get("title", ""), "author": center or "NASA", "license": "NASA media (generally not copyrighted)", "source": "nasa",
                    "page": f"https://images.nasa.gov/details/{urllib.parse.quote(meta.get('nasa_id', ''))}", "credit": f"NASA{(' / ' + center) if center else ''}"})
        if len(out) >= n: break
    return out


def src_pexels(q, n, vertical=False, **_):
    k = keys()["pexels"]
    if not k: print("  pexels: no API key (set PEXELS_API_KEY or keys.json) - skipped"); return []
    d = http_json("https://api.pexels.com/videos/search?" + urllib.parse.urlencode({"query": q, "per_page": n * 2, "orientation": "portrait" if vertical else "landscape"}), {"Authorization": k})
    out = []
    for v in d.get("videos") or []:
        files = [f for f in v.get("video_files") or [] if (f.get("file_type") or "").endswith("mp4") and f.get("width")]
        if not files: continue
        files.sort(key=lambda f: abs((f.get("height") or 0) - 1080))
        f = files[0]
        out.append({"url": f["link"], "title": v.get("url", "").rstrip("/").split("/")[-1].replace("-", " "), "author": (v.get("user") or {}).get("name", ""), "license": "Pexels License",
                    "source": "pexels", "page": v.get("url"), "credit": f"{(v.get('user') or {}).get('name', 'Pexels')} / Pexels", "duration": v.get("duration"), "width": f.get("width"), "height": f.get("height")})
        if len(out) >= n: break
    return out


def src_pixabay(q, n, **_):
    k = keys()["pixabay"]
    if not k: print("  pixabay: no API key (set PIXABAY_API_KEY or keys.json) - skipped"); return []
    d = http_json("https://pixabay.com/api/videos/?" + urllib.parse.urlencode({"key": k, "q": q, "per_page": max(3, n * 2), "safesearch": "true"}))
    out = []
    for h in d.get("hits") or []:
        vids = h.get("videos") or {}; f = vids.get("large") if (vids.get("large") or {}).get("url") else vids.get("medium")
        if not f or not f.get("url"): continue
        out.append({"url": f["url"], "title": h.get("tags", ""), "author": h.get("user", ""), "license": "Pixabay Content License", "source": "pixabay", "page": h.get("pageURL"),
                    "credit": f"{h.get('user', 'Pixabay')} / Pixabay", "duration": h.get("duration"), "width": f.get("width"), "height": f.get("height")})
        if len(out) >= n: break
    return out


def src_wikimedia(q, n, allow_sa=False, **_):
    params = {"action": "query", "format": "json", "generator": "search", "gsrsearch": f"{q} filetype:video", "gsrnamespace": 6, "gsrlimit": n * 4,
              "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata"}
    d = http_json("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params))
    out = []
    for p in (d.get("query", {}).get("pages") or {}).values():
        ii = (p.get("imageinfo") or [{}])[0]; em = ii.get("extmetadata") or {}
        lic = strip_html((em.get("LicenseShortName") or {}).get("value", "")); low = lic.lower() + " "
        if not (low.startswith(OK_LICENSES) or "public domain" in low): continue
        if ("-sa" in low or " sa " in low) and not allow_sa: continue
        artist = strip_html((em.get("Artist") or {}).get("value", "")) or "Wikimedia Commons"
        out.append({"url": ii.get("url"), "title": p.get("title", "").replace("File:", ""), "author": artist, "license": lic, "source": "wikimedia", "page": ii.get("descriptionurl"),
                    "credit": f"{artist} / Wikimedia Commons ({lic})", "width": ii.get("width"), "height": ii.get("height")})
        if len(out) >= n: break
    return out


SOURCES = {"nasa": src_nasa, "pexels": src_pexels, "pixabay": src_pixabay, "wikimedia": src_wikimedia}


def project(P):
    cfg = jload(os.path.join(P, "config.json"), {}); story = jload(os.path.join(P, "story", "shots.json"))
    if story is None: sys.exit(f"no story/shots.json in {P}")
    return cfg, story


def shot_of(story, sid):
    s = next((s for s in story["shots"] if s["id"] == sid), None)
    if not s: sys.exit(f"shot {sid} not in shots.json")
    return s


def contact_sheet(files, out, labels):
    """3 frames per candidate (25/50/75 %) in one PNG so the candidates can be compared by eye."""
    tmp = out + "_tmp"; os.makedirs(tmp, exist_ok=True); rows = []
    for i, f in enumerate(files):
        dur = probe(f).get("duration") or 3; tiles = []
        for k, frac in enumerate((0.25, 0.5, 0.75)):
            p = os.path.join(tmp, f"{i}_{k}.jpg")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{dur * frac:.2f}", "-i", f, "-frames:v", "1", "-vf", "scale=360:202:force_original_aspect_ratio=increase,crop=360:202", p], timeout=120)
            if os.path.exists(p): tiles.append(p)
        rows.append(tiles)
    try:
        from PIL import Image, ImageDraw
        W, H, L = 360, 202, 26; img = Image.new("RGB", (W * 3 + 8, (H + L) * len(rows) + 4), (18, 18, 18)); d = ImageDraw.Draw(img)
        for r, tiles in enumerate(rows):
            d.text((6, r * (H + L) + 6), labels[r][:150], fill=(255, 200, 80))
            for c, t in enumerate(tiles): img.paste(Image.open(t), (2 + c * (W + 2), r * (H + L) + L))
        img.save(out)
    except ImportError:
        print("  (install Pillow for candidate sheets: pip install pillow)")
    shutil.rmtree(tmp, ignore_errors=True)


def cmd_search(a):
    cfg, story = project(a.project); s = shot_of(story, a.shot); fcfg = cfg.get("footage", {})
    srcs = (a.sources or ",".join(fcfg.get("sources", ["nasa", "pexels", "pixabay", "wikimedia"]))).split(",")
    cdir = os.path.join(a.project, "footage", "candidates", a.shot); shutil.rmtree(cdir, ignore_errors=True); os.makedirs(cdir, exist_ok=True)
    need = (s["end"] - s["start"]) + (s.get("footage", {}) or {}).get("in", 0)
    found = []
    for name in srcs:
        fn = SOURCES.get(name.strip())
        if not fn: print(f"  unknown source {name}"); continue
        try: res = fn(a.query, a.n, vertical=cfg.get("aspect") == "9:16", allow_sa=a.allow_sa or fcfg.get("allowShareAlike", False))
        except Exception as e: print(f"  {name}: search failed ({e})"); continue
        print(f"  {name}: {len(res)} result(s)"); found += res
    cands, files = [], []
    for c in found:
        if len(cands) >= a.max: break
        ext = os.path.splitext(urllib.parse.urlparse(c["url"]).path)[1].lower() or ".mp4"
        out = os.path.join(cdir, f"c{len(cands) + 1}{ext if ext in ('.mp4', '.webm', '.ogv', '.mov') else '.mp4'}")
        try: download(c["url"], out)
        except Exception as e: print(f"  skip ({c['source']}): {e}"); continue
        info = probe(out)
        if not info.get("duration") or info["duration"] < min(need, 2.0): print(f"  skip ({c['source']}): too short or unreadable"); os.remove(out); continue
        c.update({k: v for k, v in info.items() if v}); c["file"] = os.path.relpath(out, a.project).replace("\\", "/"); c["n"] = len(cands) + 1
        cands.append(c); files.append(out)
    jsave(os.path.join(cdir, "candidates.json"), {"shot": a.shot, "query": a.query, "line": s.get("line", ""), "candidates": cands})
    if not cands: print(f"no usable clips for {a.shot}. Try another query, or keep this shot animated."); return
    sheet = os.path.join(cdir, "sheet.png")
    contact_sheet(files, sheet, [f"#{c['n']}  {c['source']}  {c.get('duration', 0):.1f}s  {c.get('width')}x{c.get('height')}  {c['title']}" for c in cands])
    for c in cands: print(f"  #{c['n']}  {c['source']:9s} {c.get('duration', 0):5.1f}s  {c.get('width')}x{c.get('height')}  {c['title'][:70]}  [{c['license']}]")
    print(f"look at {os.path.relpath(sheet)} and run: python tools/footage.py pick --project {a.project} --shot {a.shot} --candidate N")


def set_footage(a, s, rel, credit, src=None):
    fp = s.get("footage") or {}
    fp.update({"file": rel, "in": a.in_ if a.in_ is not None else fp.get("in", 0), "zoom": a.zoom if a.zoom is not None else fp.get("zoom", 0.05)})
    if getattr(a, "label", None) is not None: fp["label"] = a.label
    fp["credit"] = credit; fp.pop("frames", None); s["footage"] = fp
    s.setdefault("in", {"type": "cut"})


def update_credits(P, sid, entry):
    path = os.path.join(P, "footage", "credits.json"); data = jload(path, {}) or {}
    if entry is None: data.pop(sid, None)
    else: data[sid] = entry
    jsave(path, data)


def cmd_pick(a):
    cfg, story = project(a.project); s = shot_of(story, a.shot)
    cj = jload(os.path.join(a.project, "footage", "candidates", a.shot, "candidates.json"))
    if not cj: sys.exit("no candidates: run search first")
    c = next((c for c in cj["candidates"] if c["n"] == a.candidate), None)
    if not c: sys.exit(f"candidate {a.candidate} not found")
    src = os.path.join(a.project, c["file"]); ext = os.path.splitext(src)[1]
    dst_rel = f"footage/{a.shot}{ext}"; shutil.copyfile(src, os.path.join(a.project, dst_rel))
    credit = {"short": c["credit"], "title": c["title"], "author": c["author"], "license": c["license"], "page": c["page"], "source": c["source"]}
    set_footage(a, s, dst_rel, credit); jsave(os.path.join(a.project, "story", "shots.json"), story); update_credits(a.project, a.shot, credit)
    print(f"{a.shot} now uses candidate #{a.candidate} ({c['source']}). Next: python tools/footage.py prepare --project {a.project} --shot {a.shot}")


def cmd_use(a):
    cfg, story = project(a.project); s = shot_of(story, a.shot)
    if not os.path.exists(a.file): sys.exit(f"file not found: {a.file}")
    ext = os.path.splitext(a.file)[1] or ".mp4"; dst_rel = f"footage/{a.shot}{ext}"
    os.makedirs(os.path.join(a.project, "footage"), exist_ok=True); shutil.copyfile(a.file, os.path.join(a.project, dst_rel))
    credit = {"short": a.credit or "", "title": os.path.basename(a.file), "author": a.credit or "", "license": a.license or "own / provided by the creator", "page": "", "source": "local"}
    set_footage(a, s, dst_rel, credit); jsave(os.path.join(a.project, "story", "shots.json"), story); update_credits(a.project, a.shot, credit)
    print(f"{a.shot} now uses {a.file}. Next: python tools/footage.py prepare --project {a.project} --shot {a.shot}")


def out_size(cfg):
    base = {"720p": 720, "1080p": 1080, "1440p": 1440, "2160p": 2160}.get(cfg.get("resolution", "1080p"), 1080)
    return (base * 9 // 16 // 2 * 2, base) if cfg.get("aspect") == "9:16" else (base * 16 // 9 // 2 * 2, base)


def cmd_prepare(a):
    cfg, story = project(a.project); W, H = out_size(cfg); fps = cfg.get("fps", 24)
    shots = [s for s in story["shots"] if s.get("footage") and (not a.shot or s["id"] == a.shot)]
    if not shots: print("no footage shots"); return
    for i, s in enumerate(story["shots"]):
        if s not in shots: continue
        fp = s["footage"]; src = os.path.join(a.project, fp["file"])
        if not os.path.exists(src): print(f"  {s['id']}: missing file {fp['file']}"); continue
        nxt = story["shots"][i + 1] if i + 1 < len(story["shots"]) else None
        tail = ((nxt or {}).get("in") or {}).get("dur", 0.6) if (nxt and (nxt.get("in") or {}).get("type", "cut") != "cut") else 0.1
        dur = (s["end"] - s["start"] + tail) * fp.get("speed", 1); clip = probe(src).get("duration") or 0; start = float(fp.get("in", 0))
        if clip and start + dur > clip: start = max(0.0, clip - dur); print(f"  {s['id']}: clip is short, starting at {start:.2f}s")
        if clip and dur > clip: print(f"  {s['id']}: WARNING clip ({clip:.1f}s) is shorter than the shot ({dur:.1f}s) - the last frame will hold")
        odir = os.path.join(a.project, "build", "footage", s["id"]); shutil.rmtree(odir, ignore_errors=True); os.makedirs(odir, exist_ok=True)
        vf = f"fps={fps / fp.get('speed', 1)},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{start:.3f}", "-i", src, "-t", f"{dur:.3f}", "-vf", vf, "-q:v", "3", os.path.join(odir, "%05d.jpg")], check=True, timeout=1800)
        n = len([f for f in os.listdir(odir) if f.endswith(".jpg")]); fp["frames"] = n; fp["in"] = round(start, 3)
        print(f"  {s['id']}: {n} frames at {W}x{H} from {fp['file']} @ {start:.2f}s")
    jsave(os.path.join(a.project, "story", "shots.json"), story)


def cmd_check(a):
    cfg, story = project(a.project); mx = cfg.get("footage", {}).get("max", 15); fs = [s for s in story["shots"] if s.get("footage")]
    print(f"{len(fs)} footage shot(s) (max {mx}), {sum(s['end'] - s['start'] for s in fs):.1f}s of {story.get('duration', 0):.0f}s")
    problems = 0
    if len(fs) > mx: print(f"  TOO MANY: {len(fs)} > {mx}"); problems += 1
    ids = [s["id"] for s in story["shots"]]
    for s in fs:
        d = s["end"] - s["start"]; i = ids.index(s["id"])
        if d > 6.5: print(f"  {s['id']}: {d:.1f}s is long for footage (2-5 s works best)")
        if i > 0 and story["shots"][i - 1].get("footage") and i > 1 and story["shots"][i - 2].get("footage"): print(f"  {s['id']}: three footage shots in a row"); problems += 1
        if not s["footage"].get("frames"): print(f"  {s['id']}: not prepared"); problems += 1
        elif not os.path.isdir(os.path.join(a.project, "build", "footage", s["id"])): print(f"  {s['id']}: frames missing - run prepare"); problems += 1
        if not (s["footage"].get("credit") or {}): print(f"  {s['id']}: no credit recorded")
    print("OK" if not problems else f"{problems} problem(s)")


def cmd_credits(a):
    cfg, story = project(a.project); data = jload(os.path.join(a.project, "footage", "credits.json"), {}) or {}
    lines, seen = ["Footage:"], set()
    for s in story["shots"]:
        c = data.get(s["id"]) or (s.get("footage") or {}).get("credit")
        if not c or isinstance(c, str): continue
        key = (c.get("page") or c.get("title"))
        if key in seen: continue
        seen.add(key); lines.append(f"- {c.get('title') or 'clip'}: {c.get('author') or c.get('short')} ({c.get('license')}) {c.get('page') or ''}".rstrip())
    os.makedirs(os.path.join(a.project, "out"), exist_ok=True); p = os.path.join(a.project, "out", "footage_credits.txt")
    open(p, "w", encoding="utf-8").write("\n".join(lines) + "\n"); print("\n".join(lines)); print(f"wrote {p}")


def cmd_remove(a):
    cfg, story = project(a.project); s = shot_of(story, a.shot); s.pop("footage", None)
    jsave(os.path.join(a.project, "story", "shots.json"), story); update_credits(a.project, a.shot, None)
    shutil.rmtree(os.path.join(a.project, "build", "footage", a.shot), ignore_errors=True); print(f"{a.shot} is an animated shot again (write its scene file)")


def cmd_demo(a):
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    vf = "noise=alls=14:allf=t,drawbox=x='mod(t*90,1600)-300':y='420+40*sin(t)':w=340:h=110:color=0x1b2a33@0.9:t=fill,gblur=sigma=2,eq=contrast=1.05"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "color=c=0x1f6f86:s=1280x720:r=30:d=6", "-vf", vf, "-pix_fmt", "yuv420p", a.out], check=True)
    print(f"wrote {a.out}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("search"); p.add_argument("--project", required=True); p.add_argument("--shot", required=True); p.add_argument("--query", required=True)
    p.add_argument("--sources"); p.add_argument("--n", type=int, default=3, help="results per source"); p.add_argument("--max", type=int, default=6, help="max candidates to download"); p.add_argument("--allow-sa", action="store_true")
    for name in ("pick", "use"):
        p = sub.add_parser(name); p.add_argument("--project", required=True); p.add_argument("--shot", required=True); p.add_argument("--in", dest="in_", type=float); p.add_argument("--zoom", type=float); p.add_argument("--label")
        if name == "pick": p.add_argument("--candidate", type=int, required=True)
        else: p.add_argument("--file", required=True); p.add_argument("--credit"); p.add_argument("--license")
    p = sub.add_parser("prepare"); p.add_argument("--project", required=True); p.add_argument("--shot")
    for name in ("check", "credits"): p = sub.add_parser(name); p.add_argument("--project", required=True)
    p = sub.add_parser("remove"); p.add_argument("--project", required=True); p.add_argument("--shot", required=True)
    p = sub.add_parser("demo-clip"); p.add_argument("--out", required=True)
    a = ap.parse_args()
    {"search": cmd_search, "pick": cmd_pick, "use": cmd_use, "prepare": cmd_prepare, "check": cmd_check, "credits": cmd_credits, "remove": cmd_remove, "demo-clip": cmd_demo}[a.cmd](a)


if __name__ == "__main__":
    main()
