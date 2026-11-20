import { RectangleVertical, RectangleHorizontal } from "lucide-react";
import { SHEETS } from "../lib/layout";
import { NumField } from "./Field";

const seg = (on) => `rounded-[4px] px-2 py-1.5 text-[11px] font-medium transition-colors ${on ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:text-slate-100"}`;

// Compact sheet size + orientation picker for the bottom measures bar.
export const SheetFormat = ({ p, set, info }) => (
  <div data-testid="sheet-format-box" className="flex w-full shrink-0 flex-wrap items-end gap-2 lg:w-auto">
    <div className="shrink-0">
      <span className="mb-1 flex items-baseline gap-2 text-[10px] font-medium uppercase tracking-wider text-slate-500">
        Formato foglio <span data-testid="sheet-measures" className="font-mono normal-case tracking-normal text-slate-300">{info.W} × {info.H} cm</span>
      </span>
      <div className="flex gap-1">
        <div data-testid="sheet-format" className="flex rounded-md border border-slate-800 bg-[#0B0F17] p-0.5">
          {Object.entries(SHEETS).map(([k, s]) => (
            <button key={k} data-testid={`sheet-${k}`} onClick={() => set({ sheet: k })} title={s.desc} className={`whitespace-nowrap ${seg(p.sheet === k)}`}>{s.label}</button>
          ))}
        </div>
        {p.sheet !== "custom" && (
          <div className="flex rounded-md border border-slate-800 bg-[#0B0F17] p-0.5">
            {[["portrait", "Verticale", RectangleVertical], ["landscape", "Orizzontale", RectangleHorizontal]].map(([v, l, Icon]) => (
              <button key={v} data-testid={`orientation-${v}`} onClick={() => set({ orientation: v })} title={l} className={seg(p.orientation === v)}>
                <Icon size={14} />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
    {p.sheet === "custom" && (
      <div data-testid="custom-sheet" className="flex gap-1.5">
        <div className="w-[72px]"><NumField unit="" label="Largh. f." value={p.custom_w} onChange={(v) => set({ custom_w: Math.min(100, v) })} testid="custom-w" min={2} step={0.5} /></div>
        <div className="w-[72px]"><NumField unit="" label="Alt. f." value={p.custom_h} onChange={(v) => set({ custom_h: Math.min(100, v) })} testid="custom-h" min={2} step={0.5} /></div>
      </div>
    )}
  </div>
);
