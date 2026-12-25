#!/usr/bin/env python3
"""Generate EXIF-stripped responsive WebP/JPEG derivatives for curated artworks."""
from __future__ import annotations
import argparse, json
from pathlib import Path
from PIL import Image, ImageEnhance, ImageOps

MANIFEST = [
    ("artist-portrait", "IMG-20261225-WA0039.jpg", (0.04, 0.04, 0.99, 0.99), 1200, "portrait"),
    ("cavalry-horizon", "construction/20190227_082046.jpg", (0.20, 0.02, 0.84, 0.85), 1920, "painting"),
    ("fresco-madonna-ochre", "construction/IMG_20160905_100116.jpg", (0.01, 0.02, 0.99, 0.98), 1920, "painting"),
    ("fresco-madonna-crimson", "construction/FB_IMG_1574186608833.jpg", (0.02, 0.02, 0.98, 0.98), 960, "painting"),
    ("niche-portrait-plaster", "construction/IMG_20160618_121746.jpg", (0.02, 0.02, 0.98, 0.98), 1400, "painting"),
    ("icon-mural-scaffold", "construction/IMG_20160930_100853.jpg", (0.02, 0.02, 0.98, 0.98), 1400, None),
    ("artist-at-wall", "construction/IMG_20160630_133842.jpg", (0.02, 0.02, 0.98, 0.98), 1400, None),
    ("box-two-figures", "construction/IMG_20160704_204807.jpg", (0.19, 0.14, 0.79, 0.73), 1800, "painting"),
    ("box-vermilion-aperture", "construction/IMG_20160706_190400.jpg", (0.04, 0.15, 0.80, 0.97), 1800, "painting"),
    ("panel-kant", "construction/IMG_20160701_201343.jpg", (0.04, 0.02, 0.96, 0.98), 1400, "painting"),
    ("panel-osb-portrait", "construction/IMG_20160715_192213.jpg", (0.01, 0.01, 0.99, 0.99), 1400, "painting"),
    ("panel-pipe-study", "construction/IMG_20160728_180653.jpg", (0.03, 0.02, 0.97, 0.98), 1400, "painting"),
    ("panel-verdigris", "construction/IMG_20160830_165413.jpg", (0.04, 0.03, 0.96, 0.97), 1400, "painting"),
    ("panel-ochre-cobalt", "construction/IMG_20170220_015108.jpg", (0.02, 0.02, 0.98, 0.98), 1400, "painting"),
    ("floral-crown-portrait", "construction/20190525_093144.jpg", (0.02, 0.02, 0.98, 0.98), 1600, "painting"),
    ("teal-ground-portrait", "construction/20200503_153419.jpg", (0.09, 0.08, 0.90, 0.88), 1600, "painting"),
    ("still-life-cobalt", "construction/20181019_180210.jpg", (0.02, 0.02, 0.78, 0.98), 1600, "painting"),
    ("studio-corner-canvas", "construction/20181013_031340.jpg", (0.02, 0.04, 0.98, 0.96), 1600, None),
    ("study-olive-ochre", "construction/IMG_20160111_173615.jpg", (0.02, 0.04, 0.98, 0.96), 1200, "paper"),
    ("study-golden-wash", "construction/IMG_20160201_233632.jpg", (0.02, 0.04, 0.98, 0.96), 1200, "paper"),
    ("study-slate-gaze", "construction/IMG_20160310_004416.jpg", (0.02, 0.04, 0.98, 0.96), 1200, "paper"),
    ("study-amber-head", "construction/IMG_20160315_000201.jpg", (0.02, 0.04, 0.98, 0.96), 1200, "paper"),
    ("study-rose-chalk", "construction/IMG_20160623_011356.jpg", (0.02, 0.04, 0.98, 0.96), 1200, "paper"),
    ("study-moss-umber", "construction/IMG_20160630_022015.jpg", (0.02, 0.04, 0.98, 0.96), 1200, "paper"),
    ("study-silver-portrait", "construction/IMG_20161202_192743.jpg", (0.04, 0.14, 0.96, 0.87), 1200, "paper"),
    ("study-saffron-violet", "construction/IMG_20161203_222555.jpg", (0.03, 0.02, 0.97, 0.98), 1200, "paper"),
    ("study-le-loup", "construction/IMG_20170824_115547.jpg", (0.03, 0.04, 0.97, 0.96), 1200, "paper"),
    ("atelier-table-sunlight", "construction/20150518153600.jpg", None, 1400, None),
    ("atelier-joinery-detail", "construction/20150413141949.jpg", None, 1200, None),
    ("atelier-table-window", "construction/20150518153507.jpg", None, 1200, None),
    ("atelier-easel", "construction/FB_IMG_1574186487679.jpg", None, 540, None),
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
