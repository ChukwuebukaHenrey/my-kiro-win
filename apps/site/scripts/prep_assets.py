# Cleans the DREAME asset pack (the user's dreame_asset_pack.zip, not committed) into the WebP files
# under apps/site/public/assets. Not part of the build: run by hand when the pack changes.
# Needs Pillow and numpy. Usage: python3 -I prep_assets.py <unzipped pack dir> <output dir>
# - removes crop debris: alpha components that touch the image border and are small next to the
#   largest component
# - trims to the alpha bounding box (plus a 2 px margin)
# - normalises the player sprites to one character height, one cell size and one feet baseline
import json
import sys
from collections import deque

import numpy as np
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]


def components(alpha: np.ndarray, thresh: int = 8):
    h, w = alpha.shape
    mask = alpha > thresh
    labels = np.zeros((h, w), dtype=np.int32)
    comps = []
    n = 0
    for y0 in range(h):
        row = mask[y0]
        for x0 in np.nonzero(row & (labels[y0] == 0))[0]:
            if labels[y0, x0]:
                continue
            n += 1
            q = deque([(y0, x0)])
            labels[y0, x0] = n
            area = 0
            border = False
            while q:
                y, x = q.popleft()
                area += 1
                if y in (0, h - 1) or x in (0, w - 1):
                    border = True
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
                    ny, nx = y + dy, x + dx
                    if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not labels[ny, nx]:
                        labels[ny, nx] = n
                        q.append((ny, nx))
            comps.append((n, area, border))
    return labels, comps


def clean(im: Image.Image, rel: float = 0.15, all_small: float = 0.0) -> Image.Image:
    """Clears border-touching components smaller than rel * largest, and any component smaller
    than all_small * largest."""
    im = im.convert('RGBA')
    a = np.array(im)
    labels, comps = components(a[:, :, 3])
    if not comps:
        return im
    big = max(c[1] for c in comps)
    for n, area, border in comps:
        if (border and area < rel * big) or area < all_small * big:
            a[labels == n] = 0
    return Image.fromarray(a)


def trim(im: Image.Image, margin: int = 2) -> Image.Image:
    bb = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    if bb is None:
        return im
    l, t, r, b = bb
    return im.crop((max(0, l - margin), max(0, t - margin), min(im.width, r + margin), min(im.height, b + margin)))


def save(im: Image.Image, rel_out: str, q: int = 84) -> dict:
    path = f'{OUT}/{rel_out}'
    import os
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'WEBP', quality=q, method=6, alpha_quality=90)
    return {'file': rel_out, 'width': im.width, 'height': im.height, 'bytes': os.path.getsize(path)}


report = {}

# ---- static props ---------------------------------------------------------------------------
STATIC = {
    'sections/shop-kiosk.png': 'scenes/shop-kiosk.webp',
    'sections/practice-terrain.png': 'scenes/practice-terrain.webp',
    'sections/quiz-cabinet.png': 'scenes/quiz-cabinet.webp',
    'sections/define-station.png': 'scenes/define-station.webp',
    'sections/build-reactor.png': 'scenes/build-reactor.webp',
    'sections/run-monitor.png': 'scenes/run-monitor.webp',
    'sections/robotic-arm.png': 'scenes/robotic-arm.webp',
    'sections/logo-pedestal.png': 'scenes/logo-pedestal.webp',
    'machine-parts/cube-chamber.png': 'machine/cube-chamber.webp',
    'machine-parts/printer.png': 'machine/printer.webp',
    'machine-parts/vent.png': 'machine/vent.webp',
    'machine-parts/code-panel.png': 'machine/code-panel.webp',
    'machine-parts/pipe-elbow-olive.png': 'machine/pipe-elbow-olive.webp',
    'machine-parts/pipe-vertical.png': 'machine/pipe-vertical.webp',
    'machine-parts/cube.png': 'machine/cube.webp',
    'hero/pipe-u.png': 'machine/pipe-u.webp',
    'hero/pipe-elbow.png': 'machine/pipe-elbow.webp',
    'hero/conveyor-long.png': 'machine/conveyor-long.webp',
    'hero/tile-check.png': 'tiles/check.webp',
    'hero/tile-branch.png': 'tiles/branch.webp',
    'hero/tile-flag.png': 'tiles/flag.webp',
    'hero/tile-code.png': 'tiles/code.webp',
    'hero/tile-controller.png': 'tiles/controller.webp',
    'hero/tile-logo.png': 'tiles/logo.webp',
    'hero/cloud-small.png': 'pixel/cloud-small.webp',
    'hero/cloud-large.png': 'pixel/cloud-large.webp',
    'hero/platform-grass.png': 'pixel/platform-grass.webp',
    'hero/platform-stairs.png': 'pixel/platform-stairs.webp',
    'hero/flag-platform.png': 'pixel/flag-platform.webp',
    'hero/bush.png': 'pixel/bush.webp',
}
for src, out in STATIC.items():
    im = trim(clean(Image.open(f'{SRC}/{src}')))
    report[out] = save(im, out)

# pipe-vertical holds a separate loose ring next to the pipe: keep only the largest component
im = Image.open(f'{SRC}/machine-parts/pipe-vertical.png').convert('RGBA')
report['machine/pipe-vertical.webp'] = save(trim(clean(im, rel=0.0, all_small=0.5)), 'machine/pipe-vertical.webp')


# ---- equal-frame loops (coin, cube, beacon) -------------------------------------------------
def strip_equal(name: str, out: str, count: int, all_small: float = 0.0):
    frames = [clean(Image.open(f'{SRC}/animations/{name}/frame-{i:02d}.png'), rel=0.3, all_small=all_small) for i in range(1, count + 1)]
    boxes = [f.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox() for f in frames]
    l = min(b[0] for b in boxes); t = min(b[1] for b in boxes)
    r = max(b[2] for b in boxes); btm = max(b[3] for b in boxes)
    cw, ch = r - l + 4, btm - t + 4
    sheet = Image.new('RGBA', (cw * count, ch))
    for i, f in enumerate(frames):
        sheet.alpha_composite(f.crop((l - 2, t - 2, r + 2, btm + 2)), (i * cw, 0))
    info = save(sheet, out)
    info.update(frames=count, frameWidth=cw, frameHeight=ch)
    report[out] = info


strip_equal('coin-spin', 'sprites/coin-spin.webp', 6)
strip_equal('cube-rotate', 'sprites/cube-rotate.webp', 6)


# ---- player: one height, one cell, one baseline ---------------------------------------------
def opaque_box(im: Image.Image):
    return im.getchannel('A').point(lambda v: 255 if v > 200 else 0).getbbox()


PLAYER = {
    # name: (frames to use, reference frame index for height/baseline)
    'player-idle': (list(range(1, 5)), 0),
    'player-run': (list(range(4, 9)), 0),  # frames 1-3 are clipped at the source edge
    'player-jump': (list(range(1, 7)), 5),
}
idle_ref = Image.open(f'{SRC}/animations/player-idle/frame-01.png').convert('RGBA')
ib = opaque_box(idle_ref)
TARGET_H = ib[3] - ib[1]

prepared = {}
for name, (idx, ref) in PLAYER.items():
    frames = [clean(Image.open(f'{SRC}/animations/{name}/frame-{i:02d}.png'), rel=0.3) for i in idx]
    rb = opaque_box(frames[ref])
    scale = TARGET_H / (rb[3] - rb[1])
    scaled = [f.resize((round(f.width * scale), round(f.height * scale)), Image.LANCZOS) for f in frames]
    rb = opaque_box(scaled[ref])
    anchor_x = (rb[0] + rb[2]) / 2
    baseline = rb[3]
    prepared[name] = (scaled, anchor_x, baseline, scale)

# cell big enough for every frame once anchored
CW, CH = 0, 0
for scaled, ax, base, _ in prepared.values():
    for f in scaled:
        CW = max(CW, int(2 * max(ax, f.width - ax)) + 4)
        CH = max(CH, int(base + 6) + 0)
CH = max(CH, max(int(max(f.height for f in s[0]) + 0) for s in prepared.values()))
FEET = CH - 6  # feet baseline in the cell (leaves room for the jump shadow)
for name, (scaled, ax, base, scale) in prepared.items():
    sheet = Image.new('RGBA', (CW * len(scaled), CH))
    for i, f in enumerate(scaled):
        x = round(i * CW + CW / 2 - ax)
        y = round(FEET - base)
        sheet.alpha_composite(f, (max(x, i * CW), y) if y >= 0 else (max(x, i * CW), 0))
    out = f'sprites/{name}.webp'
    info = save(sheet, out)
    info.update(frames=len(scaled), frameWidth=CW, frameHeight=CH, scale=round(scale, 3))
    report[out] = info

# ---- film grain tile ------------------------------------------------------------------------
rng = np.random.default_rng(7)
noise = rng.normal(128, 38, (180, 180)).clip(0, 255).astype(np.uint8)
grain = Image.merge('RGBA', [Image.fromarray(noise)] * 3 + [Image.fromarray(np.full((180, 180), 22, np.uint8))])
report['grain.webp'] = save(grain, 'grain.webp', q=60)

print(json.dumps(report, indent=1))
total = sum(v['bytes'] for v in report.values())
print('TOTAL', total, 'bytes')

# ---- beacon: one clean lit frame; the pulse glow is drawn in CSS ------------------------------
b = Image.open(f'{SRC}/animations/beacon-pulse/frame-03.png').convert('RGBA')
ba = np.array(b)
ba[:10, :, 3] = 0  # rows 0-9 hold a dark crop sliver above the dome
b = clean(Image.fromarray(ba), rel=0.5, all_small=0.2)
report['machine/beacon.webp'] = save(trim(b), 'machine/beacon.webp')
print('BEACON', report['machine/beacon.webp'])
