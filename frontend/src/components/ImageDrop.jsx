import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ImagePlus, X, Pencil, RefreshCw, Type, Crop, Square, Circle } from "lucide-react";
import { loadForPrint } from "../lib/image";
import { UnifiedEditor } from "./UnifiedEditor";
import { MobileEditor } from "./MobileEditor";
import { useDesktop } from "../lib/useDesktop";

const ACTIONS = [
  ["edit", "Modifica", Pencil, "image", null, "#E6007E"],
  ["crop", "Ritaglia", Crop, "image", "crop", "#E6007E"],
  ["text-btn", "Testo", Type, "text", "none", "#00A8E8"],
  ["rect", "Riquadro", Square, "text", "rect", "#00A8E8"],
  ["ellipse", "Cerchio", Circle, "text", "ellipse", "#00A8E8"],
];

export const ImageDrop = ({ label, image, onChange, onMany, testid, accent, aspect, fit, decoPanel, editKey }) => {
  const ref = useRef(null);
  const [editing, setEditing] = useState(null);
  const desktop = useDesktop();
  useEffect(() => {
    if (!editKey) return;
    const f = (e) => e.detail === editKey && setEditing({ tab: image ? "image" : "text", act: null });
    window.addEventListener("open-editor", f);
    return () => window.removeEventListener("open-editor", f);
  }, [editKey, image]);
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
  const badge = (
    <span className="absolute left-1 top-1 z-10 rounded-sm px-1 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-widest text-white" style={{ background: accent }}>
      {label}
    </span>
  );
  const input = (
    <input ref={ref} type="file" accept="image/*" multiple={!!onMany} hidden data-testid={`${testid}-input`}
      onChange={(e) => { handleAll(e.target.files); e.target.value = ""; }} />
  );

  const open = editing && (image || editing.tab === "text");
  const editor = open && (
    <UnifiedEditor image={image} aspect={aspect} testid={testid} mode={editing.tab} act={editing.act}
      setMode={(tab) => setEditing({ tab, act: null })} onChange={onChange} onClose={() => setEditing(null)} decoPanel={decoPanel} />
  );
  if (open && desktop)
    return (
      <div className="relative col-span-full">
        {input}
        {editor}
      </div>
    );

  const actions = ACTIONS.filter(([, , , tab]) => (tab === "image" ? image : decoPanel)).map(([id, text, Icon, tab, act, color]) => (
    <button key={id} data-testid={`${testid}-${id}`} onClick={() => (desktop ? setEditing({ tab, act }) : window.dispatchEvent(new CustomEvent("mobile-work", { detail: { key: editKey, tab, act } })))} title={text}
      className="flex items-center gap-1 rounded-md border border-slate-700 px-1.5 py-1 text-[10px] text-slate-200 transition-colors hover:text-white"
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = color)} onMouseLeave={(e) => (e.currentTarget.style.borderColor = "")}>
      <Icon size={11} style={{ color }} /> {text}
    </button>
  ));

  return (
    <div
      data-testid={`${testid}-dropzone`}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); handleAll(e.dataTransfer.files); }}
      className="group relative flex gap-2 rounded-md border border-dashed border-slate-700 bg-[#0B0F17] p-1.5 transition-colors duration-200 hover:border-slate-400"
    >
      {input}
      {open && <MobileEditor title={`Modifica · ${label}`} onClose={() => setEditing(null)}>{editor}</MobileEditor>}
      <div onClick={() => !image && ref.current?.click()}
        className={`relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-slate-900 ${image ? "" : "cursor-pointer"}`}>
        {badge}
        {image ? (
          <div className="overflow-hidden bg-white" style={aspect > 0 ? { aspectRatio: aspect, width: aspect >= 1 ? "100%" : "auto", height: aspect >= 1 ? "auto" : "100%" } : undefined}>
            <img data-testid={`${testid}-mini-preview`} src={image.url} alt="" className="h-full w-full" style={{ objectFit: { cover: "cover", contain: "contain", stretch: "fill" }[fit] || "contain" }} />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-0.5 text-slate-500 group-hover:text-slate-300">
            <ImagePlus size={18} strokeWidth={1.5} />
            <span className="text-center text-[9px] leading-tight">Trascina o clicca</span>
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-1">
        <div className="flex flex-wrap gap-1">{actions}</div>
        <div className="flex items-center justify-between gap-1">
          {image ? <span data-testid={`${testid}-info`} className="truncate font-mono text-[9px] text-slate-500">{image.w}×{image.h}px</span> : <span />}
          {image && (
            <div className="flex gap-1">
              <button data-testid={`${testid}-replace`} onClick={() => ref.current?.click()} title="Sostituisci immagine" className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"><RefreshCw size={12} /></button>
              <button data-testid={`${testid}-remove`} onClick={() => onChange(null)} title="Rimuovi" className="rounded-md p-1.5 text-slate-400 hover:bg-red-500/20 hover:text-red-400"><X size={12} /></button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
