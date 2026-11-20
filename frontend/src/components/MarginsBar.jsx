import { useState } from "react";
import { Wand2, Copy, FileText, Ruler, Pencil, X } from "lucide-react";
import { NumField } from "./Field";
import { SheetFormat } from "./SheetFormat";

const FIELDS = [["margin_top", "Sup."], ["margin_bottom", "Inf."], ["margin_left", "Sin."], ["margin_right", "Des."]];
const label = "block text-[10px] font-medium uppercase tracking-wider text-slate-500";

// Size of the selected image (cm).
export const SelSize = ({ sel, idx, update, sizeAll }) => {
  const ratio = sel.front ? sel.front.h / sel.front.w : null;
  const set = (patch) => update(sel.id, patch);
  return (
    <div data-testid="sel-size" className="rounded-md border border-[#00A8E8]/40 bg-[#00A8E8]/5 p-2">
      <span className={label}>Misure <span data-testid="sel-size-name" className="font-mono normal-case tracking-normal text-[#00A8E8]">Immagine {String.fromCharCode(65 + idx)}</span></span>
      <div className="mt-1 flex items-end gap-2">
        <div className="min-w-0 flex-1"><NumField unit="" label="Largh. cm" value={sel.width} onChange={(v) => set({ width: v })} testid="sel-width-input" min={0.1} /></div>
        <div className="min-w-0 flex-1"><NumField unit="" label="Alt. cm" value={sel.height} onChange={(v) => set({ height: v })} testid="sel-height-input" min={0.1} /></div>
        <button data-testid="sel-ratio-btn" disabled={!ratio} onClick={() => set({ height: +(sel.width * ratio).toFixed(2) })} title="Altezza in proporzione all'immagine"
          className="mb-0.5 rounded-md border border-slate-700 p-2 text-slate-400 transition-colors hover:border-slate-400 hover:text-white disabled:opacity-30"><Wand2 size={14} /></button>
      </div>
      {sizeAll && (
        <button data-testid="sel-size-all-btn" onClick={() => sizeAll({ width: sel.width, height: sel.height })}
          className="mt-2 flex w-full items-center justify-center gap-1 rounded-md border border-[#00A8E8]/40 py-1.5 text-[11px] text-[#00A8E8] hover:bg-[#00A8E8]/10"><Copy size={12} /> Stessa misura per tutte</button>
      )}
    </div>
  );
};

export const Margins = ({ p, set }) => (
  <div data-testid="margins-box">
    <span className={`${label} mb-1`}>Margini (cm)</span>
    <div className="grid grid-cols-4 gap-1.5">
      {FIELDS.map(([k, l]) => (
        <NumField key={k} unit="" label={l} value={p[k]} onChange={(v) => set({ [k]: v })} testid={`${k.replace("_", "-")}-input`} />
      ))}
    </div>
    <div className="mt-2 grid grid-cols-4 items-end gap-1.5">
      <NumField unit="" label="Spaz." value={p.gap} onChange={(v) => set({ gap: v })} testid="gap-input" />
      {[0, 0.5, 1].map((m) => (
        <button key={m} data-testid={`margins-all-${m}`} onClick={() => set({ margin_top: m, margin_bottom: m, margin_left: m, margin_right: m })}
          className={`rounded-md border py-2 text-[11px] transition-colors hover:border-[#00A8E8] ${[p.margin_top, p.margin_bottom, p.margin_left, p.margin_right].every((v) => v === m) ? "border-[#00A8E8] bg-[#00A8E8]/15 text-white" : "border-slate-700 text-slate-300"}`}>Tutti {String(m).replace(".", ",")}</button>
      ))}
    </div>
  </div>
);

// PC: vertical column on the right of the preview.
export const OptionsPanel = ({ p, set, info, sel, idx, update, sizeAll, exportBar }) => (
  <div data-testid="margins-bar" className="order-3 flex w-[290px] shrink-0 flex-col border-l border-slate-800 bg-[#111827]">
    <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
      <SheetFormat p={p} set={set} info={info} />
      {sel && <SelSize sel={sel} idx={idx} update={update} sizeAll={sizeAll} />}
      <Margins p={p} set={set} />
    </div>
    {exportBar}
  </div>
);

const TABS = [["sheet", "Foglio", FileText], ["size", "Misure", Ruler]];

// Smartphone: icon dock at the bottom; each icon opens its options over the preview.
export const MobileDock = ({ p, set, info, sel, idx, update, sizeAll, exportBar }) => {
  const [open, setOpen] = useState(null);
  const body = {
    sheet: <SheetFormat p={p} set={set} info={info} />,
    size: (
      <div className="space-y-3">
        {sel ? <SelSize sel={sel} idx={idx} update={update} sizeAll={sizeAll} /> : <p className="text-xs text-slate-500">Carica un'immagine.</p>}
        <Margins p={p} set={set} />
      </div>
    ),
  }[open];
  return (
    <div className="fixed inset-x-0 bottom-0 z-40">
      {open && <div className="fixed inset-0" onClick={() => setOpen(null)} />}
      {open && (
        <div data-testid={`dock-panel-${open}`} className="relative max-h-[60vh] overflow-y-auto rounded-t-xl border-t border-slate-700 bg-[#111827] px-4 pb-4 pt-3 shadow-[0_-12px_32px_rgba(0,0,0,0.6)]">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-widest text-slate-400">{TABS.find((t) => t[0] === open)[1]}</span>
            <button data-testid="dock-close-btn" onClick={() => setOpen(null)} className="rounded-md p-1.5 text-slate-400 hover:text-white"><X size={16} /></button>
          </div>
          {body}
        </div>
      )}
      <div data-testid="mobile-dock" className="relative flex items-stretch gap-1 border-t border-slate-800 bg-[#111827] px-2 py-2">
        {TABS.map(([k, l, Icon]) => (
          <button key={k} data-testid={`dock-${k}-btn`} onClick={() => setOpen(open === k ? null : k)}
            className={`flex w-12 flex-col items-center justify-center gap-0.5 rounded-md py-1 text-[10px] transition-colors ${open === k ? "bg-[#00A8E8]/15 text-[#00A8E8]" : "text-slate-400"}`}>
            <Icon size={18} />{l}
          </button>
        ))}
        <button data-testid="dock-edit-btn" onClick={() => { setOpen(null); sel && window.dispatchEvent(new CustomEvent("open-editor", { detail: `${sel.id}-front` })); }}
          disabled={!sel} className="flex w-14 flex-col items-center justify-center gap-0.5 rounded-md bg-[#E6007E]/15 py-1 text-[10px] text-[#E6007E] disabled:opacity-40">
          <Pencil size={18} />Modifica
        </button>
        {exportBar}
      </div>
    </div>
  );
};
