import { Undo2, Redo2, Eraser, Pencil, PenTool, Highlighter, Brush, ChevronDown, Ruler, Scissors, Wrench } from "lucide-react";
import { Switch } from "./ui/switch";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { NumField, Segmented } from "./Field";

const btn = "flex shrink-0 items-center gap-1 rounded-md border border-slate-700 px-2.5 py-1.5 text-[11px] text-slate-200 transition-colors hover:border-[#00A8E8] disabled:opacity-30 disabled:hover:border-slate-700";
const sep = <span className="mx-0.5 h-6 w-px shrink-0 bg-slate-800" />;
const panel = "w-72 border-slate-700 bg-[#111827] p-4 text-slate-200";

const Menu = ({ testid, icon: Icon, label, color, children }) => (
  <Popover>
    <PopoverTrigger asChild>
      <button data-testid={testid} className={btn}>
        <Icon size={13} style={{ color }} /> {label} <ChevronDown size={12} className="text-slate-400" />
      </button>
    </PopoverTrigger>
    <PopoverContent data-testid={`${testid}-panel`} align="start" className={panel}>{children}</PopoverContent>
  </Popover>
);

export const TOOLS = [
  ["erase", "Gomma", Eraser],
  ["pencil", "Matita", Pencil],
  ["marker", "Pennarello", PenTool],
  ["highlight", "Evidenziatore", Highlighter],
  ["restore", "Ripristina", Brush],
];

const Margins = ({ p, set }) => (
  <Menu testid="margins-menu-btn" icon={Ruler} label="Margini" color="#00A8E8">
    <div className="grid grid-cols-2 gap-3">
      <NumField label="Margine sup." value={p.margin_top} onChange={(v) => set({ margin_top: v })} testid="margin-top-input" />
      <NumField label="Margine inf." value={p.margin_bottom} onChange={(v) => set({ margin_bottom: v })} testid="margin-bottom-input" />
      <NumField label="Margine sin." value={p.margin_left} onChange={(v) => set({ margin_left: v })} testid="margin-left-input" />
      <NumField label="Margine des." value={p.margin_right} onChange={(v) => set({ margin_right: v })} testid="margin-right-input" />
      <NumField label="Spaziatura" value={p.gap} onChange={(v) => set({ gap: v })} testid="gap-input" />
    </div>
    <div className="mt-3 flex gap-1.5">
      {[0, 0.5, 1].map((m) => (
        <button key={m} data-testid={`margins-all-${m}`} onClick={() => set({ margin_top: m, margin_bottom: m, margin_left: m, margin_right: m })}
          className="flex-1 rounded-md border border-slate-700 py-1.5 text-[11px] text-slate-300 hover:border-[#00A8E8]">Tutti {String(m).replace(".", ",")} cm</button>
      ))}
    </div>
  </Menu>
);

const CutBack = ({ p, set }) => (
  <Menu testid="cut-menu-btn" icon={Scissors} label="Taglio e retro" color="#FFD100">
    <label className="flex items-center justify-between text-xs text-slate-300">
      Fronte/Retro
      <Switch data-testid="duplex-switch" checked={p.duplex} onCheckedChange={(v) => set({ duplex: v })} />
    </label>
    {p.duplex && (
      <div className="mt-3">
        <span className="mb-1.5 block text-[10px] font-medium uppercase tracking-wider text-slate-500">Rotazione retro</span>
        <Segmented testid="flip" value={p.flip} onChange={(v) => set({ flip: v })}
          options={[{ value: "long", label: "Lato lungo" }, { value: "short", label: "Lato corto" }]} />
      </div>
    )}
    <label className="mt-4 flex items-center justify-between text-xs text-slate-300">
      <span>Segni di taglio <span className="text-slate-500">(solo fronte)</span></span>
      <Switch data-testid="cut-marks-switch" checked={p.cut_marks} onCheckedChange={(v) => set({ cut_marks: v })} />
    </label>
    <span className="mb-1.5 mt-4 block text-[10px] font-medium uppercase tracking-wider text-slate-500">Colore linee di taglio</span>
    <div className="flex items-center gap-1.5">
      {["#000000", "#E6007E", "#00A8E8", "#9CA3AF"].map((c) => (
        <button key={c} data-testid={`cut-color-${c.slice(1)}`} onClick={() => set({ cut_color: c })} title={c}
          className={`h-6 w-6 rounded-full border-2 transition-transform hover:scale-110 ${p.cut_color.toUpperCase() === c ? "border-[#FFD100]" : "border-slate-700"}`} style={{ background: c }} />
      ))}
      <input data-testid="cut-color-input" type="color" value={p.cut_color} onChange={(e) => set({ cut_color: e.target.value })}
        className="h-7 w-9 cursor-pointer rounded border border-slate-700 bg-transparent p-0.5" />
    </div>
  </Menu>
);

const Tools = ({ onTool }) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <button data-testid="tools-menu-btn" className="order-first flex shrink-0 items-center gap-1 rounded-md bg-[#E6007E] px-3 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-[#c4006b] lg:order-none">
        <Wrench size={13} /> Strumenti <ChevronDown size={12} />
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuContent data-testid="tools-menu" align="start" className="w-52 border-slate-700 bg-[#111827] text-slate-200">
      {TOOLS.map(([k, l, Icon]) => (
        <DropdownMenuItem key={k} data-testid={k === "erase" ? "eraser-btn" : `tool-${k}`} onSelect={() => onTool(k)}
          className="cursor-pointer gap-2 text-xs focus:bg-slate-800 focus:text-white">
          <Icon size={14} className="text-[#E6007E]" /> {l}
        </DropdownMenuItem>
      ))}
    </DropdownMenuContent>
  </DropdownMenu>
);

export const Toolbar = ({ p, set, undo, redo, canUndo, canRedo, onTool, formats }) => (
  <div data-testid="toolbar" className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto px-4 py-1">
    {formats}
    {sep}
    <Margins p={p} set={set} />
    <CutBack p={p} set={set} />
    {sep}
    <Tools onTool={onTool} />
    {sep}
    <button data-testid="undo-btn" onClick={undo} disabled={!canUndo} title="Annulla (Ctrl+Z)" className={btn}>
      <Undo2 size={13} /> <span className="hidden xl:inline">Annulla</span>
    </button>
    <button data-testid="redo-btn" onClick={redo} disabled={!canRedo} title="Ripeti (Ctrl+Y)" className={btn}>
      <Redo2 size={13} /> <span className="hidden xl:inline">Ripeti</span>
    </button>
  </div>
);
