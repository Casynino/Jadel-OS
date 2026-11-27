"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

type Props = {
  basePath: string; sizes: string[]; count: number;
  current: { c: string[]; size?: string; min?: number; max?: number; stock: boolean; sort: string; q?: string; sale?: boolean };
};

const PRICES: { key: string; label: string; min?: number; max?: number }[] = [
  { key: "", label: "Any price" },
  { key: "0-10", label: "Under $10", max: 10 },
  { key: "10-25", label: "$10 – $25", min: 10, max: 25 },
  { key: "25-50", label: "$25 – $50", min: 25, max: 50 },
  { key: "50-", label: "$50 and over", min: 50 },
];

/** One row of filters above the products. Every control updates the URL, so a filtered view can be shared. */
export function FilterBar({ basePath, sizes, count, current }: Props) {
  const router = useRouter();
  const go = (patch: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    const base: Record<string, string | undefined> = {
      c: current.c.length ? current.c.join(",") : undefined, q: current.q, size: current.size,
      min: current.min != null ? String(current.min) : undefined, max: current.max != null ? String(current.max) : undefined,
      sale: current.sale ? "1" : undefined, stock: current.stock ? "1" : undefined, sort: current.sort !== "featured" ? current.sort : undefined,
      ...patch,
    };
    for (const [k, v] of Object.entries(base)) if (v) q.set(k, v);
    router.push(`${basePath}${q.size ? `?${q}` : ""}`, { scroll: false });
  };
  const priceKey = PRICES.find((p) => p.min === current.min && p.max === current.max)?.key ?? "";
  const active = (current.size ? 1 : 0) + (priceKey ? 1 : 0) + (current.sale ? 1 : 0) + (current.stock ? 1 : 0);
  const sel = "h-10 shrink-0 rounded-full border px-4 pr-8 text-sm font-medium";
  const chip = (on: boolean) => `inline-flex h-10 shrink-0 items-center rounded-full px-4 text-sm font-medium ring-1 transition-colors ${on ? "bg-[#fff] text-[#0b1220] ring-white" : "text-white/85 ring-white/15 hover:bg-white/10"}`;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0">
        {sizes.length > 0 && (
          <select aria-label="Size" value={current.size ?? ""} onChange={(e) => go({ size: e.target.value || undefined })} className={sel}>
            <option value="">Any size</option>
            {sizes.map((s) => <option key={s} value={s}>Size {s}</option>)}
          </select>
        )}
        <select aria-label="Price" value={priceKey} onChange={(e) => { const p = PRICES.find((x) => x.key === e.target.value)!; go({ min: p.min != null ? String(p.min) : undefined, max: p.max != null ? String(p.max) : undefined }); }} className={sel}>
          {PRICES.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
        </select>
        <button type="button" aria-pressed={!!current.sale} onClick={() => go({ sale: current.sale ? undefined : "1" })} className={chip(!!current.sale)}>On sale</button>
        <button type="button" aria-pressed={current.stock} onClick={() => go({ stock: current.stock ? undefined : "1" })} className={chip(current.stock)}>In stock</button>
        {(active > 0 || current.q) && (
          <Link href={basePath} scroll={false} className="inline-flex h-10 shrink-0 items-center gap-1 px-2 text-sm text-white/65 hover:text-white"><X className="h-4 w-4" aria-hidden />Clear</Link>
        )}
      </div>
      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <p className="text-sm text-white/65"><span className="font-semibold tabular-nums text-white">{count}</span> product{count === 1 ? "" : "s"}</p>
        <select aria-label="Sort products" value={current.sort} onChange={(e) => go({ sort: e.target.value === "featured" ? undefined : e.target.value })} className={sel}>
          <option value="featured">Featured</option>
          <option value="newest">Newest</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
      </div>
    </div>
  );
}
