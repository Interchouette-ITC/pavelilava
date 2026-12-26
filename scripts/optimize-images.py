#!/usr/bin/env python3
"""Generate EXIF-stripped responsive WebP/JPEG derivatives for curated artworks."""
from __future__ import annotations
import argparse, json
from pathlib import Path
from PIL import Image, ImageEnhance, ImageOps

MANIFEST = [
    ("artist-portrait", "IMG-20261225-WA0039.jpg", (0.04, 0.04, 0.99, 0.99), 1200, "portrait"),
    ("cavalry-horizon", "construction/2019-cavalry-horizon.jpg", (0.20, 0.02, 0.84, 0.85), 1920, "painting"),
    ("fresco-madonna-ochre", "construction/2016-fresco-madonna-ochre.jpg", (0.01, 0.02, 0.99, 0.98), 1920, "painting"),
    ("fresco-madonna-crimson", "construction/2019-fresco-madonna-crimson.jpg", (0.02, 0.02, 0.98, 0.98), 960, "painting"),
    ("niche-portrait-plaster", "construction/2016-niche-portrait-plaster.jpg", (0.02, 0.02, 0.98, 0.98), 1400, "painting"),
    ("icon-mural-scaffold", "construction/2016-icon-mural-scaffold.jpg", (0.02, 0.02, 0.98, 0.98), 1400, None),
    ("artist-at-wall", "construction/2016-artist-at-wall.jpg", (0.02, 0.02, 0.98, 0.98), 1400, None),
    ("box-two-figures", "construction/2016-box-two-figures.jpg", (0.19, 0.14, 0.79, 0.73), 1800, "painting"),
    ("box-vermilion-aperture", "construction/2016-box-vermilion-aperture.jpg", (0.04, 0.15, 0.80, 0.97), 1800, "painting"),
    ("panel-kant", "construction/2016-panel-kant.jpg", (0.04, 0.02, 0.96, 0.98), 1400, "painting"),
    ("panel-osb-portrait", "construction/2016-panel-osb-portrait.jpg", (0.01, 0.01, 0.99, 0.99), 1400, "painting"),
    ("panel-pipe-study", "construction/2016-panel-pipe-study.jpg", (0.03, 0.02, 0.97, 0.98), 1400, "painting"),
    ("panel-verdigris", "construction/2016-panel-verdigris.jpg", (0.04, 0.03, 0.96, 0.97), 1400, "painting"),
    ("panel-ochre-cobalt", "construction/2017-panel-ochre-cobalt.jpg", (0.02, 0.02, 0.98, 0.98), 1400, "painting"),
    ("floral-crown-portrait", "construction/2019-floral-crown-portrait.jpg", (0.02, 0.02, 0.98, 0.98), 1600, "painting"),
    ("teal-ground-portrait", "construction/2020-teal-ground-portrait.jpg", (0.09, 0.08, 0.90, 0.88), 1600, "painting"),
    ("still-life-cobalt", "construction/2018-still-life-cobalt.jpg", (0.02, 0.02, 0.78, 0.98), 1600, "painting"),
    ("studio-corner-canvas", "construction/2018-studio-corner-canvas.jpg", (0.02, 0.04, 0.98, 0.96), 1600, None),
    ("study-olive-ochre", "construction/2016-study-olive-ochre.jpg", (0.02, 0.04, 0.98, 0.96), 1200, "paper"),
    ("study-golden-wash", "construction/2016-study-golden-wash.jpg", (0.02, 0.04, 0.98, 0.96), 1200, "paper"),
    ("study-slate-gaze", "construction/2016-study-slate-gaze.jpg", (0.02, 0.04, 0.98, 0.96), 1200, "paper"),
    ("study-amber-head", "construction/2016-study-amber-head.jpg", (0.02, 0.04, 0.98, 0.96), 1200, "paper"),
    ("study-rose-chalk", "construction/2016-study-rose-chalk.jpg", (0.02, 0.04, 0.98, 0.96), 1200, "paper"),
    ("study-moss-umber", "construction/2016-study-moss-umber.jpg", (0.02, 0.04, 0.98, 0.96), 1200, "paper"),
    ("study-silver-portrait", "construction/2016-study-silver-portrait.jpg", (0.04, 0.14, 0.96, 0.87), 1200, "paper"),
    ("study-saffron-violet", "construction/2016-study-saffron-violet.jpg", (0.03, 0.02, 0.97, 0.98), 1200, "paper"),
    ("study-le-loup", "construction/2017-study-le-loup.jpg", (0.03, 0.04, 0.97, 0.96), 1200, "paper"),
    ("atelier-table-sunlight", "construction/2015-atelier-table-sunlight.jpg", None, 1400, None),
    ("atelier-joinery-detail", "construction/2015-atelier-joinery-detail.jpg", None, 1200, None),
    ("atelier-table-window", "construction/2015-atelier-table-window.jpg", None, 1200, None),
    ("atelier-easel", "construction/2019-atelier-easel.jpg", None, 540, None),
    ("standing-figure-pale-ground", "construction/standing-figure-pale-ground.jpg", None, 1920, 'painting'),
    ("portrait-headband-board", "construction/2018-portrait-headband-board.jpg", None, 1920, 'painting'),
    ("face-blue-arch-panel", "construction/2018-face-blue-arch-panel.jpg", None, 1920, 'painting'),
    ("portrait-teal-ground", "construction/2018-portrait-teal-ground.jpg", None, 1920, 'painting'),
    ("blue-figure-wood-frame", "construction/2018-blue-figure-wood-frame.jpg", None, 1920, 'painting'),
    ("portrait-yellow-brushstrokes", "construction/2018-portrait-yellow-brushstrokes.jpg", None, 1920, 'paper'),
    ("portrait-pale-ochre", "construction/2018-portrait-pale-ochre.jpg", None, 1920, 'paper'),
    ("figure-red-robe-planks", "construction/2018-figure-red-robe-planks.jpg", None, 1920, 'painting'),
    ("box-two-faces-moustache", "construction/2018-box-two-faces-moustache.jpg", None, 1920, 'painting'),
    ("wall-elevation-drawing", "construction/2018-wall-elevation-drawing.jpg", None, 1920, None),
    ("portrait-turned-gaze", "construction/2018-portrait-turned-gaze.jpg", None, 1920, 'paper'),
    ("portrait-ochre-front", "construction/2018-portrait-ochre-front.jpg", None, 1920, 'paper'),
    ("portrait-pale-red-brows", "construction/2018-portrait-pale-red-brows.jpg", None, 1920, 'paper'),
    ("studio-portrait-laptop", "construction/2018-studio-portrait-laptop.jpg", None, 1920, None),
    ("portrait-dark-blue", "construction/2018-portrait-dark-blue.jpg", None, 1920, 'painting'),
    ("portrait-curly-hair-osb", "construction/2018-portrait-curly-hair-osb.jpg", None, 1920, 'painting'),
    ("portrait-lowered-gaze-osb", "construction/2018-portrait-lowered-gaze-osb.jpg", None, 1920, 'painting'),
    ("seated-figure-panel", "construction/2018-seated-figure-panel.jpg", None, 1920, 'painting'),
    ("hands-and-shoe-detail", "construction/2018-hands-and-shoe-detail.jpg", None, 1920, 'painting'),
    ("studio-table-blue-portrait", "construction/2018-studio-table-blue-portrait.jpg", None, 1920, None),
    ("two-faces-blue-arch", "construction/2019-two-faces-blue-arch.jpg", None, 1920, 'painting'),
    ("face-mural-wall", "construction/2019-face-mural-wall.jpg", None, 1920, 'painting'),
    ("painted-head-held-front", "construction/2016-painted-head-held-front.jpg", None, 1920, 'painting'),
    ("painted-head-held-side", "construction/2016-painted-head-held-side.jpg", None, 1920, 'painting'),
    ("workshop-bench-lumber", "construction/2015-workshop-bench-lumber.jpg", None, 1920, None),
    ("table-top-mallet", "construction/2015-table-top-mallet.jpg", None, 1920, None),
    ("table-underside-stretcher", "construction/2015-table-underside-stretcher.jpg", None, 1920, None),
    ("table-trestle-legs", "construction/2015-table-trestle-legs.jpg", None, 1920, None),
    ("table-window-side", "construction/2015-table-window-side.jpg", None, 1920, None),
    ("table-leg-joint-detail", "construction/2015-table-leg-joint-detail.jpg", None, 1920, None),
    ("stacked-boards-joint", "construction/2015-stacked-boards-joint.jpg", None, 1920, None),
    ("garden-table-chair", "construction/2015-garden-table-chair.jpg", None, 1920, None),
    ("bench-frame-workshop", "construction/2019-bench-frame-workshop.jpg", None, 1920, None),
    ("garden-table-pale", "construction/2019-garden-table-pale.jpg", None, 1920, None),
    ("timber-joint-knots-detail", "construction/2019-timber-joint-knots-detail.jpg", None, 1920, None),
    ("easel-garden", "construction/2019-easel-garden.jpg", None, 1920, None),
    ("outdoor-site-panels", "construction/2017-outdoor-site-panels.jpg", None, 1920, None),
]
SIZES = (480, 1080, 1920)
def apply_grade(img, preset):
    if preset == "portrait":
        img = ImageEnhance.Brightness(img).enhance(1.12)
        img = ImageEnhance.Contrast(img).enhance(1.08)
        img = ImageEnhance.Color(img).enhance(0.95)
        img = ImageEnhance.Sharpness(img).enhance(1.08)
    elif preset == "painting":
        img = ImageEnhance.Contrast(img).enhance(1.06)
        img = ImageEnhance.Color(img).enhance(1.05)
        img = ImageEnhance.Sharpness(img).enhance(1.06)
    elif preset == "paper":
        img = ImageEnhance.Brightness(img).enhance(1.04)
        img = ImageEnhance.Contrast(img).enhance(1.07)
        img = ImageEnhance.Sharpness(img).enhance(1.05)
    return img
def main():
    p = argparse.ArgumentParser()
    p.add_argument("--src", required=True)
    p.add_argument("--out", required=True)
    args = p.parse_args()
    src_root, out_root = Path(args.src), Path(args.out)
    out_root.mkdir(parents=True, exist_ok=True)
    meta = {}
    for slug, rel, crop, max_w, grade in MANIFEST:
        src = src_root / rel
        with Image.open(src) as raw:
            im = ImageOps.exif_transpose(raw).convert("RGB")
            if crop:
                w, h = im.size
                l, t, r, b = crop
                im = im.crop((int(w*l), int(h*t), int(w*r), int(h*b)))
            im = apply_grade(im, grade)
            bw, bh = im.size
            written = []
            for tw in SIZES:
                if tw > max_w and written: continue
                aw = min(tw, max_w, bw)
                if written and aw == written[-1]: continue
                ah = max(1, round(bh * (aw / bw)))
                suffix = str(tw) if tw != SIZES[-1] else "full"
                im.resize((aw, ah), Image.Resampling.LANCZOS).save(out_root / f"{slug}-{suffix}.webp", "WEBP", quality=80, method=5)
                written.append(aw)
            fw = min(1200, max_w, bw)
            fh = max(1, round(bh * (fw / bw)))
            im.resize((fw, fh), Image.Resampling.LANCZOS).save(out_root / f"{slug}.jpg", "JPEG", quality=82, optimize=True, progressive=True)
            meta[slug] = {"width": bw, "height": bh, "maxWidth": written[-1], "orientation": "landscape" if bw >= bh else "portrait"}
            print(f"OK {slug}: {bw}x{bh} -> {written}")
    (out_root / "manifest.json").write_text(json.dumps(meta, indent=2) + chr(10), encoding="utf-8")
if __name__ == "__main__": main()
