"""Cut a ChatGPT sticker sheet (grid of items on white) into separate transparent stickers.

usage: python3 scripts/slice_sheet.py raw/sheet.png COLS ROWS name1,name2,... [out_dir]

Moving pictures: add --pairs when the cells come in pairs of animation frames (dog-run1,dog-run2,...).
Both frames keep the same scale and their height in the cell, so the animal does not jump in size.

When a drawing pokes over its cell's edge, add --overlap 0.1 to cut 10% wider cells.

For each cell: remove the white background by flood-filling from the cell border
(white inside the sticker, like eyes, is kept), trim, pad, resize to 320px and save as
public/art/sticker/<name>.webp with transparency.
"""
import sys
from collections import deque
from pathlib import Path

from PIL import Image, ImageFilter

SIZE = 320
TOL = 38  # how far from pure white still counts as background


def is_bg(px):
    r, g, b = px[:3]
    return r > 255 - TOL and g > 255 - TOL and b > 255 - TOL


def clear_background(im: Image.Image) -> Image.Image:
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i]:
            continue
        seen[i] = 1
        if not is_bg(px[x, y]):
            continue
        px[x, y] = (255, 255, 255, 0)
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))
    # soften the cut edge a little so there is no white halo
    alpha = im.getchannel("A").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    im.putalpha(alpha)
    return im


def keep_main_shape(im: Image.Image) -> Image.Image:
    """drop bits of neighbouring stickers: keep the biggest blob and blobs at least 8% of its size"""
    a = im.getchannel("A")
    w, h = im.size
    m = a.load()
    label = [0] * (w * h)
    sizes = {}
    n = 0
    for y0 in range(h):
        for x0 in range(w):
            if m[x0, y0] <= 24 or label[y0 * w + x0]:
                continue
            n += 1
            q = deque([(x0, y0)])
            label[y0 * w + x0] = n
            cnt = 0
            while q:
                x, y = q.popleft()
                cnt += 1
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= nx < w and 0 <= ny < h and not label[ny * w + nx] and m[nx, ny] > 24:
                        label[ny * w + nx] = n
                        q.append((nx, ny))
            sizes[n] = cnt
    if not sizes:
        return im
    big = max(sizes.values())
    keep = {k for k, v in sizes.items() if v >= big * 0.08}
    px = im.load()
    for y in range(h):
        for x in range(w):
            l = label[y * w + x]
            if l and l not in keep:
                px[x, y] = (255, 255, 255, 0)
    return im


def main():
    over = 0.0
    if "--overlap" in sys.argv:
        i = sys.argv.index("--overlap")
        over = float(sys.argv[i + 1])
        del sys.argv[i:i + 2]
    pairs = "--pairs" in sys.argv
    if pairs:
        sys.argv.remove("--pairs")
    cuts = []
    src, cols, rows, names = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4].split(",")
    out = Path(sys.argv[5] if len(sys.argv) > 5 else "public/art/sticker")
    out.mkdir(parents=True, exist_ok=True)
    sheet = Image.open(src).convert("RGBA")
    W, H = sheet.size
    cw, ch = W / cols, H / rows
    for k, name in enumerate(names):
        if not name:
            continue
        c, r = k % cols, k // cols
        cell = sheet.crop((max(0, round((c - over) * cw)), max(0, round((r - over) * ch)), min(W, round((c + 1 + over) * cw)), min(H, round((r + 1 + over) * ch))))
        cut = keep_main_shape(clear_background(cell))
        box = cut.getchannel("A").point(lambda a: 255 if a > 24 else 0).getbbox()
        if not box:
            print("empty cell", name)
            continue
        if pairs:
            cuts.append((name, cut.crop(box), box[3]))
            continue
        cut = cut.crop(box)
        side = max(cut.size)
        pad = int(side * 0.06)
        canvas = Image.new("RGBA", (side + 2 * pad, side + 2 * pad), (0, 0, 0, 0))
        canvas.paste(cut, ((canvas.width - cut.width) // 2, canvas.height - pad - cut.height))
        canvas = canvas.resize((SIZE, SIZE), Image.LANCZOS)
        canvas.save(out / f"{name}.webp", "WEBP", quality=86, method=6)
        print("saved", out / f"{name}.webp", (out / f"{name}.webp").stat().st_size, "bytes")

    for (n1, a, ya), (n2, b, yb) in zip(cuts[::2], cuts[1::2]):
        floor, top = max(ya, yb), min(ya - a.height, yb - b.height)
        side = max(a.width, b.width, floor - top)
        pad = int(side * 0.04)
        for name, cut, y in ((n1, a, ya), (n2, b, yb)):
            canvas = Image.new("RGBA", (side + 2 * pad, side + 2 * pad), (0, 0, 0, 0))
            canvas.paste(cut, ((canvas.width - cut.width) // 2, canvas.height - pad - cut.height - (floor - y)))
            canvas.resize((SIZE, SIZE), Image.LANCZOS).save(out / f"{name}.webp", "WEBP", quality=86, method=6)
        print("saved pair", n1, n2)


if __name__ == "__main__":
    main()
