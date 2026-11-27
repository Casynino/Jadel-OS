"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";

type Opt = { slug: string; name: string; count: number; group: string };
type Props = {
  basePath: string; categories: Opt[]; sizes: string[]; fixedCategory?: boolean;
  current: { c: string[]; size?: string; min?: number; max?: number; stock: boolean; sort: string; q?: string; sale?: boolean };
};

function toQuery(form: HTMLFormElement) {
  const fd = new FormData(form);
  const q = new URLSearchParams();
  const cats = fd.getAll("c").map(String);
  if (cats.length) q.set("c", cats.join(","));
  for (const k of ["size", "min", "max", "sort", "q"]) { const v = String(fd.get(k) ?? "").trim(); if (v && !(k === "sort" && v === "featured")) q.set(k, v); }
  if (fd.get("stock")) q.set("stock", "1");
  if (fd.get("sale")) q.set("sale", "1");
  return q.toString();
}

function Fields({ p }: { p: Props }) {
  const groups = [...new Set(p.categories.map((c) => c.group))];
  const box = "h-4 w-4 shrink-0 rounded accent-[#d52b32]";
  return (
    <div className="grid gap-7">
      {p.current.q && <input type="hidden" name="q" value={p.current.q} />}
      {!p.fixedCategory && groups.map((g) => (
        <fieldset key={g}>
          <legend className="mb-2 text-sm font-semibold">{g}</legend>
          <div className="grid gap-1">
            {p.categories.filter((c) => c.group === g).map((c) => (
              <label key={c.slug} className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-1 text-sm text-white/80 hover:text-white">
                <input type="checkbox" name="c" value={c.slug} defaultChecked={p.current.c.includes(c.slug)} className={box} />
                <span className="flex-1">{c.name}</span>
                <span className="tabular-nums text-white/40">{c.count}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {p.sizes.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Size</legend>
          <div className="flex flex-wrap gap-1.5">
            {["", ...p.sizes].map((s) => (
              <label key={s || "any"} className="cursor-pointer">
                <input type="radio" name="size" value={s} defaultChecked={(p.current.size ?? "") === s} className="peer sr-only" />
                <span className="inline-flex h-9 min-w-10 items-center justify-center rounded-lg px-2.5 text-sm ring-1 ring-white/15 peer-checked:bg-white peer-checked:text-ink peer-focus-visible:ring-white">{s || "Any"}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Price</legend>
        <div className="flex items-center gap-2">
          <input name="min" inputMode="numeric" placeholder="Min" defaultValue={p.current.min ?? ""} aria-label="Minimum price" className="h-10 w-full rounded-lg border px-3 text-sm" />
          <span className="text-white/40">–</span>
          <input name="max" inputMode="numeric" placeholder="Max" defaultValue={p.current.max ?? ""} aria-label="Maximum price" className="h-10 w-full rounded-lg border px-3 text-sm" />
        </div>
      </fieldset>
      <div className="grid gap-2">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm">
          <input type="checkbox" name="sale" value="1" defaultChecked={p.current.sale} className={box} /> On sale
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm">
          <input type="checkbox" name="stock" value="1" defaultChecked={p.current.stock} className={box} /> In stock only
        </label>
      </div>
      <input type="hidden" name="sort" value={p.current.sort} />
    </div>
  );
}

export function FilterPanel(p: Props) {
  const router = useRouter();
  const ref = useRef<HTMLFormElement>(null);
  const go = () => ref.current && router.push(`${p.basePath}${toQuery(ref.current) ? `?${toQuery(ref.current)}` : ""}`, { scroll: false });
  return (
    <form ref={ref} onChange={(e) => { const n = (e.target as EventTarget as HTMLInputElement).name; if (n !== "min" && n !== "max") go(); }} onSubmit={(e) => { e.preventDefault(); go(); }}>
      <Fields p={p} />
      <button className="btn btn-ghost btn-sm mt-6 w-full">Apply price</button>
    </form>
  );
}

export function FilterSheet(p: Props & { active: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLFormElement>(null);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn btn-ghost btn-sm lg:hidden">
        <SlidersHorizontal className="h-4 w-4" aria-hidden /> Filters{p.active > 0 && <span className="tabular-nums text-white/60">({p.active})</span>}
      </button>
      {open && (
        <div className="fixed inset-0 z-[95] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <button aria-label="Close filters" className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <form ref={ref} onSubmit={(e) => { e.preventDefault(); const q = toQuery(ref.current!); setOpen(false); router.push(`${p.basePath}${q ? `?${q}` : ""}`, { scroll: false }); }}
            className="absolute inset-x-0 bottom-0 flex max-h-[85dvh] flex-col rounded-t-[24px] bg-[#0b1220] text-white ring-1 ring-white/10">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <p className="text-lg font-semibold">Filters</p>
              <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10"><X className="h-5 w-5" /></button>
            </div>
            <div className="overflow-y-auto px-5 py-5"><Fields p={p} /></div>
            <div className="flex gap-3 border-t border-white/10 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              <button type="button" onClick={() => { setOpen(false); router.push(p.basePath, { scroll: false }); }} className="btn btn-ghost flex-1">Clear</button>
              <button className="btn btn-shop flex-[2]">Show results</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

export function SortSelect({ basePath, query, sort }: { basePath: string; query: string; sort: string }) {
  const router = useRouter();
  return (
    <label className="flex items-center gap-2 text-sm text-white/70">
      <span className="hidden sm:inline">Sort</span>
      <select value={sort} aria-label="Sort products" className="h-10 rounded-lg border px-3 text-sm"
        onChange={(e) => { const q = new URLSearchParams(query); if (e.target.value === "featured") q.delete("sort"); else q.set("sort", e.target.value); router.push(`${basePath}${q.size ? `?${q}` : ""}`, { scroll: false }); }}>
        <option value="featured">Featured</option>
        <option value="newest">Newest</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
      </select>
    </label>
  );
}
