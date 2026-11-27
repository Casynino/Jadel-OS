// Small charts drawn as SVG on the server: no library, and they fit any screen.
import { Empty } from "./ui";

const COLORS = { in: "#34d399", out: "#fb7185" } as const;
type Point = { label: string; in: number; out: number };

function smooth(pts: [number, number][]) {
  return pts.reduce((d, [x, y], i) => {
    if (!i) return `M${x},${y}`;
    const [px, py] = pts[i - 1];
    const mx = (px + x) / 2;
    return `${d} C${mx},${py} ${mx},${y} ${x},${y}`;
  }, "");
}

export function AreaChart({ data, money, inLabel = "Money in", outLabel = "Money out" }: { data: Point[]; money: (c: number) => string; inLabel?: string; outLabel?: string }) {
  const max = Math.max(...data.map((d) => Math.max(d.in, d.out)), 0);
  if (!max) return <Empty>No money recorded in this period yet.</Empty>;
  const W = 600, H = 200;
  const x = (i: number) => (data.length === 1 ? W / 2 : (i / (data.length - 1)) * W);
  const y = (v: number) => H - 6 - (v / max) * (H - 16);
  const marks = [0, Math.floor(data.length / 4), Math.floor(data.length / 2), Math.floor((data.length * 3) / 4), data.length - 1];
  return (
    <figure>
      <figcaption className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/60">
        {([["in", inLabel], ["out", outLabel]] as const).map(([k, l]) => <span key={k} className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: COLORS[k] }} />{l}</span>)}
        <span className="ml-auto tabular-nums">Highest day {money(max)}</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-44 w-full sm:h-56" role="img" aria-label={`${inLabel} and ${outLabel} over time`}>
        {[0.25, 0.5, 0.75, 1].map((f) => <line key={f} x1="0" x2={W} y1={y(max * f)} y2={y(max * f)} stroke="rgb(255 255 255 / .07)" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />)}
        {(["in", "out"] as const).map((k) => {
          const line = smooth(data.map((d, i) => [x(i), y(d[k])]));
          return <g key={k}><path d={`${line} L${W},${H} L0,${H} Z`} fill={COLORS[k]} opacity="0.1" /><path d={line} fill="none" stroke={COLORS[k]} strokeWidth="2" vectorEffect="non-scaling-stroke" /></g>;
        })}
        {data.map((d, i) => <rect key={i} x={x(i) - W / data.length / 2} y="0" width={W / data.length} height={H} fill="transparent"><title>{`${d.label}: ${money(d.in)} in, ${money(d.out)} out`}</title></rect>)}
      </svg>
      <div className="mt-2 flex justify-between text-[11px] text-white/45">{[...new Set(marks)].map((i) => <span key={i}>{data[i].label}</span>)}</div>
    </figure>
  );
}

export function BarChart({ data, money }: { data: Point[]; money: (c: number) => string }) {
  const max = Math.max(...data.map((d) => Math.max(d.in, d.out)), 0);
  if (!max) return <Empty>No money recorded yet.</Empty>;
  return (
    <figure>
      <figcaption className="mb-3 flex gap-4 text-xs text-white/60"><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" />In</span><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-rose-400" />Out</span></figcaption>
      <div className="flex h-48 items-end gap-2 border-b border-white/10 sm:h-56 sm:gap-4">
        {data.map((d) => (
          <div key={d.label} className="flex h-full flex-1 items-end justify-center gap-1 sm:gap-2">
            {(["in", "out"] as const).map((k) => <span key={k} title={`${d.label} ${k}: ${money(d[k])}`} className="w-full max-w-6 rounded-t-md" style={{ height: `${Math.max(d[k] ? 3 : 0, (d[k] / max) * 100)}%`, background: COLORS[k] }} />)}
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 text-[11px] text-white/45 sm:gap-4">{data.map((d) => <span key={d.label} className="flex-1 text-center">{d.label}</span>)}</div>
    </figure>
  );
}

export const PALETTE = ["#34d399", "#a78bfa", "#38bdf8", "#fbbf24", "#fb7185", "#f472b6", "#94a3b8"];
type Slice = { name: string; value: number; color?: string };

export function Donut({ data, center, caption, format }: { data: Slice[]; center: string; caption: string; format: (v: number) => string }) {
  const total = data.reduce((a, d) => a + Math.max(0, d.value), 0);
  if (!total) return <Empty>Nothing to show yet.</Empty>;
  const lengths = data.map((d) => (Math.max(0, d.value) / total) * 100);
  return (
    <div className="grid items-center gap-5 sm:grid-cols-[auto_1fr] xl:grid-cols-1">
      <div className="relative mx-auto h-40 w-40">
        <svg viewBox="0 0 42 42" className="h-full w-full -rotate-90" aria-hidden>
          {data.map((d, i) => <circle key={d.name} cx="21" cy="21" r="15.915" fill="none" strokeWidth="5" stroke={d.color ?? PALETTE[i % PALETTE.length]} strokeDasharray={`${Math.max(0, lengths[i] - (data.length > 1 ? 0.7 : 0))} 100`} strokeDashoffset={-lengths.slice(0, i).reduce((a, b) => a + b, 0)} />)}
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center"><span className="px-4 text-base font-semibold leading-tight tabular-nums">{center}</span><span className="text-[11px] text-white/45">{caption}</span></div>
      </div>
      <ul className="grid min-w-0 gap-2.5">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center gap-2.5 text-sm"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: d.color ?? PALETTE[i % PALETTE.length] }} /><span className="min-w-0 flex-1 truncate text-white/75">{d.name}</span><span className="font-semibold tabular-nums">{format(d.value)}</span><span className="w-9 text-right text-xs text-white/45">{Math.round(lengths[i])}%</span></li>
        ))}
      </ul>
    </div>
  );
}

/** A ranked list with a thin bar under each name. */
export function Bars({ rows, format, color = "#38bdf8", empty = "Nothing to show yet." }: { rows: { name: string; value: number; note?: string }[]; format: (v: number) => string; color?: string; empty?: string }) {
  const max = Math.max(...rows.map((r) => r.value), 0);
  if (!max) return <Empty>{empty}</Empty>;
  return (
    <ol className="grid gap-3.5">
      {rows.map((r) => (
        <li key={r.name}>
          <div className="flex items-baseline justify-between gap-3 text-sm"><span className="min-w-0 truncate">{r.name}{r.note && <span className="ml-2 text-xs text-white/40">{r.note}</span>}</span><span className="shrink-0 font-semibold tabular-nums">{format(r.value)}</span></div>
          <div className="mt-1.5 h-1.5 rounded-full bg-white/[0.07]"><div className="h-full rounded-full" style={{ width: `${(r.value / max) * 100}%`, background: color }} /></div>
        </li>
      ))}
    </ol>
  );
}

/** One bar split into shares, with the legend under it. */
export function Split({ data, format, spread }: { data: Slice[]; format: (v: number) => string; spread?: boolean }) {
  const total = data.reduce((a, d) => a + Math.max(0, d.value), 0);
  return (
    <div className="min-w-0">
      <div className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-white/[0.07]">
        {total > 0 && data.map((d, i) => <span key={d.name} style={{ width: `${(Math.max(0, d.value) / total) * 100}%`, background: d.color ?? PALETTE[i % PALETTE.length] }} />)}
      </div>
      <ul className={`mt-3 flex flex-wrap gap-x-7 gap-y-2 ${spread ? "sm:justify-between" : ""}`}>
        {data.map((d, i) => (
          <li key={d.name} className="text-xs"><span className="flex items-center gap-1.5 text-white/55"><span className="h-2 w-2 rounded-full" style={{ background: d.color ?? PALETTE[i % PALETTE.length] }} />{d.name} {total > 0 && `${Math.round((Math.max(0, d.value) / total) * 100)}%`}</span><span className="mt-0.5 block text-sm font-semibold tabular-nums">{format(d.value)}</span></li>
        ))}
      </ul>
    </div>
  );
}
