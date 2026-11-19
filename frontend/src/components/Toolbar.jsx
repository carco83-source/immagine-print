import { Undo2, Redo2, Eraser, RectangleVertical, RectangleHorizontal } from "lucide-react";
import { Switch } from "./ui/switch";
import { SHEETS } from "../lib/layout";

const btn = "flex items-center gap-1 rounded-md border border-slate-700 px-2.5 py-1.5 text-[11px] text-slate-200 transition-colors hover:border-[#00A8E8] disabled:opacity-30 disabled:hover:border-slate-700";
const sep = <span className="mx-1 h-6 w-px shrink-0 bg-slate-800" />;
const MiniNum = ({ testid, value, onChange }) => (
  <input data-testid={testid} type="number" min={2} max={100} step={0.5} value={Number.isFinite(value) ? value : ""}
    onChange={(e) => onChange(e.target.value === "" ? NaN : Math.min(100, parseFloat(e.target.value)))}
    className="w-14 rounded-md border border-slate-700 bg-[#0B0F17] px-1.5 py-1 font-mono text-[11px] text-slate-100 outline-none focus:border-[#00A8E8]" />
);

export const Toolbar = ({ p, set, undo, redo, canUndo, canRedo, onEraser, formats }) => (
  <div data-testid="toolbar" className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto px-4 py-1">
    <div data-testid="sheet-format" className="flex shrink-0 rounded-md border border-slate-800 bg-[#0B0F17] p-0.5">
      {Object.entries(SHEETS).map(([k, s]) => (
        <button key={k} data-testid={`sheet-${k}`} onClick={() => set({ sheet: k })} title={s.desc}
          className={`rounded-[4px] px-2.5 py-1 text-[11px] font-medium transition-colors ${p.sheet === k ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:text-slate-100"}`}>
          {s.label}
        </button>
      ))}
    </div>
    {p.sheet === "custom" ? (
      <div data-testid="custom-sheet" className="flex shrink-0 items-center gap-1 text-[11px] text-slate-400">
        <MiniNum testid="custom-w" value={p.custom_w} onChange={(v) => set({ custom_w: v })} /> ×
        <MiniNum testid="custom-h" value={p.custom_h} onChange={(v) => set({ custom_h: v })} /> cm
      </div>
    ) : (
      <div className="flex shrink-0 rounded-md border border-slate-800 bg-[#0B0F17] p-0.5">
        {[["portrait", "Verticale", RectangleVertical], ["landscape", "Orizzontale", RectangleHorizontal]].map(([v, l, Icon]) => (
          <button key={v} data-testid={`orientation-${v}`} onClick={() => set({ orientation: v })} title={l}
            className={`flex items-center gap-1 rounded-[4px] px-2 py-1 text-[11px] transition-colors ${p.orientation === v ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:text-slate-100"}`}>
            <Icon size={13} /> <span className="hidden xl:inline">{l}</span>
          </button>
        ))}
      </div>
    )}
    {sep}
    {formats}
    {sep}
    <label className="flex shrink-0 cursor-pointer items-center gap-2 text-[11px] text-slate-300">
      Fronte/Retro
      <Switch data-testid="duplex-switch" checked={p.duplex} onCheckedChange={(v) => set({ duplex: v })} />
    </label>
    {sep}
    <button data-testid="eraser-btn" onClick={onEraser} title="Gomma: cancella parti dell'immagine"
      className="order-first flex shrink-0 items-center gap-1 rounded-md bg-[#E6007E] px-3 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-[#c4006b] lg:order-none">
      <Eraser size={13} /> Gomma
    </button>
    {sep}
    <button data-testid="undo-btn" onClick={undo} disabled={!canUndo} title="Annulla (Ctrl+Z)" className={`${btn} shrink-0`}>
      <Undo2 size={13} /> <span className="hidden xl:inline">Annulla</span>
    </button>
    <button data-testid="redo-btn" onClick={redo} disabled={!canRedo} title="Ripeti (Ctrl+Y)" className={`${btn} shrink-0`}>
      <Redo2 size={13} /> <span className="hidden xl:inline">Ripeti</span>
    </button>
  </div>
);
