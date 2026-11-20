import { useRef } from "react";
import { Plus, Link2 } from "lucide-react";
import { Switch } from "./ui/switch";
import { Section } from "./Field";
import { ItemCard } from "./ItemCard";
import { Templates } from "./Templates";
import { Works } from "./Works";
import { SheetFormat } from "./SheetFormat";

export const Controls = ({ p, set, items, update, remove, addFiles, fillFiles, linkAll, setLinkAll, selId, setSelId, info, onSaveTemplate, onUseTemplate, tplVersion, onOpenWork }) => {
  const ref = useRef(null);
  return (
    <>
      <Section n={1} title="Immagini">
        {items.length > 1 && (
          <label data-testid="link-all" className={`mb-3 flex cursor-pointer items-center justify-between gap-3 rounded-md border px-3 py-2.5 transition-colors ${linkAll ? "border-[#00A8E8]/60 bg-[#00A8E8]/10" : "border-slate-800"}`}>
            <span className="flex items-start gap-2 text-xs text-slate-200">
              <Link2 size={14} className="mt-0.5 shrink-0 text-[#00A8E8]" />
              <span>Modifica tutte le immagini insieme
                <span className="block text-[10px] text-slate-400">{linkAll ? "Ogni comando di una scheda vale per tutte (misure, forma, copie, testi, forme, sfondo). Le foto restano diverse." : "Ogni scheda si regola da sola."}</span>
              </span>
            </span>
            <Switch data-testid="link-all-switch" checked={linkAll} onCheckedChange={setLinkAll} />
          </label>
        )}
        <div className="grid items-start gap-2">
          {items.map((it, i) => (
            <ItemCard key={it.id} item={it} i={i} p={p} onSave={onSaveTemplate} update={update} remove={remove} canRemove={items.length > 1} onMany={fillFiles}
              selected={it.id === selId} onSelect={() => setSelId(it.id)} />
          ))}
        </div>
        <input ref={ref} type="file" accept="image/*" multiple hidden data-testid="add-images-input"
          onChange={(e) => { addFiles([...e.target.files]); e.target.value = ""; }} />
        <button data-testid="add-image-btn" onClick={() => ref.current?.click()}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-slate-700 py-2.5 text-xs text-slate-300 transition-colors hover:border-[#00A8E8] hover:text-white">
          <Plus size={14} /> Aggiungi immagini
        </button>
        <SheetFormat p={p} set={set} />
        <p data-testid="layout-info" className="mt-3 font-mono text-[11px] text-slate-400">
          Totale copie <span className="text-slate-100">{info.total}</span> · fogli <span className="text-slate-100">{info.pages.length}</span>
          {info.unfit > 0 && <span className="text-amber-400"> · {info.unfit} non entrano</span>}
        </p>
      </Section>
      <Templates version={tplVersion} onUse={onUseTemplate} />
      <Works version={tplVersion} onOpen={onOpenWork} />
    </>
  );
};
