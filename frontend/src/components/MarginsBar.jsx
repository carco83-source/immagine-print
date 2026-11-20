import { Wand2, Copy } from "lucide-react";
import { NumField } from "./Field";

const FIELDS = [["margin_top", "Sup."], ["margin_bottom", "Inf."], ["margin_left", "Sin."], ["margin_right", "Des."], ["gap", "Spaziatura"]];
const label = "block text-[10px] font-medium uppercase tracking-wider text-slate-500";

// Size of the selected image (cm): shown next to the margins.
const SelSize = ({ sel, idx, update, sizeAll }) => {
  const ratio = sel.front ? sel.front.h / sel.front.w : null;
  const set = (patch) => update(sel.id, patch);
  return (
    <div data-testid="sel-size" className="flex w-full shrink-0 items-end gap-2 rounded-md border border-[#00A8E8]/40 bg-[#00A8E8]/5 px-2 py-1.5 lg:w-auto">
      <div className="shrink-0 pb-1">
        <span className={label}>Misure</span>
        <span data-testid="sel-size-name" className="font-mono text-xs text-[#00A8E8]">Immagine {String.fromCharCode(65 + idx)}</span>
      </div>
      <div className="w-[84px] shrink-0"><NumField label="Largh." value={sel.width} onChange={(v) => set({ width: v })} testid="sel-width-input" /></div>
      <div className="w-[84px] shrink-0"><NumField label="Alt." value={sel.height} onChange={(v) => set({ height: v })} testid="sel-height-input" /></div>
      <button data-testid="sel-ratio-btn" disabled={!ratio} onClick={() => set({ height: +(sel.width * ratio).toFixed(2) })} title="Altezza in proporzione all'immagine"
        className="mb-0.5 rounded-md border border-slate-700 p-2 text-slate-400 transition-colors hover:border-slate-400 hover:text-white disabled:opacity-30"><Wand2 size={14} /></button>
      {sizeAll && (
        <button data-testid="sel-size-all-btn" onClick={() => sizeAll({ width: sel.width, height: sel.height })} title="Stessa misura per tutte le immagini"
          className="mb-0.5 flex items-center gap-1 rounded-md border border-[#00A8E8]/40 px-2 py-2 text-[10px] text-[#00A8E8] hover:bg-[#00A8E8]/10"><Copy size={12} /> Tutte</button>
      )}
    </div>
  );
};

// Bottom strip under the preview: selected image size + sheet measures, margins and spacing.
export const MarginsBar = ({ p, set, info, sel, idx, update, sizeAll }) => (
  <div data-testid="margins-bar" className="flex flex-wrap items-end gap-2 border-b border-slate-800 bg-[#111827] px-4 py-3 lg:flex-nowrap lg:gap-3 lg:overflow-x-auto lg:border-b-0 lg:border-t lg:py-2.5">
    {sel && <SelSize sel={sel} idx={idx} update={update} sizeAll={sizeAll} />}
    <div className="w-full shrink-0 pb-1 lg:w-auto">
      <span className={label}>Foglio</span>
      <span data-testid="sheet-measures" className="font-mono text-xs text-slate-200">{info.W} × {info.H} cm</span>
    </div>
    <span className="hidden h-8 w-px shrink-0 bg-slate-800 lg:block" />
    {FIELDS.map(([k, l]) => (
      <div key={k} className="w-[calc(33.33%-6px)] shrink-0 lg:w-[86px]">
        <NumField label={k === "gap" ? l : `Marg. ${l}`} value={p[k]} onChange={(v) => set({ [k]: v })} testid={`${k.replace("_", "-")}-input`} />
      </div>
    ))}
    <div className="flex shrink-0 gap-1 pb-0.5">
      {[0, 0.5, 1].map((m) => (
        <button key={m} data-testid={`margins-all-${m}`} onClick={() => set({ margin_top: m, margin_bottom: m, margin_left: m, margin_right: m })}
          className={`rounded-md border px-2 py-2 text-[11px] transition-colors hover:border-[#00A8E8] ${[p.margin_top, p.margin_bottom, p.margin_left, p.margin_right].every((v) => v === m) ? "border-[#00A8E8] bg-[#00A8E8]/15 text-white" : "border-slate-700 text-slate-300"}`}>{String(m).replace(".", ",")} cm</button>
      ))}
    </div>
  </div>
);
