import { NumField } from "./Field";

const FIELDS = [["margin_top", "Sup."], ["margin_bottom", "Inf."], ["margin_left", "Sin."], ["margin_right", "Des."], ["gap", "Spaziatura"]];

// Bottom strip under the preview: sheet measures + margins and spacing.
export const MarginsBar = ({ p, set, info }) => (
  <div data-testid="margins-bar" className="flex items-end gap-3 overflow-x-auto border-t border-slate-800 bg-[#111827] px-4 py-2.5">
    <div className="shrink-0 pb-1">
      <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-500">Misure foglio</span>
      <span data-testid="sheet-measures" className="font-mono text-xs text-slate-200">{info.W} × {info.H} cm</span>
    </div>
    <span className="h-8 w-px shrink-0 bg-slate-800" />
    {FIELDS.map(([k, l]) => (
      <div key={k} className="w-[96px] shrink-0">
        <NumField label={k === "gap" ? l : `Margine ${l}`} value={p[k]} onChange={(v) => set({ [k]: v })} testid={`${k.replace("_", "-")}-input`} />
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
