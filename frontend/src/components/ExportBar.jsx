import { Download, Loader2, Save, ChevronUp } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Segmented } from "./Field";

const FileOptions = ({ p, set }) => (
  <div className="space-y-2">
    <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-500">Tipo di file e risoluzione</span>
    <Segmented testid="format" value={p.format} onChange={(v) => set({ format: v })}
      options={[{ value: "pdf", label: "PDF" }, { value: "png", label: "PNG" }, { value: "jpg", label: "JPG" }]} />
    <select data-testid="dpi-select" value={p.dpi} onChange={(e) => set({ dpi: parseInt(e.target.value, 10) })}
      className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-2 py-2 font-mono text-xs text-slate-300 outline-none">
      {[150, 300, 600].map((d) => <option key={d} value={d}>{d} dpi</option>)}
    </select>
  </div>
);

// Save icon + "Genera" split button whose arrow opens file type / dpi options.
export const ExportBar = ({ p, set, onExport, onSave, loading, disabled, bare }) => (
  <div className={`flex items-stretch gap-1.5 ${bare ? "w-[170px] shrink-0" : "border-t border-slate-800 bg-[#111827] px-4 py-3"}`}>
    <button data-testid="save-work-btn" onClick={onSave} disabled={disabled} title="Salva lavoro"
      className="flex shrink-0 items-center justify-center rounded-md border border-slate-700 px-3 text-slate-200 transition-colors hover:border-[#FFD100] hover:text-[#FFD100] disabled:cursor-not-allowed disabled:opacity-40">
      <Save size={17} />
    </button>
    <div className="flex min-w-0 flex-1 overflow-hidden rounded-md">
      <button data-testid="export-btn" onClick={onExport} disabled={disabled || loading}
        className="flex min-w-0 flex-1 items-center justify-center gap-1.5 bg-[#2563EB] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400">
        {loading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
        <span className="truncate">{loading ? "Generazione…" : "Genera"}</span>
        <span data-testid="export-summary" className={`font-mono text-[10px] font-normal opacity-75 ${bare ? "hidden" : ""}`}>{p.format.toUpperCase()}·{p.dpi}</span>
      </button>
      <Popover>
        <PopoverTrigger asChild>
          <button data-testid="export-options-btn" title="Opzioni file" className="border-l border-white/20 bg-[#2563EB] px-2.5 text-white transition-colors hover:bg-[#1D4ED8]">
            <ChevronUp size={15} />
          </button>
        </PopoverTrigger>
        <PopoverContent side="top" align="end" collisionPadding={8} className="w-64 border-slate-700 bg-[#111827] p-3 text-slate-100">
          <FileOptions p={p} set={set} />
        </PopoverContent>
      </Popover>
    </div>
  </div>
);
