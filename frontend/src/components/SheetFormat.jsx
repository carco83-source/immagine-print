import { RectangleVertical, RectangleHorizontal } from "lucide-react";
import { SHEETS } from "../lib/layout";
import { NumField } from "./Field";

const seg = (on) => `rounded-[4px] px-2.5 py-1.5 text-[11px] font-medium transition-colors ${on ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:text-slate-100"}`;

// Sheet size + orientation picker shown under the first image upload.
export const SheetFormat = ({ p, set }) => (
  <div data-testid="sheet-format-box" className="mt-3">
    <span className="mb-1.5 block text-[10px] font-medium uppercase tracking-wider text-slate-500">Formato foglio</span>
    <div data-testid="sheet-format" className="grid grid-cols-5 rounded-md border border-slate-800 bg-[#0B0F17] p-0.5">
      {Object.entries(SHEETS).map(([k, s]) => (
        <button key={k} data-testid={`sheet-${k}`} onClick={() => set({ sheet: k })} title={s.desc} className={seg(p.sheet === k)}>{s.label}</button>
      ))}
    </div>
    {p.sheet === "custom" ? (
      <div data-testid="custom-sheet" className="mt-2 grid grid-cols-2 gap-2">
        <NumField label="Larghezza foglio" value={p.custom_w} onChange={(v) => set({ custom_w: Math.min(100, v) })} testid="custom-w" min={2} step={0.5} />
        <NumField label="Altezza foglio" value={p.custom_h} onChange={(v) => set({ custom_h: Math.min(100, v) })} testid="custom-h" min={2} step={0.5} />
      </div>
    ) : (
      <div className="mt-2 grid grid-cols-2 rounded-md border border-slate-800 bg-[#0B0F17] p-0.5">
        {[["portrait", "Verticale", RectangleVertical], ["landscape", "Orizzontale", RectangleHorizontal]].map(([v, l, Icon]) => (
          <button key={v} data-testid={`orientation-${v}`} onClick={() => set({ orientation: v })} className={`flex items-center justify-center gap-1.5 ${seg(p.orientation === v)}`}>
            <Icon size={13} /> {l}
          </button>
        ))}
      </div>
    )}
  </div>
);
