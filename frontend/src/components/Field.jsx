import { ChevronUp, ChevronDown } from "lucide-react";

export const Section = ({ n, title, children, right }) => (
  <section className="border-b border-slate-800 px-6 py-6">
    <div className="mb-4 flex items-center justify-between">
      <h2 className="flex items-baseline gap-2.5 text-sm font-semibold tracking-tight text-slate-100">
        <span className="font-mono text-[11px] text-[#00A8E8]">{String(n).padStart(2, "0")}</span>
        {title}
      </h2>
      {right}
    </div>
    {children}
  </section>
);

const arrow = "flex h-1/2 w-4 items-center justify-center text-slate-500 transition-colors hover:bg-slate-800 hover:text-[#00A8E8]";

export const NumField = ({ label, value, onChange, testid, step = 0.1, min = 0, max = Infinity, unit = "cm" }) => {
  const bump = (d) => {
    const base = Number.isNaN(value) ? min : value;
    onChange(Math.min(max, Math.max(min, +(base + d * step).toFixed(2))));
  };
  return (
    <label className="block">
      <span className="mb-1.5 block truncate text-[10px] font-medium uppercase tracking-wider text-slate-500">{label}</span>
      <div className="flex items-stretch overflow-hidden rounded-md border border-slate-700 bg-[#0B0F17] transition-colors focus-within:border-[#00A8E8]">
        <input
          type="number"
          data-testid={testid}
          value={Number.isNaN(value) ? "" : value}
          step={step}
          min={min}
          onChange={(e) => onChange(e.target.value === "" ? NaN : parseFloat(e.target.value))}
          className="no-spin w-full min-w-0 bg-transparent py-2 pl-2 font-mono text-sm text-slate-100 outline-none"
        />
        {unit && <span className="flex items-center pr-1 font-mono text-[11px] text-slate-500">{unit}</span>}
        <div className="flex shrink-0 flex-col border-l border-slate-700/70">
          <button type="button" tabIndex={-1} data-testid={testid && `${testid}-up`} onClick={(e) => { e.preventDefault(); bump(1); }} title="Aumenta" className={arrow}><ChevronUp size={11} /></button>
          <button type="button" tabIndex={-1} data-testid={testid && `${testid}-down`} onClick={(e) => { e.preventDefault(); bump(-1); }} title="Diminuisci" className={`${arrow} border-t border-slate-700/70`}><ChevronDown size={11} /></button>
        </div>
      </div>
    </label>
  );
};

export const Segmented = ({ options, value, onChange, testid }) => (
  <div className="grid gap-1 rounded-md border border-slate-800 bg-[#0B0F17] p-1" style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
    {options.map((o) => (
      <button
        key={o.value}
        data-testid={`${testid}-${o.value}`}
        onClick={() => onChange(o.value)}
        className={`rounded-[4px] px-2 py-2 text-xs font-medium transition-colors duration-150 ${
          value === o.value ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
        }`}
      >
        {o.label}
        {o.sub && <span className={`block font-mono text-[9px] ${value === o.value ? "text-slate-500" : "text-slate-600"}`}>{o.sub}</span>}
      </button>
    ))}
  </div>
);

export const FitSelect = ({ testid, value, onChange }) => (
  <div className="mt-3">
    <Segmented testid={testid} value={value} onChange={onChange}
      options={[{ value: "cover", label: "Riempi" }, { value: "contain", label: "Adatta" }, { value: "stretch", label: "Deforma" }]} />
  </div>
);
