import { useRef } from "react";
import { Plus } from "lucide-react";
import { Section } from "./Field";
import { ItemCard } from "./ItemCard";
import { Templates } from "./Templates";
import { Works } from "./Works";

export const Controls = ({ p, set, items, update, remove, addFiles, fillFiles, sizeAll, info, onSaveTemplate, onUseTemplate, tplVersion, onOpenWork }) => {
  const ref = useRef(null);
  return (
    <>
      <Section n={1} title="Immagini">
        <div className={`grid items-start gap-3 `}>
          {items.map((it, i) => (
            <ItemCard key={it.id} item={it} i={i} p={p} setP={set} onSave={onSaveTemplate} update={update} remove={remove} canRemove={items.length > 1} onMany={fillFiles} sizeAll={items.length > 1 ? sizeAll : null} />
          ))}
        </div>
        <input ref={ref} type="file" accept="image/*" multiple hidden data-testid="add-images-input"
          onChange={(e) => { addFiles([...e.target.files]); e.target.value = ""; }} />
        <button data-testid="add-image-btn" onClick={() => ref.current?.click()}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-slate-700 py-2.5 text-xs text-slate-300 transition-colors hover:border-[#00A8E8] hover:text-white">
          <Plus size={14} /> Aggiungi immagini
        </button>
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
