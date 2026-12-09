import { useEffect, useMemo, useRef, useState } from "react";
import { useHistory } from "./lib/useHistory";
import { Toolbar, CutBack, Tools } from "./components/Toolbar";
import { MobileTopBar, TileOverlay } from "./components/MobileWork";
import { ImageEditor } from "./components/ImageEditor";
import { DecoPanel } from "./components/DecoPanel";
import { EraserDialog } from "./components/EraserDialog";
import { FormatsMenu } from "./components/PassportPresets";
import { OptionsPanel, MobileDock, DockBody } from "./components/MarginsBar";
import { useDesktop } from "./lib/useDesktop";
import "@/App.css";
import axios from "axios";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import { Toaster } from "./components/ui/sonner";
import { Controls } from "./components/Controls";
import { ExportBar } from "./components/ExportBar";
import { SheetPreview } from "./components/SheetPreview";
import { computePages, SHEETS, backTiles } from "./lib/layout";
import { loadForPrint, loadImage } from "./lib/image";
import { newTxt, customFontNames, restoreFonts } from "./lib/tag";
import { canvasBlob } from "./lib/tag";
import { newDeco, hasDeco, isComposed, composeSide } from "./lib/deco";
import { saveTemplate, saveWork } from "./lib/db";
import { useTagPreviews } from "./lib/useTagPreviews";
import { tileSize } from "./lib/layout";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const DEFAULTS = {
  sheet: "A4", custom_w: 25, custom_h: 35, orientation: "portrait", duplex: false, width: 8.5, height: 5.5,
  margin_top: 1, margin_bottom: 1, margin_left: 1, margin_right: 1, gap: 0,
  cut_marks: true, cut_color: "#000000", flip: "long", format: "pdf", dpi: 300,
};

let uid = 0;
const newItem = (front = null) => ({ id: ++uid, front, back: null, copies: 1, width: 9.5, height: 13.5, fit: "cover", shape: "rect", outline: false, tag: false, frontTxt: newTxt({ pos: "left", on: false }), backTxt: newTxt(), deco: newDeco() });
const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1;
const fmtPatch = (f) => (!f ? {} : f.id === "tag" ? { tag: true, width: f.w, height: f.h, shape: "rect" } : { tag: false, width: f.w, height: f.h });
const thumbOf = (img) => {
  const cv = document.createElement("canvas");
  const k = 120 / Math.max(img.w, img.h);
  cv.width = Math.round(img.w * k);
  cv.height = Math.round(img.h * k);
  cv.getContext("2d").drawImage(img.el, 0, 0, cv.width, cv.height);
  return cv.toDataURL("image/jpeg", 0.7);
};
const num = (v) => (Number.isFinite(v) ? v : 0);
const NUM_KEYS = ["width", "height", "gap", "margin_top", "margin_bottom", "margin_left", "margin_right"];

export default function App() {
  const [p, setP] = useState(DEFAULTS);
  const [items, setItems] = useState(() => [newItem()]);
  const [view, setView] = useState("front");
  const [pageIdx, setPageIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [eraser, setEraser] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [dock, setDock] = useState(null);
  const [work, setWork] = useState(null);
  const [host, setHost] = useState(null);
  const [portal, setPortal] = useState(null);
  const pinch = useRef(null);
  const desktop = useDesktop();
  const snap = useMemo(() => ({ p, items }), [p, items]);
  const { undo, redo, canUndo, canRedo } = useHistory(snap, (s) => { setP(s.p); setItems(s.items); });
  useEffect(() => {
    const key = (e) => {
      if (eraser || !(e.ctrlKey || e.metaKey) || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (k === "z" && !e.shiftKey) { e.preventDefault(); undo(); }
      else if (k === "y" || (k === "z" && e.shiftKey)) { e.preventDefault(); redo(); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [undo, redo, eraser]);
  const eraserTargets = useMemo(() => items.flatMap((it, i) => {
    const L = String.fromCharCode(65 + i);
    return [
      it.front && { key: `${i}-front`, id: it.id, side: "front", image: it.front, label: p.duplex ? `${L} fronte` : L },
      p.duplex && it.back && { key: `${i}-back`, id: it.id, side: "back", image: it.back, label: `${L} retro` },
    ].filter(Boolean);
  }), [items, p.duplex]);
  const set = (patch) => setP((s) => ({ ...s, ...patch }));
  const [linkAll, setLinkAll] = useState(true);
  const [selId, setSelId] = useState(null);
  const shared = (patch) => Object.fromEntries(Object.entries(patch).filter(([k]) => !["id", "front", "back", "shape", "outline"].includes(k)));
  const update = (id, patch) => setItems((s) => {
    const common = linkAll ? shared(patch) : {};
    return s.map((it) => (it.id === id ? { ...it, ...patch } : { ...it, ...common }));
  });
  const fromFirst = (s, it) => (linkAll && s[0] ? { ...it, ...shared(s[0]) } : it);
  const remove = (id) => setItems((s) => s.filter((it) => it.id !== id));
  const move = (from, to) => setItems((s) => {
    if (to < 0 || to >= s.length || from === to) return s;
    const n = [...s];
    n.splice(to, 0, n.splice(from, 1)[0]);
    return n;
  });
  const [fmt, setFmt] = useState(null);
  const activeFmt = fmt && items.every((it) => it.width === fmt.w && it.height === fmt.h && !!it.tag === (fmt.id === "tag")) ? fmt : null;
  const pickFormat = (f) => {
    const next = f.id === "free" ? null : f;
    setFmt(next);
    if (!next) return setItems((s) => s.map((it) => ({ ...it, tag: false })));
    setItems((s) => s.map((it) => ({ ...it, ...fmtPatch(next) })));
    if (next.id === "tag") set({ duplex: true });
    toast.success(`${f.label}: applicato a tutte le immagini`);
  };
  const addFiles = async (files) => {
    const imgs = await Promise.all(files.filter((f) => f.type.startsWith("image/")).map(loadForPrint));
    if (imgs.some((i) => i.op === "bg")) toast.success("Sfondo a quadretti/trasparente sostituito con bianco");
    if (!imgs.length) return;
    const fresh = imgs.map((img) => ({ ...newItem(img), ...fmtPatch(activeFmt) }));
    setItems((s) => (s.length === 1 && !s[0].front ? fresh : [...s, ...fresh.map((it) => fromFirst(s, it))]));
  };
  const fillFiles = async (id, files) => {
    const imgs = await Promise.all(files.filter((f) => f.type.startsWith("image/")).map(loadForPrint));
    if (!imgs.length) return;
    if (imgs.some((i) => i.op === "bg")) toast.success("Sfondo a quadretti/trasparente sostituito con bianco");
    setItems((s) => {
      const base = s.find((it) => it.id === id);
      const rest = imgs.slice(1).map((img) => ({ ...newItem(img), ...shared(base), id: ++uid, front: img, back: null }));
      const at = s.indexOf(base) + 1;
      return [...s.slice(0, at - 1), { ...base, front: imgs[0] }, ...rest, ...s.slice(at)];
    });
    if (imgs.length > 1) toast.success(`${imgs.length} immagini caricate con la stessa misura`);
  };
  const sizeAll = (sz) => {
    setItems((s) => s.map((it) => ({ ...it, ...sz })));
    toast.success(`Misura ${sz.width} × ${sz.height} cm applicata a tutte le immagini`);
  };

  const [tplVersion, setTplVersion] = useState(0);
  const onSaveTemplate = async (item, name) => {
    const [w, h] = tileSize(item, p);
    const thumb = (await composeSide(item, "front", w, h, 60)).toDataURL();
    const { fit, shape, outline, tag, frontTxt, backTxt, deco } = item;
    await saveTemplate({
      name, created: new Date().toISOString(), size: [w, h], thumb,
      item: { fit, shape, outline, tag, frontTxt, backTxt, deco },
      image: item.front?.file || null, fonts: customFontNames([frontTxt.font, backTxt.font]),
    });
    setTplVersion((v) => v + 1);
    toast.success(`Modello "${name}" salvato`);
  };
  const onSaveWork = async () => {
    const name = window.prompt("Nome del lavoro", `Lavoro ${new Date().toLocaleString("it-IT", { dateStyle: "short", timeStyle: "short" })}`);
    if (!name?.trim()) return;
    const fonts = customFontNames(items.flatMap((it) => [it.frontTxt.font, it.backTxt.font]));
    const first = items.find((it) => it.front);
    try {
      await saveWork({
        name: name.trim(), created: new Date().toISOString(), p, fonts, thumb: first ? thumbOf(first.front) : null,
        items: items.map(({ front, back, ...rest }) => ({ ...rest, front: front?.file || null, back: back?.file || null })),
      });
    } catch {
      return toast.error("Impossibile salvare: spazio del browser esaurito");
    }
    setTplVersion((v) => v + 1);
    toast.success(`Lavoro "${name.trim()}" salvato`);
  };
  const onOpenWork = async (w) => {
    await restoreFonts(w.fonts || []);
    const load = (f) => (f ? loadImage(new File([f], f.name || "immagine.png", { type: f.type })) : null);
    const restored = await Promise.all(w.items.map(async (it) => ({ ...it, id: ++uid, front: await load(it.front), back: await load(it.back) })));
    setP({ ...DEFAULTS, ...w.p, ...(w.p.sheet === "25x35" ? { sheet: "custom", custom_w: 25, custom_h: 35 } : {}) });
    setItems(restored.length ? restored : [newItem()]);
    setPageIdx(0);
    toast.success(`Lavoro "${w.name}" aperto`);
  };
  const onUseTemplate = async (tpl) => {
    await restoreFonts(tpl.fonts || []);
    const front = tpl.image ? await loadImage(new File([tpl.image], tpl.image.name || "modello.png", { type: tpl.image.type })) : null;
    const [width, height] = tpl.size;
    const it = { ...newItem(front), ...tpl.item, width, height };
    if (it.frontTxt.on === undefined) it.frontTxt = { ...it.frontTxt, on: !!it.frontTxt.text?.trim() };
    if (it.tag) set({ duplex: true });
    setItems((s) => (s.length === 1 && !s[0].front ? [it] : [...s, it]));
    toast.success(`Modello "${tpl.name}" caricato`);
  };

  const clean = useMemo(() => {
    const c = { ...p };
    NUM_KEYS.forEach((k) => (c[k] = num(c[k])));
    return c;
  }, [p]);
  const cleanItems = useMemo(() => items.map((it) => ({ ...it, width: num(it.width), height: num(it.height) })), [items]);
  const info = useMemo(() => computePages(cleanItems, clean), [cleanItems, clean]);
  const page = Math.min(pageIdx, Math.max(0, info.pages.length - 1));
  const showBack = p.duplex && view === "back";
  useEffect(() => {
    const f = (e) => {
      const [id, side] = e.detail.key.split("-");
      setSelId(+id);
      setView(side);
      setDock(null);
      setWork({ id: +id, side, tab: e.detail.tab, act: e.detail.act, n: Date.now() });
    };
    window.addEventListener("mobile-work", f);
    return () => window.removeEventListener("mobile-work", f);
  }, []);
  useEffect(() => { setWork((w) => (w && p.duplex && w.side !== view ? null : w)); }, [view, p.duplex]);
  const tagUrls = useTagPreviews(cleanItems, clean);
  const zoomBy = (d) => setZoom((z) => Math.min(4, Math.max(0.5, +(z + d).toFixed(2))));

  const onExport = async () => {
    if (items.some((it) => !it.front && !hasDeco(it, "front"))) return toast.error("Carica il fronte di ogni immagine (o aggiungi sfondo/testo)");
    if (p.duplex && items.some((it) => !it.back && !it.tag && !hasDeco(it, "back"))) return toast.error("Carica il retro di ogni immagine (o aggiungi sfondo/testo sul retro)");
    if (!info.total) return toast.error("Nessuna immagine entra nel foglio");
    const fd = new FormData();
    fd.append("params", JSON.stringify({ ...clean, items: cleanItems.map((it) => ({ width: it.width, height: it.height, copies: it.copies, shape: it.shape, outline: it.outline, fit: isComposed(it) ? "stretch" : it.fit, hires: isComposed(it) })) }));
    setLoading(true);
    try {
      for (const [i, it] of cleanItems.entries()) {
        if (isComposed(it)) {
          const [w, h] = tileSize(it, clean);
          const dpi = Math.max(p.dpi, 600);
          fd.append(`front_${i}`, await canvasBlob(await composeSide(it, "front", w, h, dpi), `fronte_${i}.png`));
          if (p.duplex) fd.append(`back_${i}`, await canvasBlob(await composeSide(it, "back", w, h, dpi), `retro_${i}.png`));
        } else {
          fd.append(`front_${i}`, it.front.file);
          if (p.duplex) fd.append(`back_${i}`, it.back.file);
        }
      }
      const res = await axios.post(`${API}/generate`, fd, { responseType: "blob" });
      const multi = p.format !== "pdf" && (p.duplex || info.pages.length > 1);
      const name = `stampa_${p.sheet === "custom" ? `${p.custom_w}x${p.custom_h}cm` : `${p.sheet}_${p.orientation === "portrait" ? "vert" : "oriz"}`}.${multi ? "zip" : p.format}`;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(res.data);
      a.download = name;
      a.click();
      toast.success(`File generato: ${name}`);
    } catch (e) {
      let msg = e.message;
      try { msg = JSON.parse(await e.response.data.text()).detail; } catch (_) { /* keep message */ }
      toast.error(typeof msg === "string" ? msg : "Errore nella generazione");
    } finally {
      setLoading(false);
    }
  };

  const selIdx = Math.max(0, items.findIndex((it) => it.id === selId));
  const sel = items[selIdx];
  const exportDisabled = !items.some((it) => it.front || hasDeco(it, "front"));
  const measures = { p, set, info, sel, idx: selIdx, update, sizeAll: items.length > 1 && !linkAll ? sizeAll : null };
  const wItem = work && items.find((it) => it.id === work.id);
  const wSide = work && (p.duplex ? work.side : "front");
  const onWork = (tab, act) => {
    if (!sel) return;
    const side = showBack ? "back" : "front";
    setDock(null);
    setWork({ id: sel.id, side, tab, act, n: Date.now() });
  };
  const curTiles = showBack ? backTiles(info.pages[page] || [], info.W, info.H, clean) : info.pages[page] || [];
  const wTile = wItem && work.tab === "text" ? curTiles.find((t) => items[t.idx]?.id === wItem.id) : null;
  const svgId = `sheet-preview-${showBack ? "back" : "front"}`;
  const wIdx = wItem ? items.indexOf(wItem) : 0;
  const mobilePanel = !desktop && (work && wItem && work.tab === "text" ? (
    <DecoPanel key={work.n} item={wItem} t={`item-${wIdx}`} set={(patch) => update(wItem.id, patch)} fixedSide={wSide} embedded initialAdd={work.act} stagePortal={portal} />
  ) : dock === "sheet" || dock === "size" ? <DockBody tab={dock} {...measures} /> : null);
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#0B0F17] text-slate-100">
      <Toaster theme="dark" position="top-right" />
      <header className="z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-slate-800 bg-[#111827]/90 px-2 backdrop-blur-md lg:px-6">
        <div className="flex shrink-0 items-center gap-3">
          <div className="flex gap-0.5">
            {["#00A8E8", "#E6007E", "#FFD100", "#F1F5F9"].map((c) => <span key={c} className="h-4 w-1.5" style={{ background: c }} />)}
          </div>
          <h1 className="hidden font-display text-lg font-bold tracking-tight sm:block">Impagina<span className="text-slate-500">Print</span></h1>
        </div>
        {!desktop && <MobileTopBar {...{ p, set, undo, redo, canUndo, canRedo, view, setView, linkAll }} setLinkAll={(v) => { setLinkAll(v); toast(v ? "Le modifiche valgono per tutte le immagini" : "Le modifiche valgono solo per l'immagine selezionata"); }} many={items.length > 1}
          formats={<FormatsMenu compact current={activeFmt?.id} onPick={pickFormat} />} cut={<CutBack compact p={p} set={set} />} />}
        {desktop && <span data-testid="sheet-dims" className="shrink-0 font-mono text-[11px] text-slate-400">{p.sheet === "custom" ? "Su misura" : SHEETS[p.sheet].label} · {info.W} × {info.H} cm</span>}
      </header>
      <EraserDialog open={!!eraser} onOpenChange={(o) => !o && setEraser(null)} initialMode={eraser || "erase"} targets={eraserTargets}
        onApply={(t, img) => { update(t.id, { [t.side]: img }); toast.success("Modifica applicata"); }} />

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
        <aside data-testid="options-sidebar" className={`order-3 w-full min-w-0 flex-col border-r border-slate-800 bg-[#111827] lg:order-1 lg:flex lg:w-1/4 lg:min-w-[380px] lg:overflow-y-auto ${!desktop && dock === "images" && !work ? "flex max-h-[48vh] overflow-y-auto border-t" : "hidden"}`}>
          {desktop && <Toolbar {...{ p, set, undo, redo, canUndo, canRedo }} onTool={setEraser} formats={<FormatsMenu current={activeFmt?.id} onPick={pickFormat} />} />}
          <Controls {...{ p, set, items, update, remove, move, addFiles, fillFiles, linkAll, setLinkAll, selId: sel?.id, setSelId, info, onSaveTemplate, onUseTemplate, tplVersion, onOpenWork }} />
        </aside>
        {mobilePanel && (
          <div data-testid={work ? "mobile-work-panel" : `dock-panel-${dock}`} className={`order-3 ${work ? "max-h-[28vh]" : "max-h-[40vh]"} shrink-0 overflow-y-auto border-t border-slate-700 bg-[#111827] px-3 pb-3 pt-2`}>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">{work ? `Testo e forme · ${String.fromCharCode(65 + wIdx)} ${wSide === "back" ? "retro" : "fronte"}` : dock === "sheet" ? "Foglio" : "Misure e margini"}</span>
              <button data-testid={work ? "mobile-work-done" : "dock-close-btn"} onClick={() => { setWork(null); setDock(null); }}
                className="rounded-md bg-[#E6007E] px-3 py-1 text-[11px] font-medium text-white">{work ? "Fine" : "Chiudi"}</button>
            </div>
            {mobilePanel}
          </div>
        )}

        <main className="workbench order-1 flex min-h-0 w-full flex-1 flex-col overflow-hidden lg:order-2 lg:h-auto lg:min-w-0 lg:flex-1">
          <div className={`flex flex-wrap items-center justify-between gap-2 px-4 pt-3 ${work?.tab === "image" && !desktop ? "hidden" : ""}`}>
            <div className="flex items-center gap-2">
              <span className="hidden font-mono text-[11px] uppercase tracking-widest text-slate-500 lg:inline">Anteprima</span>
              {!desktop && items.length > 1 && (
                <div data-testid="pick-items" className="flex max-w-[55vw] gap-1 overflow-x-auto">
                  {items.map((it, i) => (
                    <button key={it.id} data-testid={`pick-item-${i}`} onClick={() => { setSelId(it.id); setWork((w) => (w ? { ...w, id: it.id, n: Date.now() } : w)); }}
                      className="h-8 w-8 shrink-0 rounded-md border font-mono text-xs font-bold transition-colors"
                      style={it.id === sel?.id ? { background: "#00A8E8", borderColor: "#00A8E8", color: "#0B0F17" } : { borderColor: "#334155", color: "#CBD5E1" }}>
                      {String.fromCharCode(65 + i)}
                    </button>
                  ))}
                </div>
              )}
              {info.pages.length > 1 && (
                <div className="flex items-center gap-1 rounded-md border border-slate-800 bg-[#111827] p-1">
                  <button data-testid="page-prev-btn" disabled={page === 0} onClick={() => setPageIdx(page - 1)} className="p-1 text-slate-400 hover:text-white disabled:opacity-30"><ChevronLeft size={14} /></button>
                  <span data-testid="page-indicator" className="px-1 font-mono text-[11px]">Foglio {page + 1}/{info.pages.length}</span>
                  <button data-testid="page-next-btn" disabled={page >= info.pages.length - 1} onClick={() => setPageIdx(page + 1)} className="p-1 text-slate-400 hover:text-white disabled:opacity-30"><ChevronRight size={14} /></button>
                </div>
              )}
            </div>
            <div data-testid="zoom-controls" className="flex items-center gap-0.5 rounded-md border border-slate-800 bg-[#111827] p-1">
              <button data-testid="zoom-out-btn" onClick={() => zoomBy(-0.25)} disabled={zoom <= 0.5} className="p-1 text-slate-400 hover:text-white disabled:opacity-30"><ZoomOut size={14} /></button>
              <button data-testid="zoom-reset-btn" onClick={() => setZoom(1)} title="Adatta" className="w-12 font-mono text-[11px] text-slate-300 hover:text-white">{Math.round(zoom * 100)}%</button>
              <button data-testid="zoom-in-btn" onClick={() => zoomBy(0.25)} disabled={zoom >= 4} className="p-1 text-slate-400 hover:text-white disabled:opacity-30"><ZoomIn size={14} /></button>
            </div>
            {p.duplex && desktop && (
              <div className="flex rounded-md border border-slate-800 bg-[#111827] p-1">
                {[["front", "Fronte", "#2563EB"], ["back", "Retro", "#9333EA"]].map(([v, l, c]) => (
                  <button key={v} data-testid={`view-${v}-btn`} onClick={() => setView(v)}
                    className={`rounded-[4px] px-3 py-1 text-xs font-medium transition-colors ${view === v ? "text-white" : "text-slate-400 hover:text-slate-100"}`}
                    style={view === v ? { background: c } : undefined}>{l}</button>
                ))}
              </div>
            )}
          </div>
          {!desktop && work?.tab === "image" && wItem?.[wSide] && (
            <div data-testid="mobile-image-work" className="min-h-0 flex-1 overflow-y-auto p-3">
              <ImageEditor key={work.n} image={wItem[wSide]} aspect={wItem.width / wItem.height} testid={`item-${wIdx}-${wSide}`} initialCrop={work.act === "crop"}
                onDone={(img) => { update(wItem.id, { [wSide]: img }); setWork(null); }} />
            </div>
          )}
          <div data-testid="preview-scroll" className={`relative min-h-0 flex-1 overflow-auto p-3 ${!desktop && work?.tab === "image" ? "hidden" : ""}`}
            style={{ touchAction: "pan-x pan-y" }}
            onTouchStart={(e) => { if (e.touches.length === 2) pinch.current = { d: dist(e.touches), z: zoom }; }}
            onTouchMove={(e) => { if (e.touches.length === 2 && pinch.current) setZoom(Math.min(4, Math.max(0.5, +(pinch.current.z * dist(e.touches) / pinch.current.d).toFixed(2)))); }}
            onTouchEnd={(e) => { if (e.touches.length < 2) pinch.current = null; }}
            onWheel={(e) => { if (e.ctrlKey) { e.preventDefault(); zoomBy(e.deltaY < 0 ? 0.25 : -0.25); } }}>
            <div ref={setHost} key={`${p.sheet}${p.orientation}${showBack}${page}`} className="sheet-enter relative mx-auto flex items-center justify-center"
              style={{ height: `${zoom * 100}%`, width: zoom > 1 ? `${zoom * 100}%` : "100%" }}>
              <SheetPreview info={info} page={info.pages[page] || []} p={clean} items={items} side={showBack ? "back" : "front"} tagUrls={tagUrls}
                selIdx={items.length > 1 ? selIdx : -1} onPick={(idx) => items[idx] && setSelId(items[idx].id)} />
              {!desktop && wTile && <TileOverlay host={host} svgId={svgId} tile={wTile} W={info.W} H={info.H}><div ref={setPortal} className="absolute inset-0" /></TileOverlay>}
            </div>
            {info.unfit > 0 && (
              <div data-testid="no-fit-warning" className="sticky bottom-2 left-1/2 mx-auto w-fit rounded-md border border-amber-500/40 bg-[#111827]/90 px-4 py-2 text-xs text-amber-300">
                {info.unfit} copie non entrano nell'area stampabile: riduci dimensioni o margini.
              </div>
            )}
          </div>
        </main>
        {desktop && <OptionsPanel {...measures} exportBar={<ExportBar p={p} set={set} onExport={onExport} onSave={onSaveWork} loading={loading} disabled={exportDisabled} />} />}
        {!desktop && <div className="order-4"><MobileDock dock={work ? null : dock} setDock={(d) => { setWork(null); setDock(d); }} work={work} onWork={onWork} hasImg={!!sel?.[showBack ? "back" : "front"]}
          tools={<Tools compact onTool={setEraser} />}
          exportBar={<ExportBar bare p={p} set={set} onExport={onExport} onSave={onSaveWork} loading={loading} disabled={exportDisabled} />} /></div>}
      </div>
    </div>
  );
}
