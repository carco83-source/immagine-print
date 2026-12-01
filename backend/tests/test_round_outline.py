"""Round/oval item outline: default off, optional on (PNG + PDF)."""
import io
import json
import os
import re

import requests
from PIL import Image
from pypdf import PdfReader


def _read_env():
    with open("/app/frontend/.env") as f:
        for line in f:
            if line.startswith("REACT_APP_BACKEND_URL="):
                return line.split("=", 1)[1].strip().rstrip("/")
    raise RuntimeError("REACT_APP_BACKEND_URL missing")


BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", _read_env()).rstrip("/")
URL = f"{BASE_URL}/api/generate"


def img_bytes(color="white", size=(400, 300)):
    buf = io.BytesIO()
    Image.new("RGB", size, color).save(buf, "PNG")
    return buf.getvalue()


def post(item, fmt="png", cut_marks=False, color="white"):
    params = {"sheet": "A4", "orientation": "portrait", "items": [item], "duplex": False,
              "margin_top": 1, "margin_bottom": 1, "margin_left": 1, "margin_right": 1, "gap": 0.5,
              "cut_marks": cut_marks, "cut_color": "#FF0000", "format": fmt, "dpi": 150}
    return requests.post(URL, data={"params": json.dumps(params)},
                         files={"front_0": ("a.png", img_bytes(color), "image/png")}, timeout=60)


def red_pixels(content):
    im = Image.open(io.BytesIO(content)).convert("RGB")
    return sum(1 for r, g, b in im.getdata() if r > 180 and g < 100 and b < 100)


def ring_dark(content):
    """Count dark pixels in a ring just inside/outside the first ellipse edge (blue photo on white)."""
    im = Image.open(io.BytesIO(content)).convert("RGB")
    # grid is centred: locate the blue photo bbox, then sample around leftmost point of the ellipse
    blue = [(x, y) for y in range(0, im.height, 2) for x in range(0, im.width, 2)
            if im.getpixel((x, y))[2] > 200 and im.getpixel((x, y))[0] < 60]
    cy = (min(p[1] for p in blue) + max(p[1] for p in blue)) // 2
    cx = min(x for x in range(im.width) if im.getpixel((x, cy)) != (255, 255, 255))
    blue_x = min(x for x in range(im.width) if im.getpixel((x, cy))[2] > 200 and im.getpixel((x, cy))[0] < 60)
    cx = min(cx, blue_x)
    return [im.getpixel((x, cy)) for x in range(cx - 4, cx + 8)]


BASE_ITEM = {"width": 8, "height": 6, "copies": 2, "shape": "round"}


# PNG: default (no outline key) -> no red ring
def test_png_round_no_outline_field_default_off():
    r = post(dict(BASE_ITEM))
    assert r.status_code == 200, r.text
    assert r.headers["content-type"] == "image/png"
    assert red_pixels(r.content) == 0


def test_png_round_outline_false():
    r = post({**BASE_ITEM, "outline": False})
    assert r.status_code == 200
    assert red_pixels(r.content) == 0


def test_png_round_outline_true_has_ring():
    r = post({**BASE_ITEM, "outline": True})
    assert r.status_code == 200
    assert red_pixels(r.content) > 500


# Edge of ellipse with a coloured photo: outside pixels white when outline off
def test_png_edge_pixels_outline_off_vs_on():
    off = ring_dark(post({**BASE_ITEM}, color="blue").content)
    on = ring_dark(post({**BASE_ITEM, "outline": True}, color="blue").content)
    # outside-left pixels white when off
    assert all(p == (255, 255, 255) for p in off[:3]), off
    assert not any(p[0] > 180 and p[1] < 100 and p[2] < 100 for p in off)
    assert any(p[0] > 180 and p[1] < 100 and p[2] < 100 for p in on), on


# Rect items unaffected by outline flag
def test_png_rect_outline_true_ignored():
    r = post({"width": 8, "height": 6, "copies": 2, "shape": "rect", "outline": True})
    assert r.status_code == 200
    assert red_pixels(r.content) == 0


def _pdf_ops(content):
    data = PdfReader(io.BytesIO(content)).pages[0].get_contents().get_data().decode("latin-1")
    return data


# PDF: stroke ops only when outline on
def test_pdf_round_default_no_stroke():
    r = post(dict(BASE_ITEM), fmt="pdf")
    assert r.status_code == 200
    ops = _pdf_ops(r.content)
    assert not re.search(r"(^|\s)S(\s|$)", ops), "unexpected stroke op"


def test_pdf_round_outline_true_strokes():
    r = post({**BASE_ITEM, "outline": True}, fmt="pdf")
    assert r.status_code == 200
    ops = _pdf_ops(r.content)
    assert len(re.findall(r"(^|\s)S(\s|$)", ops)) >= 2


def test_outline_invalid_type_422():
    r = post({**BASE_ITEM, "outline": "maybe"})
    assert r.status_code == 422
