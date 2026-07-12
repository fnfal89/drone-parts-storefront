#!/usr/bin/env python3
"""
Placeholder image generator.

Reads data/store.json and renders schematic-style placeholder images to the
EXACT paths the data file references (product images, category tiles, hero,
OG image, logo, favicon). After pivoting store.json to a new niche, run:

    npm run placeholders        # or: python3 scripts/generate-placeholders.py

...and every placeholder regenerates to match the new products and theme
colors — or drop real photos at the same paths instead.

Requires Pillow:  pip install pillow
"""
import json
import os
import textwrap

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")

with open(os.path.join(ROOT, "data", "store.json"), encoding="utf-8") as fh:
    STORE = json.load(fh)

META = STORE["siteMeta"]
COLORS = META["theme"]["colors"]


def hexrgb(value):
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


BG = hexrgb(COLORS["background"])
SURFACE = hexrgb(COLORS["surface"])
LINE = hexrgb(COLORS["border"])
INK = hexrgb(COLORS["text"])
MUTED = hexrgb(COLORS["textMuted"])
PRIMARY = hexrgb(COLORS["primary"])
ACCENT = hexrgb(COLORS["accent"])

# Per-category tint rotation so tiles do not all look identical.
TINTS = [PRIMARY, ACCENT, hexrgb("#7FB8A0"), hexrgb("#8FA8D8")]

FONT_CANDIDATES = {
    "bold": [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
        "C:/Windows/Fonts/arialbd.ttf",
    ],
    "mono": [
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
        "/System/Library/Fonts/Menlo.ttc",
        "C:/Windows/Fonts/consola.ttf",
    ],
}


def font(kind, size):
    for path in FONT_CANDIDATES[kind]:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def mix(c1, c2, t):
    return tuple(int(a + (b - a) * t) for a, b in zip(c1, c2))


def base_canvas(w, h, tint):
    """Vertical gradient from background toward a faint tint, plus grid."""
    img = Image.new("RGB", (w, h), BG)
    draw = ImageDraw.Draw(img)
    bottom = mix(BG, tint, 0.14)
    for y in range(h):
        draw.line([(0, y), (w, y)], fill=mix(BG, bottom, y / h))

    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    step = 42
    for x in range(0, w, step):
        od.line([(x, 0), (x, h)], fill=LINE + (46,))
    for y in range(0, h, step):
        od.line([(0, y), (w, y)], fill=LINE + (46,))
    img = Image.alpha_composite(img.convert("RGBA"), overlay)

    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    r = int(min(w, h) * 0.45)
    gd.ellipse([w - r - r // 2, -r // 2, w + r // 2, r + r // 2], fill=tint + (46,))
    glow = glow.filter(ImageFilter.GaussianBlur(r / 2))
    return Image.alpha_composite(img, glow)


def corner_brackets(draw, w, h, tint, pad=26, arm=30, width=4):
    for cx, cy, dx, dy in [(pad, pad, 1, 1), (w - pad, pad, -1, 1),
                           (pad, h - pad, 1, -1), (w - pad, h - pad, -1, -1)]:
        draw.line([(cx, cy), (cx + dx * arm, cy)], fill=tint + (200,), width=width)
        draw.line([(cx, cy), (cx, cy + dy * arm)], fill=tint + (200,), width=width)


def reticle(draw, cx, cy, radius, tint):
    """Footprint-style reticle: rings, crosshair ticks, pin-1 dot, pads."""
    draw.ellipse([cx - radius, cy - radius, cx + radius, cy + radius],
                 outline=tint + (210,), width=4)
    r2 = int(radius * 0.66)
    draw.ellipse([cx - r2, cy - r2, cx + r2, cy + r2], outline=MUTED + (120,), width=2)
    tick = int(radius * 0.16)
    for dx, dy in [(1, 0), (-1, 0), (0, 1), (0, -1)]:
        start = (cx + dx * (radius - tick // 2), cy + dy * (radius - tick // 2))
        end = (cx + dx * (radius + tick), cy + dy * (radius + tick))
        draw.line([start, end], fill=tint + (210,), width=3)
    draw.ellipse([cx - 5, cy - 5, cx + 5, cy + 5], fill=tint + (230,))
    # Pin-1 marker (silkscreen convention)
    px, py = cx - int(radius * 0.78), cy - int(radius * 0.78)
    draw.ellipse([px - 7, py - 7, px + 7, py + 7], outline=INK + (170,), width=2)
    # Pad row under the ring
    pad_y = cy + radius + 34
    pad_w, pad_h, gap = 30, 14, 14
    total = 4 * pad_w + 3 * gap
    x = cx - total // 2
    for _ in range(4):
        draw.rounded_rectangle([x, pad_y, x + pad_w, pad_y + pad_h], radius=3,
                               fill=mix(tint, INK, 0.25) + (190,))
        x += pad_w + gap


def spaced(text, gap=" "):
    return gap.join(list(text.upper()))


def product_label(product):
    """Pick the most 'model-number-ish' token from the name for the big label."""
    for token in product["name"].replace("(", " ").replace(")", " ").split():
        if any(ch.isdigit() for ch in token) and len(token) <= 12:
            return token.upper().rstrip(",")
    return product["sku"].split("-")[-1]


def draw_frame_text(img, draw, w, h, tint, sku, big, small, index):
    brand_f = font("mono", max(16, w // 46))
    draw.text((30, 28), spaced(META["brandName"]), font=brand_f, fill=MUTED + (220,))
    draw.text((w - 30, 28), sku, font=brand_f, fill=tint + (230,), anchor="ra")

    big_f = font("bold", max(40, w // 9))
    draw.text((w // 2, int(h * 0.60) + 70), big, font=big_f,
              fill=INK + (245,), anchor="mm")

    small_f = font("mono", max(15, w // 44))
    lines = textwrap.wrap(small, width=34)[:2]
    y = int(h * 0.60) + 70 + big_f.size // 2 + 22
    for line in lines:
        draw.text((w // 2, y), line, font=small_f, fill=MUTED + (230,), anchor="ma")
        y += small_f.size + 8
    draw.text((30, h - 40), index, font=small_f, fill=MUTED + (200,))


def render_product(product, tint):
    for i, image in enumerate(product["images"], start=1):
        w = h = 800
        canvas = base_canvas(w, h, tint)
        draw = ImageDraw.Draw(canvas)
        corner_brackets(draw, w, h, tint)
        cy = int(h * 0.40)
        radius = 170 if i == 1 else 130
        cx = w // 2 if i == 1 else int(w * 0.62)
        reticle(draw, cx, cy, radius, tint)
        if i == 2:  # "detail view" variant gets a dimension line
            draw.line([(90, cy), (cx - radius - 20, cy)], fill=tint + (170,), width=2)
            draw.line([(90, cy - 12), (90, cy + 12)], fill=tint + (170,), width=2)
        draw_frame_text(canvas, draw, w, h, tint, product["sku"],
                        product_label(product), product["name"], f"0{i} / 02")
        out = os.path.join(PUBLIC, image["src"].lstrip("/"))
        os.makedirs(os.path.dirname(out), exist_ok=True)
        canvas.convert("RGB").save(out, "JPEG", quality=82)


def render_category(cat, tint):
    w, h = 800, 534
    canvas = base_canvas(w, h, tint)
    draw = ImageDraw.Draw(canvas)
    corner_brackets(draw, w, h, tint, pad=22, arm=24)
    reticle(draw, int(w * 0.72), int(h * 0.42), 100, tint)
    draw.text((36, h - 120), spaced(META["brandName"]), font=font("mono", 15),
              fill=MUTED + (210,))
    draw.text((34, h - 92), cat["name"], font=font("bold", 52), fill=INK + (245,))
    out = os.path.join(PUBLIC, cat["image"]["src"].lstrip("/"))
    os.makedirs(os.path.dirname(out), exist_ok=True)
    canvas.convert("RGB").save(out, "JPEG", quality=82)


def render_hero():
    w, h = 1600, 1200
    canvas = base_canvas(w, h, PRIMARY)
    draw = ImageDraw.Draw(canvas)
    corner_brackets(draw, w, h, ACCENT, pad=40, arm=48, width=5)
    reticle(draw, int(w * 0.5), int(h * 0.44), 300, PRIMARY)
    small = font("mono", 26)
    draw.text((60, h - 80), spaced(META["tagline"]), font=small, fill=MUTED + (230,))
    draw.text((w - 60, 56), META["copy"]["home"]["heroKicker"].upper(), font=small,
              fill=ACCENT + (230,), anchor="ra")
    out = os.path.join(PUBLIC, META["heroImage"]["src"].lstrip("/"))
    canvas.convert("RGB").save(out, "JPEG", quality=82)


def render_og():
    w, h = 1200, 630
    canvas = base_canvas(w, h, PRIMARY)
    draw = ImageDraw.Draw(canvas)
    corner_brackets(draw, w, h, ACCENT, pad=30, arm=34)
    reticle(draw, int(w * 0.82), int(h * 0.5), 130, PRIMARY)
    draw.text((70, 200), spaced("Parts catalog"), font=font("mono", 22),
              fill=ACCENT + (230,))
    draw.text((66, 240), META["brandName"], font=font("bold", 88), fill=INK + (250,))
    draw.text((70, 360), META["tagline"], font=font("mono", 30), fill=MUTED + (235,))
    draw.rectangle([70, 430, 320, 438], fill=PRIMARY + (255,))
    out = os.path.join(PUBLIC, META["ogImage"].lstrip("/"))
    canvas.convert("RGB").save(out, "JPEG", quality=85)


def quad_mark(size, color, bg=None):
    """Simple quadcopter top-view glyph: X arms, four motor rings, center dot."""
    img = Image.new("RGBA", (size, size), bg if bg else (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    c = size // 2
    arm = int(size * 0.30)
    lw = max(6, size // 18)
    ring = int(size * 0.12)
    for dx, dy in [(1, 1), (-1, 1), (1, -1), (-1, -1)]:
        end = (c + dx * arm, c + dy * arm)
        draw.line([(c, c), end], fill=color, width=lw)
        draw.ellipse([end[0] - ring, end[1] - ring, end[0] + ring, end[1] + ring],
                     outline=color, width=lw)
    dot = max(6, size // 16)
    draw.ellipse([c - dot, c - dot, c + dot, c + dot], fill=color)
    return img


def render_marks():
    quad_mark(320, PRIMARY + (255,)).save(os.path.join(PUBLIC, META["logo"]["src"].lstrip("/")))
    icon = Image.new("RGBA", (512, 512), BG + (255,))
    icon.alpha_composite(quad_mark(512, PRIMARY + (255,)))
    icon.save(os.path.join(ROOT, "app", "icon.png"))


def main():
    for i, cat in enumerate(STORE["categories"]):
        render_category(cat, TINTS[i % len(TINTS)])
    cat_tint = {c["slug"]: TINTS[i % len(TINTS)] for i, c in enumerate(STORE["categories"])}
    for product in STORE["products"]:
        render_product(product, cat_tint.get(product["category"], PRIMARY))
    render_hero()
    render_og()
    render_marks()
    total = sum(len(p["images"]) for p in STORE["products"])
    print(f"Generated {total} product images, {len(STORE['categories'])} category tiles, "
          f"hero, OG image, logo and favicon.")


if __name__ == "__main__":
    main()
