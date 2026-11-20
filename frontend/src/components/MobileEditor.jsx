import { createContext, useContext, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ZoomIn, ZoomOut, X } from "lucide-react";

// Editing stage size: h = base height in px, z = zoom, big = full-screen mobile editor.
export const StageCtx = createContext({ h: 288, z: 1, big: false });
export const useStage = () => useContext(StageCtx);

const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
const clamp = (z) => Math.min(4, Math.max(1, +z.toFixed(2)));

// Smartphone: editor opens full screen over the preview, with pinch / button zoom.
export const MobileEditor = ({ title, onClose, children }) => {
  const [z, setZ] = useState(1);
  const pinch = useRef(null);
  const h = Math.round(window.innerHeight * 0.52);
  return createPortal(
    <div data-testid="mobile-editor" className="fixed inset-0 z-50 flex flex-col bg-[#0B0F17]"
      style={{ touchAction: "pan-x pan-y" }}
      onTouchStart={(e) => { if (e.touches.length === 2) pinch.current = { d: dist(e.touches), z }; }}
      onTouchMove={(e) => { if (e.touches.length === 2 && pinch.current) setZ(clamp((pinch.current.z * dist(e.touches)) / pinch.current.d)); }}
      onTouchEnd={(e) => { if (e.touches.length < 2) pinch.current = null; }}>
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-800 bg-[#111827] px-3 py-2">
        <span className="truncate font-mono text-[11px] uppercase tracking-widest text-slate-300">{title}</span>
        <div className="flex items-center gap-1">
          <div className="flex items-center rounded-md border border-slate-800 p-0.5">
            <button data-testid="mobile-editor-zoom-out" onClick={() => setZ(clamp(z - 0.5))} disabled={z <= 1} className="p-1.5 text-slate-400 disabled:opacity-30"><ZoomOut size={15} /></button>
            <button data-testid="mobile-editor-zoom-reset" onClick={() => setZ(1)} className="w-11 font-mono text-[11px] text-slate-300">{Math.round(z * 100)}%</button>
            <button data-testid="mobile-editor-zoom-in" onClick={() => setZ(clamp(z + 0.5))} disabled={z >= 4} className="p-1.5 text-slate-400 disabled:opacity-30"><ZoomIn size={15} /></button>
          </div>
          <button data-testid="mobile-editor-close" onClick={onClose} title="Chiudi" className="rounded-md p-1.5 text-slate-400 hover:text-white"><X size={18} /></button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <StageCtx.Provider value={{ h, z, big: true }}>{children}</StageCtx.Provider>
      </div>
    </div>,
    document.body,
  );
};
