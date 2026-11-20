import { useEffect, useRef, useState } from "react";
import { Undo2, Check, Download } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Slider } from "./ui/slider";
import { loadImage } from "../lib/image";
import { TOOLS } from "./Toolbar";

const CHECKER = "repeating-conic-gradient(#cbd5e1 0% 25%, #f8fafc 0% 50%) 50% / 16px 16px";
const DRAW = { pencil: { size: 4, alpha: 1 }, marker: { size: 18, alpha: 1 }, highlight: { size: 36, alpha: 0.35 } };
const SIZES = { erase: 40, restore: 40, ...Object.fromEntries(Object.entries(DRAW).map(([k, v]) => [k, v.size])) };
const COLORS = ["#000000", "#FFFFFF", "#E6007E", "#00A8E8", "#FFD100", "#16A34A"];

// Eraser, restore and drawing tools (pencil, marker, highlighter) painted onto a canvas copy of the image.
export const EraserDialog = ({ open, onOpenChange, targets, onApply, initialMode = "erase" }) => {
  const [key, setKey] = useState(null);
  const [mode, setModeRaw] = useState("erase");
  const [size, setSize] = useState(40);
  const [color, setColor] = useState("#E6007E");
  const [clear, setClear] = useState("white");
  const [cursor, setCursor] = useState(null);
  const [steps, setSteps] = useState(0);
  const cv = useRef(null);
  const ov = useRef(null);
  const hist = useRef([]);
  const last = useRef(null);
  const target = targets.find((t) => t.key === key) || targets[0];
  const image = target?.image;
  const draw = DRAW[mode];
  const setMode = (m) => { setModeRaw(m); setSize(SIZES[m]); };

  useEffect(() => { if (open) { setKey((k) => (targets.some((t) => t.key === k) ? k : targets[0]?.key)); setMode(initialMode); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open || !image) return;
    const id = requestAnimationFrame(() => {
      const c = cv.current;
      if (!c) return;
      [c, ov.current].forEach((x) => { x.width = image.w; x.height = image.h; });
      c.getContext("2d").drawImage(image.el, 0, 0);
      hist.current = [];
      setSteps(0);
    });
    return () => cancelAnimationFrame(id);
  }, [open, image]);

  const scale = () => image.w / cv.current.getBoundingClientRect().width;
  const pt = (e) => {
    const r = cv.current.getBoundingClientRect();
    return [(e.clientX - r.left) * scale(), (e.clientY - r.top) * scale()];
  };
  const dab = (ctx, x, y, rad) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    if (draw) {
      ctx.fillStyle = color;
      ctx.fill();
    } else if (mode === "erase") {
      if (clear === "transparent") ctx.globalCompositeOperation = "destination-out";
      else ctx.fillStyle = "#FFFFFF";
      ctx.fill();
    } else {
      ctx.clip();
      const o = image.orig;
      ctx.drawImage(o && o.w === image.w && o.h === image.h ? o.el : image.el, 0, 0);
    }
    ctx.restore();
  };
  const stroke = (e) => {
    const ctx = (draw ? ov : cv).current.getContext("2d");
    const [x, y] = pt(e);
    const rad = (size / 2) * scale();
    const [lx, ly] = last.current || [x, y];
    const n = Math.max(1, Math.ceil(Math.hypot(x - lx, y - ly) / Math.max(0.5, rad / 3)));
    for (let i = 1; i <= n; i++) dab(ctx, lx + ((x - lx) * i) / n, ly + ((y - ly) * i) / n, rad);
    last.current = [x, y];
  };
  const down = (e) => {
    e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) { /* synthetic events */ }
    const c = cv.current;
    hist.current.push(c.getContext("2d").getImageData(0, 0, c.width, c.height));
    if (hist.current.length > Math.max(3, Math.min(15, Math.floor(2e8 / (c.width * c.height * 4))))) hist.current.shift();
    setSteps(hist.current.length);
    last.current = null;
    stroke(e);
  };
  const move = (e) => {
    const r = cv.current.getBoundingClientRect();
    setCursor([e.clientX - r.left, e.clientY - r.top]);
    if (e.buttons & 1 || e.pointerType === "touch") { if (last.current) stroke(e); }
  };
  const up = () => {
    if (last.current && draw) {
      const ctx = cv.current.getContext("2d");
      ctx.save();
      ctx.globalAlpha = draw.alpha;
      if (mode === "highlight") ctx.globalCompositeOperation = "multiply";
      ctx.drawImage(ov.current, 0, 0);
      ctx.restore();
      ov.current.getContext("2d").clearRect(0, 0, ov.current.width, ov.current.height);
    }
    last.current = null;
  };
  const undoStroke = () => {
    const d = hist.current.pop();
    if (d) cv.current.getContext("2d").putImageData(d, 0, 0);
    setSteps(hist.current.length);
  };
  useEffect(() => {
    if (!open) return;
    const key = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); e.stopImmediatePropagation(); undoStroke(); }
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [open]);
  const apply = async () => {
    const blob = await new Promise((res) => cv.current.toBlob(res, "image/png"));
    const out = await loadImage(new File([blob], `modifica_${image.file.name.replace(/\.\w+$/, "")}.png`, { type: "image/png" }));
    onApply(target, { ...out, orig: image.orig || image });
    onOpenChange(false);
  };

  const download = () => {
    const a = document.createElement("a");
    a.href = cv.current.toDataURL("image/png");
    a.download = `${image.file.name.replace(/\.\w+$/, "")}_senza_sfondo.png`;
    a.click();
  };

  const tool = (on) => `flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs transition-colors ${on ? "bg-[#E6007E] text-white" : "border border-slate-700 text-slate-300 hover:border-[#E6007E]"}`;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="eraser-dialog" onOpenAutoFocus={(e) => e.preventDefault()} className="max-w-4xl border-slate-800 bg-[#111827] text-slate-100">
        <DialogHeader>
          <DialogTitle className="font-display">Strumenti immagine</DialogTitle>
          <DialogDescription className="text-xs text-slate-400">Gomma per cancellare, Matita, Pennarello ed Evidenziatore per disegnare, Ripristina per riportare l'originale.</DialogDescription>
        </DialogHeader>
        {!image ? (
          <p data-testid="eraser-empty" className="py-10 text-center text-sm text-slate-400">Carica prima un'immagine.</p>
        ) : (
          <>
            {targets.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {targets.map((t) => (
                  <button key={t.key} data-testid={`eraser-target-${t.key}`} onClick={() => setKey(t.key)}
                    className={`shrink-0 rounded-md border-2 p-0.5 text-[10px] ${t.key === target.key ? "border-[#E6007E]" : "border-slate-700 opacity-70 hover:opacity-100"}`}>
                    <img src={t.image.url} alt="" className="h-12 w-auto rounded-sm" />
                    <span className="block text-center text-slate-300">{t.label}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              {TOOLS.map(([k, l, Icon]) => (
                <button key={k} data-testid={`eraser-mode-${k}`} onClick={() => setMode(k)} className={tool(mode === k)}><Icon size={13} /> {l}</button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {mode === "erase" && (
                <div data-testid="eraser-clear" className="flex rounded-md border border-slate-700 p-0.5">
                  {[["white", "Cancella in bianco"], ["transparent", "Trasparente (PNG)"]].map(([k, l]) => (
                    <button key={k} data-testid={`eraser-clear-${k}`} onClick={() => setClear(k)}
                      className={`rounded-[4px] px-2.5 py-1 text-[11px] transition-colors ${clear === k ? "bg-slate-100 text-slate-900" : "text-slate-300 hover:text-white"}`}>{l}</button>
                  ))}
                </div>
              )}
              {draw && (
                <div data-testid="eraser-colors" className="flex items-center gap-1.5">
                  {COLORS.map((c) => (
                    <button key={c} data-testid={`eraser-color-${c.slice(1)}`} onClick={() => setColor(c)}
                      className={`h-6 w-6 rounded-full border-2 ${color.toUpperCase() === c ? "border-[#00A8E8]" : "border-slate-600"}`} style={{ background: c }} />
                  ))}
                  <input data-testid="eraser-color" type="color" value={color} onChange={(e) => setColor(e.target.value)}
                    className="h-7 w-9 cursor-pointer rounded border border-slate-700 bg-transparent p-0.5" />
                </div>
              )}
              <div className="flex min-w-[180px] flex-1 items-center gap-2 px-2">
                <span className="text-[10px] text-slate-400">Dimensione</span>
                <Slider className="edit-slider" data-testid="eraser-size" min={1} max={150} step={1} value={[size]} onValueChange={([v]) => setSize(v)} />
                <span className="w-8 font-mono text-[10px] text-slate-400">{size}</span>
              </div>
              <button data-testid="eraser-undo" onClick={undoStroke} disabled={!steps} className="flex items-center gap-1 rounded-md border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:border-[#00A8E8] disabled:opacity-30"><Undo2 size={13} /> Annulla tratto</button>
            </div>
            <div className="flex max-h-[58vh] justify-center overflow-auto rounded-md bg-[#0B0F17] p-2">
              <div className="relative inline-block touch-none" style={{ background: CHECKER }}>
                <canvas data-testid="eraser-canvas" ref={cv} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={() => setCursor(null)}
                  className="block max-h-[54vh] max-w-full cursor-none" style={{ width: "auto", height: "auto" }} />
                <canvas ref={ov} className="pointer-events-none absolute inset-0 h-full w-full" style={{ opacity: draw?.alpha ?? 1 }} />
                {cursor && (
                  <span className="pointer-events-none absolute rounded-full border-2 border-white mix-blend-difference"
                    style={{ width: Math.max(4, size), height: Math.max(4, size), left: cursor[0] - Math.max(4, size) / 2, top: cursor[1] - Math.max(4, size) / 2 }} />
                )}
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <button data-testid="eraser-download" onClick={download} title="Scarica l'immagine come PNG: le parti trasparenti restano senza sfondo"
                className="mr-auto flex items-center gap-1.5 rounded-md border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:border-[#00A8E8] hover:text-white"><Download size={13} /> Scarica PNG</button>
              <button data-testid="eraser-cancel" onClick={() => onOpenChange(false)} className="rounded-md border border-slate-700 px-4 py-2 text-xs text-slate-300 hover:border-slate-500">Annulla</button>
              <button data-testid="eraser-apply" onClick={apply} className="flex items-center gap-1.5 rounded-md bg-[#E6007E] px-4 py-2 text-xs font-medium text-white hover:bg-[#c4006b]"><Check size={14} /> Applica</button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
