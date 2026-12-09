import { useRef } from "react";
import { Wand2, Copy, Plus, Minus, FileText, Ruler, Pencil, Images, Crop, Type, Square, Circle, Heart } from "lucide-react";
import { Sq } from "./MobileWork";
import { NumField } from "./Field";
import { SheetFormat } from "./SheetFormat";

const FIELDS = [["margin_top", "Sup."], ["margin_bottom", "Inf."], ["margin_left", "Sin."], ["margin_right", "Des."]];
const label = "block text-[10px] font-medium uppercase tracking-wider text-slate-500";

// Size of the selected image (cm).
export const SelSize = ({ sel, idx, update, sizeAll }) => {
  const ratio = sel.front ? sel.front.h / sel.front.w : null;
  const set = (patch) => update(sel.id, patch);
  const last = useRef({});
  const scale = (d) => {
    const L = last.current;
    const r = L.id === sel.id && L.w === sel.width && L.h === sel.height ? L.r : sel.height / sel.width;
    const w = Math.max(1, +(sel.width + d).toFixed(2)), h = +(w * r).toFixed(2);
    last.current = { id: sel.id, w, h, r };
    set({ width: w, height: h });
  };
  return (
    <div data-testid="sel-size" className="rounded-md border border-[#00A8E8]/40 bg-[#00A8E8]/5 p-2">
      <span className={label}>Misure <span data-testid="sel-size-name" className="font-mono normal-case tracking-normal text-[#00A8E8]">Immagine {String.fromCharCode(65 + idx)}</span></span>
      <div className="mt-1 flex items-end gap-2">
        <div className="min-w-0 flex-1"><NumField unit="" label="Largh. cm" value={sel.width} onChange={(v) => set({ width: v })} testid="sel-width-input" min={0.1} /></div>
        <div className="min-w-0 flex-1"><NumField unit="" label="Alt. cm" value={sel.height} onChange={(v) => set({ height: v })} testid="sel-height-input" min={0.1} /></div>
        <button data-testid="sel-ratio-btn" disabled={!ratio} onClick={() => set({ height: +(sel.width * ratio).toFixed(2) })} title="Altezza in proporzione all'immagine"
          className="mb-0.5 rounded-md border border-slate-700 p-2 text-slate-400 transition-colors hover:border-slate-400 hover:text-white disabled:opacity-30"><Wand2 size={14} /></button>
      </div>
      <div className="mt-1.5 flex items-center gap-1.5">
        <span className="flex-1 text-[10px] text-slate-400">Proporzionale ±1 cm</span>
        {[[-1, "sel-scale-down", Minus], [1, "sel-scale-up", Plus]].map(([d, id, Icon]) => (
          <button key={id} data-testid={id} disabled={d < 0 && sel.width <= 1.05} onClick={() => scale(d)} title={d > 0 ? "Ingrandisci in proporzione di 1 cm" : "Riduci in proporzione di 1 cm"}
            className="flex items-center gap-0.5 rounded-md border border-slate-700 px-2.5 py-1 text-[11px] text-slate-200 transition-colors hover:border-[#00A8E8] disabled:opacity-30"><Icon size={12} />1</button>
        ))}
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

const TABS = [["images", "Immagini", Images], ["sheet", "Foglio", FileText], ["size", "Misure", Ruler]];
const WORK = [["edit", "Modifica", Pencil, "image", null, "#E6007E"], ["crop", "Ritaglia", Crop, "image", "crop", "#E6007E"],
  ["text", "Testo", Type, "text", "none", "#00A8E8"], ["rect", "Riquadro", Square, "text", "rect", "#00A8E8"],
  ["ellipse", "Cerchio", Circle, "text", "ellipse", "#00A8E8"], ["heart", "Cuore", Heart, "text", "heart", "#00A8E8"]];

// Mobile options panel content for the dock tabs (sheet / sizes + margins).
export const DockBody = ({ tab, p, set, info, sel, idx, update, sizeAll }) =>
  tab === "sheet" ? <SheetFormat p={p} set={set} info={info} /> : (
    <div className="space-y-3">
      {sel ? <SelSize sel={sel} idx={idx} update={update} sizeAll={sizeAll} /> : <p className="text-xs text-slate-500">Carica un'immagine.</p>}
      <Margins p={p} set={set} />
    </div>
  );

// Smartphone: square icon dock at the bottom (options, editing tools, save/generate).
export const MobileDock = ({ dock, setDock, work, onWork, hasImg, tools, exportBar }) => (
  <div data-testid="mobile-dock" className="flex shrink-0 items-center gap-1.5 border-t border-slate-800 bg-[#111827] px-2 py-1.5">
    <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto">
      {TABS.map(([k, l, Icon]) => (
        <Sq key={k} testid={`dock-${k}-btn`} icon={Icon} label={l} on={dock === k} onClick={() => setDock(dock === k ? null : k)} />
      ))}
      {WORK.map(([k, l, Icon, tab, act, c]) => (
        <Sq key={k} testid={`dock-${k}-btn`} icon={Icon} label={l} color={c} on={work?.tab === tab && work?.act === act}
          disabled={tab === "image" && !hasImg} onClick={() => onWork(tab, act)} />
      ))}
      {tools}
    </div>
    {exportBar}
  </div>
);
