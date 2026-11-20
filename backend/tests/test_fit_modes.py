"""Fit modes (cover/contain/stretch) + EXIF orientation in /api/generate PNG export."""
import io
import json
import os

import pytest
import requests
from PIL import Image, ImageDraw


def _env():
    with open("/app/frontend/.env") as f:
        for line in f:
            if line.startswith("REACT_APP_BACKEND_URL="):
                return line.split("=", 1)[1].strip().rstrip("/")


BASE_URL = (os.environ.get("REACT_APP_BACKEND_URL") or _env()).rstrip("/")
URL = f"{BASE_URL}/api/generate"
DPI = 100
K = DPI / 2.54


def wide_png():
    im = Image.new("RGB", (1200, 400), "green")
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 399, 399], fill="red")
    d.rectangle([800, 0, 1199, 399], fill="blue")
    b = io.BytesIO(); im.save(b, "PNG"); return b.getvalue()


def exif6_jpg():
    # stored landscape: left red / right blue; orientation 6 -> displayed portrait top red / bottom blue
    im = Image.new("RGB", (4000, 3000), "blue")
    ImageDraw.Draw(im).rectangle([0, 0, 1999, 2999], fill="red")
    ex = Image.Exif(); ex[0x0112] = 6
    b = io.BytesIO(); im.save(b, "JPEG", quality=85, exif=ex); return b.getvalue()


def render(fit, data, name, w=9.5, h=13.5):
    params = {"sheet": "A4", "orientation": "portrait", "duplex": False, "width": w, "height": h,
              "margin_top": 1, "margin_bottom": 1, "margin_left": 1, "margin_right": 1, "gap": 0,
              "cut_marks": False, "cut_color": "#000000", "flip": "long", "format": "png", "dpi": DPI,
              "items": [{"width": w, "height": h, "copies": 1, "shape": "rect", "outline": False, "fit": fit, "hires": False}]}
    r = requests.post(URL, data={"params": json.dumps(params)}, files={"front_0": (name, data)}, timeout=90)
    assert r.status_code == 200, r.text[:300]
    return Image.open(io.BytesIO(r.content)).convert("RGB")


OX, OY = (21.0 - 9.5) / 2 - 1, (29.7 - 13.5) / 2 - 1  # single tile is centred on A4; tests use x,y in 1..10.5/1..14.5


def px(im, xcm, ycm):
    return im.getpixel((int((xcm + OX) * K), int((ycm + OY) * K)))


def is_(c, name):
    r, g, b = c
    return {"white": min(c) > 230, "red": r > 180 and g < 80 and b < 80, "blue": b > 180 and r < 80 and g < 80,
            "green": g > 90 and r < 80 and b < 80}[name]


# Tile occupies x 1..10.5cm, y 1..14.5cm (centre 5.75, 7.75)
class TestWideImageFits:
    def test_cover_crops_shows_green_centre_full_height(self):
        im = render("cover", wide_png(), "wide.png")
        assert is_(px(im, 5.75, 1.2), "green") and is_(px(im, 5.75, 14.3), "green")
        assert is_(px(im, 1.2, 7.75), "green")  # left thirds cropped away

    def test_contain_shows_white_bars(self):
        im = render("contain", wide_png(), "wide.png")
        assert is_(px(im, 5.75, 2.0), "white") and is_(px(im, 5.75, 13.5), "white")
        assert is_(px(im, 1.5, 7.75), "red") and is_(px(im, 10.0, 7.75), "blue")

    def test_stretch_distorts_full_tile(self):
        im = render("stretch", wide_png(), "wide.png")
        assert is_(px(im, 1.5, 1.2), "red") and is_(px(im, 10.0, 14.3), "blue")
        assert is_(px(im, 5.75, 1.2), "green")


class TestExifPhoto:
    @pytest.mark.parametrize("fit", ["cover", "contain", "stretch"])
    def test_exif6_is_upright(self, fit):
        im = render(fit, exif6_jpg(), "phone.jpg")
        assert is_(px(im, 5.75, 3.0), "red"), px(im, 5.75, 3.0)
        assert is_(px(im, 5.75, 12.5), "blue"), px(im, 5.75, 12.5)

    def test_exif6_contain_white_bars_left_right(self):
        # 3:4 photo in 9.5x13.5 box -> height-limited, width 10.125 > 9.5 so width-limited: bars top/bottom (~0.35cm)
        im = render("contain", exif6_jpg(), "phone.jpg")
        assert is_(px(im, 5.75, 1.1), "white")
        assert is_(px(im, 5.75, 3.0), "red")
