import { useSyncExternalStore } from "react";
import { saveFont, getFont } from "./db";

export const TAG_W = 9;
export const TAG_H = 2.5;

export const TAG_FONTS = [
  { label: "Edwardian Script ITC", family: "'Edwardian Script ITC', 'Great Vibes'", note: "se non installato: Great Vibes" },
  { label: "Snell Roundhand", family: "'Snell Roundhand', 'Pinyon Script'", note: "se non installato: Pinyon Script" },
  { label: "Alex Brush", family: "'Alex Brush'" },
  { label: "Times New Roman", family: "'Times New Roman', Tinos", note: "se non installato: Tinos" },
];

export const newTxt = (extra = {}) => ({ text: "", font: TAG_FONTS[0].family, color: "#1F2937", bold: false, italic: false, align: "center", ...extra });

let custom = [];
const listeners = new Set();
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const useFonts = () => useSyncExternalStore(subscribe, () => custom);
const isCustom = (family) => custom.some((f) => f.family === family);
const nameOf = (family) => family.replace(/^'|'$/g, "");

async function register(name, data) {
  const face = new FontFace(name, data);
  await face.load();
  document.fonts.add(face);
  const family = `'${name}'`;
  if (!isCustom(family)) custom = [...custom, { label: name, family, note: "caricato" }];
  listeners.forEach((fn) => fn());
  return family;
}

export async function addFontFile(file) {
  const name = file.name.replace(/\.\w+$/, "").replace(/['"\\]/g, "");
  const family = await register(name, await file.arrayBuffer());
  await saveFont(name, file);
  return family;
}

export const customFontNames = (families) => families.filter(isCustom).map(nameOf);

export async function restoreFonts(names) {
  for (const name of names) {
    if (isCustom(`'${name}'`)) continue;
    const rec = await getFont(name);
    if (rec) await register(name, await rec.blob.arrayBuffer());
  }
}

export function drawFit(ctx, img, x, y, w, h, fit) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  if (fit === "stretch") ctx.drawImage(img.el, x, y, w, h);
  else {
    const s = fit === "cover" ? Math.max(w / img.w, h / img.h) : Math.min(w / img.w, h / img.h);
    const dw = img.w * s, dh = img.h * s;
    ctx.drawImage(img.el, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }
  ctx.restore();
}

const fontCss = (c, size) => `${c.italic ? "italic " : ""}${c.bold ? "bold " : ""}${size}px ${c.font}`;

// Auto-fits multi-line text inside the zone using real glyph bounds; `safe` = minimum gap (px) from the zone edges.
export function drawText(ctx, c, x, y, w, h, safe) {
  if (!c?.text?.trim()) return;
  const lines = c.text.split("\n");
  const pad = safe ?? Math.min(w, h) * 0.1;
  const aw0 = w - 2 * pad, ah0 = h - 2 * pad;
  const aw = c.bold ? aw0 * 0.94 : aw0, ah = c.bold ? ah0 * 0.94 : ah0;
  if (aw0 <= 0 || ah0 <= 0) return;
  const measure = (s) => {
    ctx.font = fontCss(c, s);
    ctx.textAlign = c.align; // bounding-box left/right are relative to the current alignment

    const m = lines.map((l) => ctx.measureText(l || " "));
    const A = (x) => x.actualBoundingBoxAscent || s * 0.8, D = (x) => x.actualBoundingBoxDescent || s * 0.2;
    const asc = A(m[0]), desc = D(m[m.length - 1]);
    const wid = Math.max(...m.map((x) => (x.actualBoundingBoxLeft || 0) + (x.actualBoundingBoxRight || x.width)));
    return { m, asc, desc, wid, hgt: s * 1.15 * (lines.length - 1) + asc + desc };
  };
  const s0 = 100;
  const r = measure(s0);
  const size = s0 * Math.min(aw / r.wid, ah / r.hgt) * Math.min(1.5, Math.max(0.2, (c.scale ?? 100) / 100));
  const { m, asc, hgt } = measure(size);
  ctx.fillStyle = c.color;
  // stronger bold: script fonts have no bold face, so thicken glyphs with a same-colour stroke
  const sw = c.bold ? size * 0.045 : 0;
  ctx.strokeStyle = c.color;
  ctx.lineWidth = sw;
  ctx.lineJoin = "round";
  ctx.textAlign = c.align;
  ctx.textBaseline = "alphabetic";
  // visual centring: the inked block (first-line ascent to last-line descent) sits in the middle of the zone
  const base = y + h / 2 - hgt / 2 + asc;
  lines.forEach((l, i) => {
    const L = m[i].actualBoundingBoxLeft || 0, R = m[i].actualBoundingBoxRight || m[i].width;
    // glyph box spans [tx-L, tx+R]; centre it on the zone for centred text
    const ax = c.align === "left" ? x + pad + L + sw / 2 : c.align === "right" ? x + w - pad - R - sw / 2 : x + w / 2 + (L - R) / 2;
    const tx = Math.min(Math.max(ax, x + pad + L + sw / 2), x + w - pad - R - sw / 2);
    ctx.fillText(l, tx, base + i * size * 1.15);
    if (sw) ctx.strokeText(l, tx, base + i * size * 1.15);
  });
}

export const loadFont = (c) => (c?.text?.trim() ? document.fonts.load(fontCss(c, 40), c.text) : null);

// Renders a bomboniera tag tile: image (+ optional text) on the front, text on the back, right half.
export async function composeTag(item, side, wcm, hcm, dpi, bg) {
  const k = dpi / 2.54;
  const W = Math.max(1, Math.round(wcm * k)), H = Math.max(1, Math.round(hcm * k));
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = bg || "#fff";
  ctx.fillRect(0, 0, W, H);
  const zx = Math.round(W / 2), zw = W - zx;
  const safe = 0.3 * k;
  if (side === "front") {
    if (item.front) drawFit(ctx, item.front, zx, 0, zw, H, item.fit);
    if (!item.frontTxt?.on) return cv;
    await loadFont(item.frontTxt);
    if (item.frontTxt.pos === "left") drawText(ctx, item.frontTxt, 0, 0, zx, H, safe);
    else drawText(ctx, item.frontTxt, zx, 0, zw, H, safe);
  } else {
    await loadFont(item.backTxt);
    drawText(ctx, item.backTxt, zx, 0, zw, H, safe);
  }
  return cv;
}

export const canvasBlob = (cv, name) =>
  new Promise((res) => cv.toBlob((b) => res(new File([b], name, { type: "image/png" })), "image/png"));
