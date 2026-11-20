import { cloneElement, useRef, useState } from "react";
import { Image as ImageIcon, Type, Check } from "lucide-react";
import { ImageEditor } from "./ImageEditor";

// One editor per side: same preview area, tabs switch between image edits and texts/shapes.
export const UnifiedEditor = ({ image, aspect, testid, mode, setMode, act, onChange, onClose, decoPanel }) => {
  const commitRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const toText = async () => {
    if (mode === "text") return;
    setBusy(true);
    const out = commitRef.current ? await commitRef.current() : null;
    setBusy(false);
    if (out) onChange(out);
    setMode("text");
  };
  const tab = (on) => `flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-xs font-medium transition-colors disabled:opacity-40 ${on ? "bg-[#E6007E] text-white" : "text-slate-300 hover:bg-slate-800"}`;
  return (
    <div data-testid={`${testid}-unified`} className="rounded-md border border-[#E6007E]/40 bg-[#0B0F17] p-2.5" onClick={(e) => e.stopPropagation()}>
      <div className="mb-2 flex gap-1 rounded-md border border-slate-800 p-1">
        <button data-testid={`${testid}-tab-image`} disabled={!image || busy} onClick={() => setMode("image")} className={tab(mode === "image")}><ImageIcon size={13} /> Modifica immagine</button>
        <button data-testid={`${testid}-tab-text`} disabled={busy} onClick={toText} className={tab(mode === "text")}><Type size={13} /> Testo e forme</button>
      </div>
      {image && (
        <div className={mode === "image" ? "" : "hidden"}>
          <ImageEditor image={image} aspect={aspect} testid={testid} commitRef={commitRef} initialCrop={act === "crop"} onDone={(img) => { onChange(img); onClose(); }} />
        </div>
      )}
      {mode === "text" && (
        <>
          {cloneElement(decoPanel, { initialAdd: ["none", "rect", "ellipse"].includes(act) ? act : null })}
          <button data-testid={`${testid}-text-done`} onClick={onClose}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-md bg-[#E6007E] py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90">
            <Check size={14} /> Fine
          </button>
        </>
      )}
    </div>
  );
};
