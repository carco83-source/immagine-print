import { Info, LayoutTemplate, ChevronDown, Check } from "lucide-react";
import { sq } from "./MobileWork";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { TAG_W, TAG_H } from "../lib/tag";

const TAG = { id: "tag", label: "Biglietto bomboniera", w: TAG_W, h: TAG_H, note: "90×25 · fronte/retro" };
const PASSPORT = [{ id: "foto", label: "Fototessera CIE · Passaporto · Patente", short: "Fototessera 35×45", w: 3.5, h: 4.5, note: "35×45" }];
const QUICK = [
  { id: "bv", label: "Biglietto visita", w: 8.5, h: 5.5 },
  { id: "cart", label: "Cartolina", w: 15, h: 10 },
  { id: "a6", label: "Cartolina A6", w: 14.8, h: 10.5 },
  { id: "inv", label: "Invito", w: 12, h: 17 },
  { id: "invq", label: "Invito quadro", w: 15, h: 15 },
  { id: "dl", label: "Invito DL", w: 21, h: 9.9 },
];
const FREE = { id: "free", label: "Misura libera (nessun formato)", note: "–" };
const ALL = [TAG, ...PASSPORT, ...QUICK];

const RULES = [
  ["Recente", "La foto non deve avere più di 6 mesi."],
  ["Sfondo", "Chiaro e uniforme, preferibilmente bianco, senza ombre o disegni."],
  ["Espressione", "Neutra, con bocca chiusa e occhi ben visibili e aperti; sguardo dritto verso l'obiettivo."],
  ["Viso", "Deve occupare circa il 70%–80% dell'altezza totale della foto (dal mento alla sommità della testa)."],
  ["Accessori", "Niente occhiali con lenti scure o montature pesanti che coprono gli occhi; capo scoperto (salvo motivi religiosi, purché il volto sia visibile dal mento alla fronte)."],
];

const RulesPopover = ({ testid }) => (
  <Popover>
    <PopoverTrigger asChild>
      <button data-testid={`${testid}-info-btn`} className="rounded-full p-1 text-[#00A8E8] transition-colors hover:bg-[#00A8E8]/15" title="Regole fototessera">
        <Info size={14} />
      </button>
    </PopoverTrigger>
    <PopoverContent data-testid={`${testid}-rules`} className="w-80 border-slate-700 bg-[#111827] p-4 text-slate-200">
      <h3 className="mb-1 text-sm font-semibold">Regole fototessera (Standard ICAO)</h3>
      <p className="mb-2 text-[10px] text-slate-500">Solo indicative: la generazione funziona comunque.</p>
      <ul className="mb-3 space-y-0.5 font-mono text-[10px] text-slate-400">
        <li><span className="text-slate-200">CIE, Passaporto, Patente</span> — 35×45 mm, volto 70–80%, min 400 dpi</li>
      </ul>
      <ul className="space-y-2">
        {RULES.map(([k, v]) => (
          <li key={k} className="text-xs leading-relaxed">
            <span className="font-semibold text-[#00A8E8]">{k}:</span> <span className="text-slate-300">{v}</span>
          </li>
        ))}
      </ul>
    </PopoverContent>
  </Popover>
);

const mm = (f) => `${Math.round(f.w * 10)}×${Math.round(f.h * 10)}`;
const Row = ({ f, onPick, active }) => (
  <DropdownMenuItem data-testid={`format-${f.id}`} onSelect={() => onPick(f)}
    className={`flex cursor-pointer items-center justify-between gap-6 text-xs focus:bg-slate-800 focus:text-white ${active ? "text-[#00A8E8]" : "text-slate-200"}`}>
    <span className="flex items-center gap-2">{active ? <Check size={12} /> : <span className="w-3" />}{f.label}</span>
    <span className="font-mono text-[10px] text-slate-500">{f.note || mm(f)}</span>
  </DropdownMenuItem>
);

// Global quick-size dropdown for the top toolbar; applies the chosen size to every image.
export const FormatsMenu = ({ current, onPick, compact }) => {
  const sel = ALL.find((f) => f.id === current);
  const label = sel?.short || sel?.label;
  const head = "px-2 pb-1 pt-2 text-[10px] font-medium uppercase tracking-wider text-slate-500";
  return (
    <div className="flex shrink-0 items-center gap-0.5">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          {compact ? (
            <button data-testid="formats-menu-btn" className={`${sq} border-[#FFD100]/50`}>
              <LayoutTemplate size={17} className="text-[#FFD100]" /><span className="max-w-[40px] truncate">{label || "Formati"}</span>
            </button>
          ) : (
          <button data-testid="formats-menu-btn"
            className="flex items-center gap-1.5 rounded-md border border-[#FFD100]/40 bg-[#FFD100]/5 px-2.5 py-1.5 text-[11px] text-slate-100 transition-colors hover:border-[#FFD100]">
            <LayoutTemplate size={13} className="text-[#FFD100]" />
            <span className="max-w-[130px] truncate">{label || "Formati rapidi"}</span>
            <ChevronDown size={12} className="text-slate-400" />
          </button>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent data-testid="formats-menu" align="start" className="w-80 border-slate-700 bg-[#111827] text-slate-200">
          <div className={head}>Speciali</div>
          <Row f={TAG} onPick={onPick} active={current === TAG.id} />
          <Row f={PASSPORT[0]} onPick={onPick} active={current === "foto"} />
          <DropdownMenuSeparator className="bg-slate-800" />
          <div className={head}>Biglietti, cartoline, inviti</div>
          {QUICK.map((f) => <Row key={f.id} f={f} onPick={onPick} active={current === f.id} />)}
          <DropdownMenuSeparator className="bg-slate-800" />
          <Row f={FREE} onPick={onPick} active={false} />
          <p className="px-2 pb-1.5 pt-1 text-[10px] text-slate-500">Si applica a tutte le immagini e a quelle che aggiungerai.</p>
        </DropdownMenuContent>
      </DropdownMenu>
      {!compact && <RulesPopover testid="passport" />}
    </div>
  );
};
