import { Undo2, Redo2, Eraser, Pencil, PenTool, Highlighter, Brush, ChevronDown, Ruler, Scissors, Wrench } from "lucide-react";
import { Switch } from "./ui/switch";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { Segmented } from "./Field";
import { sq } from "./MobileWork";

const btn = "flex shrink-0 items-center gap-1 rounded-md border border-slate-700 px-2.5 py-1.5 text-[11px] text-slate-200 transition-colors hover:border-[#00A8E8] disabled:opacity-30 disabled:hover:border-slate-700";
const panel = "w-72 border-slate-700 bg-[#111827] p-4 text-slate-200";

const Menu = ({ testid, icon: Icon, label, short, color, children, compact }) => (
  <Popover>
    <PopoverTrigger asChild>
      {compact ? (
        <button data-testid={testid} className={sq}><Icon size={17} style={{ color }} />{short}</button>
      ) : (
        <button data-testid={testid} className={btn}>
          <Icon size={13} style={{ color }} /> {label} <ChevronDown size={12} className="text-slate-400" />
        </button>
      )}
    </PopoverTrigger>
    <PopoverContent data-testid={`${testid}-panel`} align="start" collisionPadding={8} className={panel}>{children}</PopoverContent>
  </Popover>
);

export const TOOLS = [
  ["erase", "Gomma", Eraser],
  ["pencil", "Matita", Pencil],
  ["marker", "Pennarello", PenTool],
  ["highlight", "Evidenziatore", Highlighter],
  ["restore", "Ripristina", Brush],
];

export const CutBack = ({ p, set, compact }) => (
  <Menu testid="cut-menu-btn" icon={Scissors} label="Taglio e retro" short="Taglio" color="#FFD100" compact={compact}>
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

export const Tools = ({ onTool, compact }) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      {compact ? (
        <button data-testid="tools-menu-btn" className={sq}><Wrench size={17} className="text-[#E6007E]" />Gomma</button>
      ) : (
        <button data-testid="tools-menu-btn" className="flex shrink-0 items-center gap-1 rounded-md bg-[#E6007E] px-3 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-[#c4006b]">
          <Wrench size={13} /> Strumenti <ChevronDown size={12} />
        </button>
      )}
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
  <div data-testid="toolbar" className="flex flex-wrap items-center gap-2 border-b border-slate-800 px-4 py-3">
    {formats}
    <CutBack p={p} set={set} />
    <Tools onTool={onTool} />
    <button data-testid="undo-btn" onClick={undo} disabled={!canUndo} title="Annulla (Ctrl+Z)" className={btn}>
      <Undo2 size={13} /> Annulla
    </button>
    <button data-testid="redo-btn" onClick={redo} disabled={!canRedo} title="Ripeti (Ctrl+Y)" className={btn}>
      <Redo2 size={13} /> Ripeti
    </button>
  </div>
);
