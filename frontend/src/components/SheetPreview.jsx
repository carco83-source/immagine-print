import { backTiles, cutLines, innerCrosses } from "../lib/layout";

const ASPECT = { cover: "xMidYMid slice", contain: "xMidYMid meet", stretch: "none" };

export const SheetPreview = ({ info, page, p, items, side, tagUrls = {}, uid = "", onPick, selIdx = -1 }) => {
  const tid = (x) => (uid ? undefined : x);
  const isBack = side === "back";
  const { W, H } = info;
  const tiles = isBack ? backTiles(page, W, H, p) : page;
  const rotate = isBack && p.flip === "short";
  return (
    <svg data-testid={uid ? `${uid}-${side}` : `sheet-preview-${side}`} viewBox={`0 0 ${W} ${H}`}
      className={`${uid ? "" : "sheet "}h-full max-h-full w-auto max-w-full bg-white`} style={{ aspectRatio: `${W} / ${H}` }}>
      <rect x={p.margin_left} y={p.margin_top}
        width={Math.max(0, W - p.margin_left - p.margin_right)} height={Math.max(0, H - p.margin_top - p.margin_bottom)}
        fill="none" stroke="#00A8E8" strokeWidth={0.03} strokeDasharray="0.2 0.15" />
      {tiles.map((t, i) => {
        const it = items[t.idx];
        const tagUrl = tagUrls[it?.id]?.[side] || null;
        const img = tagUrl ? { url: tagUrl } : isBack ? it?.back : it?.front;
        const round = items[t.idx]?.shape === "round";
        return (
          <g key={i} transform={rotate ? `rotate(180 ${t.x + t.w / 2} ${t.y + t.h / 2})` : undefined}
            data-testid={tid(onPick ? `tile-${i}` : undefined)} onClick={onPick ? () => onPick(t.idx) : undefined} style={onPick ? { cursor: "pointer" } : undefined}>
            {round && (
              <clipPath id={`clip-${uid}${side}-${i}`}>
                <ellipse cx={t.x + t.w / 2} cy={t.y + t.h / 2} rx={t.w / 2} ry={t.h / 2} />
              </clipPath>
            )}
            <g clipPath={round ? `url(#clip-${uid}${side}-${i})` : undefined}>
              {img ? (
                <>
                  {!tagUrl && it.fit === "contain" && <rect x={t.x} y={t.y} width={t.w} height={t.h} fill="#F1F5F9" />}
                  <image href={img.url} x={t.x} y={t.y} width={t.w} height={t.h} preserveAspectRatio={tagUrl ? "none" : ASPECT[it.fit]} />
                </>
              ) : (
                <rect x={t.x} y={t.y} width={t.w} height={t.h} fill="#E5E7EB" />
              )}
            </g>
            {round ? (
              <ellipse data-testid={tid(!isBack && items[t.idx]?.outline ? `outline-${i}` : undefined)} cx={t.x + t.w / 2} cy={t.y + t.h / 2} rx={t.w / 2} ry={t.h / 2} fill="none"
                stroke={!isBack && items[t.idx]?.outline ? p.cut_color : "#94A3B8"} strokeWidth={!isBack && items[t.idx]?.outline ? 0.03 : 0.015} />
            ) : (
              <rect x={t.x} y={t.y} width={t.w} height={t.h} fill="none" stroke="#94A3B8" strokeWidth={0.015} />
            )}
            <text x={t.x + 0.2} y={t.y + 0.5} fontSize={0.38} fontFamily="JetBrains Mono, monospace" fill={isBack ? "#9333EA" : "#0B0F17"} opacity={0.6}>
              {String.fromCharCode(65 + t.idx)}
            </text>
            {t.idx === selIdx && (
              <rect data-testid={tid(`tile-selected-${i}`)} x={t.x + 0.04} y={t.y + 0.04} width={Math.max(0, t.w - 0.08)} height={Math.max(0, t.h - 0.08)}
                fill="#00A8E8" fillOpacity={0.12} stroke="#00A8E8" strokeWidth={0.08} pointerEvents="none" />
            )}
          </g>
        );
      })}
      {!isBack && p.cut_marks &&
        cutLines(page).map(([x1, y1, x2, y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={p.cut_color} strokeWidth={0.025} />)}
      {!isBack && p.cut_marks && ["#fff", p.cut_color].map((c, k) =>
        innerCrosses(page).map(([x1, y1, x2, y2], i) => (
          <line key={`${k}-${i}`} data-testid={tid(k ? `inner-cross-${i}` : undefined)} x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={k ? 0.025 : 0.075} />
        )))}
    </svg>
  );
};
