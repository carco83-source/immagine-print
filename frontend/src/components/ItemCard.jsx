import { useEffect, useRef } from "react";
import { Minus, Plus, Trash2, Maximize, GripVertical, ChevronUp, ChevronDown } from "lucide-react";
import { ImageDrop } from "./ImageDrop";
import { FitSelect, Segmented } from "./Field";
import { Switch } from "./ui/switch";
import { capacity, tileSize } from "../lib/layout";
import { TagText } from "./TagPanel";
import { DecoPanel } from "./DecoPanel";

export const ItemCard = ({ item, i, p, onSave, update, remove, canRemove, onMany, selected, onSelect, count, onMove, onDragStart, onDragEnd }) => {
  const box = useRef(null);
  useEffect(() => { if (selected) box.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [selected]);
  const t = `item-${i}`;
  const set = (patch) => update(item.id, patch);
  const [w] = tileSize(item, p);
  const zw = item.tag ? w / 2 : w;
  const dpi = item.front && zw > 0 ? Math.round(item.front.w / (zw / 2.54)) : null;
  const fill = () => set({ copies: Math.max(1, capacity(...tileSize(item, p), p)) });

  return (
    <div ref={box} data-testid={t} onClick={onSelect} style={{ scrollMarginTop: window.innerWidth < 1024 ? "46vh" : 8 }}
      className={`rounded-md border p-2.5 transition-colors ${selected ? "border-[#00A8E8] bg-[#0F1A2A] shadow-[0_0_0_1px_rgba(0,168,232,0.35)]" : "cursor-pointer border-slate-800 bg-[#0F1520] hover:border-slate-600"}`}>
      <div className="mb-2 flex items-center justify-between">
        {count > 1 && (
          <span className="mr-1 flex shrink-0 items-center">
            <span data-testid={`${t}-drag`} draggable onDragStart={onDragStart} onDragEnd={onDragEnd} title="Trascina per cambiare l'ordine"
              className="cursor-grab rounded-sm p-0.5 text-slate-500 hover:text-white active:cursor-grabbing"><GripVertical size={14} /></span>
            <button data-testid={`${t}-move-up`} disabled={i === 0} onClick={(e) => { e.stopPropagation(); onMove(-1); }} title="Sposta su"
              className="rounded-sm p-0.5 text-slate-500 hover:text-white disabled:opacity-25"><ChevronUp size={13} /></button>
            <button data-testid={`${t}-move-down`} disabled={i === count - 1} onClick={(e) => { e.stopPropagation(); onMove(1); }} title="Sposta giù"
              className="rounded-sm p-0.5 text-slate-500 hover:text-white disabled:opacity-25"><ChevronDown size={13} /></button>
          </span>
        )}
        <span data-testid={`${t}-title`} className={`mr-auto truncate font-mono text-[11px] ${selected ? "text-[#00A8E8]" : "text-slate-400"}`}>
          Immagine {String.fromCharCode(65 + i)} <span className="text-slate-500">· {item.width} × {item.height} cm · ×{item.copies}</span>
        </span>
        {canRemove && (
          <button data-testid={`${t}-delete`} onClick={() => remove(item.id)} className="rounded-sm p-1 text-slate-500 transition-colors hover:bg-red-500/15 hover:text-red-400">
            <Trash2 size={13} />
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 gap-1.5">
        <ImageDrop label="Fronte" image={item.front} onChange={(v) => set({ front: v })} onMany={(files) => onMany(item.id, files)} testid={`${t}-front`} editKey={`${item.id}-front`} accent="#2563EB" aspect={item.width / item.height} fit={item.fit}
          decoPanel={<DecoPanel item={item} t={t} set={set} fixedSide="front" embedded />} />
        {p.duplex && !item.tag && <ImageDrop label="Retro" image={item.back} onChange={(v) => set({ back: v })} testid={`${t}-back`} editKey={`${item.id}-back`} accent="#9333EA" aspect={item.width / item.height} fit={item.fit}
          decoPanel={<DecoPanel item={item} t={t} set={set} fixedSide="back" embedded />} />}
        {p.duplex && item.tag && (
          <div data-testid={`${t}-back-text-slot`} className="flex h-28 items-center justify-center self-start rounded-md border border-dashed border-[#9333EA]/40 bg-[#0B0F17] px-2 text-center text-[10px] text-purple-300">
            Retro: testo a destra (vedi sotto)
          </div>
        )}
      </div>
      {selected && (
        <>
      <div className="mt-3">
        <span className="mb-1.5 block text-[10px] font-medium uppercase tracking-wider text-slate-500">Forma</span>
        <Segmented testid={`${t}-shape`} value={item.shape} onChange={(v) => set({ shape: v })}
          options={[{ value: "rect", label: "Squadrata" }, { value: "round", label: "Rotonda / Ovale" }]} />
        {item.shape === "round" && (
          <label className="mt-2 flex cursor-pointer items-center justify-between text-xs text-slate-400">
            <span>Contorno visibile <span className="text-slate-500">(linea sul fronte, facoltativa)</span></span>
            <Switch data-testid={`${t}-outline-switch`} checked={item.outline} onCheckedChange={(v) => set({ outline: v })} />
          </label>
        )}
      </div>
      <FitSelect testid={`${t}-fit`} value={item.fit} onChange={(v) => set({ fit: v })} />
      {item.front && Math.abs((item.front.w / item.front.h) / (item.width / item.height) - 1) < 0.08 && (
        <p data-testid={`${t}-fit-hint`} className="mt-1.5 text-[10px] leading-snug text-amber-300/90">
          La foto ha quasi le stesse proporzioni del riquadro ({item.width} × {item.height} cm): Riempi, Adatta e Deforma danno un risultato quasi identico. Cambia le misure o ritaglia la foto per vedere la differenza.
        </p>
      )}
      <div className="mt-3 flex items-end gap-2">
        <div>
          <span className="mb-1.5 block text-[10px] font-medium uppercase tracking-wider text-slate-500">Copie</span>
          <div className="flex items-center rounded-md border border-slate-700 bg-[#0B0F17]">
            <button data-testid={`${t}-copies-dec`} onClick={() => set({ copies: Math.max(1, item.copies - 1) })} className="p-2 text-slate-400 hover:text-white"><Minus size={13} /></button>
            <input data-testid={`${t}-copies`} type="number" min={1} value={item.copies}
              onChange={(e) => set({ copies: Math.max(1, parseInt(e.target.value, 10) || 1) })}
              className="w-12 bg-transparent text-center font-mono text-sm outline-none" />
            <button data-testid={`${t}-copies-inc`} onClick={() => set({ copies: item.copies + 1 })} className="p-2 text-slate-400 hover:text-white"><Plus size={13} /></button>
          </div>
        </div>
        <button data-testid={`${t}-fill`} onClick={fill} title="Riempi un foglio"
          className="flex items-center gap-1 rounded-md border border-slate-700 px-2.5 py-2 text-[11px] text-slate-300 transition-colors hover:border-slate-400">
          <Maximize size={12} /> Foglio pieno
        </button>
      </div>
      {item.tag && <TagText item={item} t={t} set={set} p={p} onSave={onSave} />}
      {p.duplex && item.tag && <DecoPanel item={item} t={t} set={set} fixedSide="back" />}
      {dpi && (
        <p data-testid={`${t}-dpi`} className={`mt-2 font-mono text-[10px] ${dpi < 150 ? "text-amber-400" : "text-emerald-400"}`}>
          {dpi} DPI {item.front.op === "enh" && "(migliorata) "}{dpi < 150 && "— bassa per la stampa"}
        </p>
      )}
        </>
      )}
    </div>
  );
};
