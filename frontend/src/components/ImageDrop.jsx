import { useRef, useState } from "react";
import { toast } from "sonner";
import { ImagePlus, X, Pencil, RefreshCw, Type } from "lucide-react";
import { loadForPrint } from "../lib/image";
import { UnifiedEditor } from "./UnifiedEditor";

export const ImageDrop = ({ label, image, onChange, onMany, testid, accent, aspect, decoPanel }) => {
  const ref = useRef(null);
  const [editing, setEditing] = useState(null);
  const handleAll = (list) => {
    const files = [...list];
    if (onMany && files.length > 1) onMany(files);
    else handle(files[0]);
  };
  const handle = async (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const img = await loadForPrint(file);
    if (img.op === "bg") toast.success("Sfondo a quadretti/trasparente sostituito con bianco");
    onChange(img);
  };
  const btn = "rounded-md bg-black/70 p-2 text-slate-200 transition-colors hover:bg-[#E6007E] hover:text-white";
  const badge = (
    <span className="absolute left-1.5 top-1.5 z-10 rounded-sm px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-widest text-white" style={{ background: accent }}>
      {label}
    </span>
  );
  const input = (
    <input ref={ref} type="file" accept="image/*" multiple={!!onMany} hidden data-testid={`${testid}-input`}
      onChange={(e) => { handleAll(e.target.files); e.target.value = ""; }} />
  );

  if (editing && (image || editing === "text"))
    return (
      <div className="relative col-span-full">
        {input}
        <UnifiedEditor image={image} aspect={aspect} testid={testid} mode={editing} setMode={setEditing}
          onChange={onChange} onClose={() => setEditing(null)} decoPanel={decoPanel} />
      </div>
    );
  const textBtn = decoPanel && (
    <button data-testid={`${testid}-text-btn`} onClick={(e) => { e.stopPropagation(); setEditing("text"); }} title="Testo, forme e sfondo"
      className="flex items-center gap-1 rounded-md bg-[#00A8E8]/90 px-2 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-[#00A8E8]"><Type size={12} /> Testo</button>
  );

  return (
    <div
      data-testid={`${testid}-dropzone`}
      onClick={() => !image && ref.current?.click()}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); handleAll(e.dataTransfer.files); }}
      className={`group relative flex ${image ? "h-60 cursor-default" : "h-28 cursor-pointer"} flex-col items-center justify-center overflow-hidden rounded-md border border-dashed border-slate-700 bg-[#0B0F17] transition-colors duration-200 hover:border-slate-400`}
    >
      {input}
      {badge}
      {image ? (
        <>
          <div data-testid={`${testid}-mini-preview`} className="flex h-full w-full items-center justify-center p-2 pb-11 pt-7">
            <img src={image.url} alt="" className="max-h-full max-w-full rounded-sm object-contain" />
          </div>
          <span data-testid={`${testid}-info`} className="absolute right-2 top-2 font-mono text-[9px] text-slate-500">{image.w}×{image.h}px</span>
          <div className="absolute bottom-1.5 left-1.5 right-1.5 z-10 flex items-center justify-between gap-1">
            <div className="flex gap-1">
            <button data-testid={`${testid}-edit`} onClick={() => setEditing("image")} title="Modifica (ritaglia, colori, contrasto)"
              className="flex items-center gap-1 rounded-md bg-[#E6007E]/90 px-2 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-[#E6007E]"><Pencil size={12} /> Modifica</button>
            {textBtn}
            </div>
            <div className="flex gap-1">
            <button data-testid={`${testid}-replace`} onClick={() => ref.current?.click()} title="Sostituisci immagine" className={btn}><RefreshCw size={13} /></button>
            <button data-testid={`${testid}-remove`} onClick={() => onChange(null)} title="Rimuovi" className="rounded-md bg-black/70 p-2 text-slate-200 transition-colors hover:bg-red-500 hover:text-white">
              <X size={13} />
            </button>
            </div>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center gap-1 text-slate-500 transition-colors group-hover:text-slate-300">
          <ImagePlus size={20} strokeWidth={1.5} />
          <span className="text-[11px]">Trascina o clicca</span>
          {textBtn && <div className="mt-1">{textBtn}</div>}
        </div>
      )}
    </div>
  );
};
