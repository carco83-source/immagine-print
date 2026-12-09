import { useLayoutEffect, useState } from "react";
import { Undo2, Redo2, Layers, Link2 } from "lucide-react";

export const sq = "flex h-11 w-11 shrink-0 flex-col items-center justify-center gap-0.5 rounded-md border border-slate-700 text-[9px] leading-none text-slate-300 transition-colors disabled:opacity-30";

export const Sq = ({ testid, icon: Icon, label, on, color = "#00A8E8", ...rest }) => (
  <button data-testid={testid} {...rest} className={sq}
    style={on ? { borderColor: color, color, background: `${color}22` } : undefined}>
    <Icon size={17} />{label}
  </button>
);

// Smartphone top bar: quick formats, front/back, cut options, undo/redo as square icons.
export const MobileTopBar = ({ p, set, undo, redo, canUndo, canRedo, formats, cut, view, setView, linkAll, setLinkAll, many }) => (
  <div data-testid="mobile-topbar" className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-1">
    {formats}
    <Sq testid="duplex-toggle" icon={Layers} label="F/R" on={p.duplex} color="#9333EA" onClick={() => set({ duplex: !p.duplex })} />
    {cut}
    {many && <Sq testid="link-all-toggle" icon={Link2} label={linkAll ? "Tutte" : "Singola"} on={linkAll} color="#00A8E8" onClick={() => setLinkAll(!linkAll)} />}
    {p.duplex && (
      <div className="flex shrink-0 flex-col gap-0.5">
        {[["front", "Fronte", "#2563EB"], ["back", "Retro", "#9333EA"]].map(([v, l, c]) => (
          <button key={v} data-testid={`view-${v}-btn`} onClick={() => setView(v)}
            className="rounded-[4px] border border-slate-700 px-1.5 py-[3px] text-[9px] font-medium text-slate-300"
            style={view === v ? { background: c, borderColor: c, color: "#fff" } : undefined}>{l}</button>
        ))}
      </div>
    )}
    <span className="flex-1" />
    <Sq testid="undo-btn" icon={Undo2} label="Annulla" onClick={undo} disabled={!canUndo} />
    <Sq testid="redo-btn" icon={Redo2} label="Ripeti" onClick={redo} disabled={!canRedo} />
  </div>
);

// Positions children exactly over a tile of the sheet SVG (handles letterboxing and zoom).
export const TileOverlay = ({ host, svgId, tile, W, H, children }) => {
  const [box, setBox] = useState(null);
  useLayoutEffect(() => {
    const svg = host?.querySelector(`[data-testid="${svgId}"]`);
    if (!svg || !tile) return setBox(null);
    const calc = () => {
      const r = svg.getBoundingClientRect(), h = host.getBoundingClientRect();
      const k = Math.min(r.width / W, r.height / H);
      const ox = r.left - h.left + (r.width - W * k) / 2, oy = r.top - h.top + (r.height - H * k) / 2;
      setBox({ left: ox + tile.x * k, top: oy + tile.y * k, width: tile.w * k, height: tile.h * k });
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(svg);
    ro.observe(host);
    return () => ro.disconnect();
  }, [host, svgId, tile?.x, tile?.y, tile?.w, tile?.h, W, H]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!box) return null;
  return <div data-testid="tile-overlay" className="absolute z-10" style={box}>{children}</div>;
};
