"""Paint the uncoloured stickers: white areas take the colour, dark outlines stay.

usage: python3 scripts/tint.py            (public/art/paint/<thing>.webp -> <thing>-<colour>.webp)
       python3 scripts/tint.py people/leo-stand    (a person covered in blue paint -> leo-stand-blue.webp)
"""
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageOps

ART = Path("public/art")
COLOURS = {"red": (238, 58, 54), "blue": (64, 145, 240), "yellow": (255, 212, 40), "green": (72, 190, 84), "orange": (255, 146, 36), "pink": (255, 128, 184)}


def tint(src: Path, colour: str, dst: Path):
    im = Image.open(src).convert("RGBA")
    rgb = ImageChops.multiply(im.convert("RGB"), Image.new("RGB", im.size, COLOURS[colour]))
    rgb.putalpha(im.getchannel("A"))
    rgb.save(dst, "WEBP", quality=86, method=6)


if len(sys.argv) == 2:
    # keep the brightness, replace the colours with cheerful blues (a plain tint makes skin look grey)
    p = ART / f"{sys.argv[1]}.webp"
    im = Image.open(p).convert("RGBA")
    out = ImageOps.colorize(ImageOps.autocontrast(im.convert("L")), black=(22, 38, 96), mid=(62, 140, 240), white=(205, 235, 255), midpoint=120).convert("RGBA")
    out.putalpha(im.getchannel("A"))
    out.save(p.with_name(f"{p.stem}-blue.webp"), "WEBP", quality=88)
else:
    things = [p for p in sorted((ART / "paint").glob("*.webp")) if "-" not in p.stem]
    for p in things:
        for c in COLOURS:
            tint(p, c, p.with_name(f"{p.stem}-{c}.webp"))
    print(len(things), "things x", len(COLOURS), "colours")
