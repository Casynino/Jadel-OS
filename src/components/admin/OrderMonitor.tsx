"use client";
// Every order on one screen: the cards count and filter, search finds, a row opens to its whole story.
import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronDown, MapPin, MessageCircle, Phone, Search, X } from "lucide-react";
import { BUCKET_COLOR } from "@/lib/order-flow";

export type MonitorRow = {
  id: string; ref: string; customer: string; phone: string; placed: string; total: string; payment: string;
  bucket: keyof typeof BUCKET_COLOR; state: string; method: string; search: string;
  items: { text: string; total: string }[]; wa: string | null;
  panel: React.ReactNode; // tracker and actions, rendered on the server
  bar: React.ReactNode;
};

const FILTERS = [
  ["new", "New"], ["paid", "Payment approved"], ["packing", "Packaging & ready"], ["transit", "In transit"], ["done", "Completed"], ["issue", "Issues"], ["cancelled", "Cancelled"],
] as const;

export function OrderMonitor({ rows, initial, open: first }: { rows: MonitorRow[]; initial?: string; open?: string }) {
  const [filter, setFilter] = useState(FILTERS.some(([k]) => k === initial) ? initial! : "all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(first ?? null);
  const counts = useMemo(() => rows.reduce<Record<string, number>>((a, r) => ((a[r.bucket] = (a[r.bucket] ?? 0) + 1), a), {}), [rows]);
  const shown = rows.filter((r) => (filter === "all" || r.bucket === filter) && r.search.includes(q.trim().toLowerCase()));

  return (
    <>
      <div className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 2xl:grid-cols-7">
        {FILTERS.map(([k, label]) => (
          <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(filter === k ? "all" : k)}
            className={`rounded-2xl p-3 text-left ring-1 sm:p-4 transition-colors ${filter === k ? "bg-[#12295f] ring-ac-yellow/70" : "bg-[#0d2054]/55 ring-[#8fb0ff]/[0.16] hover:bg-[#12295f]/70"}`}>
            <span className="flex items-center justify-between">
              <span className="text-2xl font-semibold tabular-nums leading-none sm:text-3xl">{counts[k] ?? 0}</span>
              <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: BUCKET_COLOR[k] }} />
            </span>
            <span className="mt-2 block text-xs leading-snug text-white/60 sm:text-[13px]">{label}</span>
          </button>
        ))}
      </div>

      <div className="relative mb-4">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search order number, name or phone" aria-label="Search orders" className="h-12 w-full rounded-xl border border-line pl-11 pr-11 text-[15px]" />
        {q && <button type="button" aria-label="Clear search" onClick={() => setQ("")} className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg hover:bg-white/10"><X className="h-4 w-4" /></button>}
      </div>

      {shown.length === 0 && <p className="rounded-2xl bg-white/[0.035] p-10 text-center text-sm text-white/60 ring-1 ring-white/10">{rows.length ? "No orders match." : "No orders yet. Website orders appear here as soon as they are placed."}</p>}
      <ul className="grid gap-3">
        {shown.map((r) => {
          const on = open === r.id;
          return (
            <li key={r.id} className="overflow-hidden rounded-2xl bg-[#0d2054]/55 ring-1 ring-[#8fb0ff]/[0.16]">
              <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : r.id)} className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 p-4 text-left hover:bg-white/[0.04] sm:px-5">
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="text-base font-semibold">{r.customer}</span>
                    <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ color: BUCKET_COLOR[r.bucket], background: `${BUCKET_COLOR[r.bucket]}1f` }}>{r.state}</span>
                  </span>
                  <span className="mt-1 block text-[13px] text-white/55"><span className="tabular-nums">{r.ref}</span> · {r.placed} · {r.method}</span>
                </span>
                <span className="flex items-center gap-3">
                  <span className="text-right">
                    <span className="block text-base font-semibold tabular-nums">{r.total}</span>
                    <span className={`block text-xs ${r.payment === "Paid" ? "text-emerald-300" : r.payment === "Unpaid" ? "text-amber-300" : "text-white/50"}`}>{r.payment}</span>
                  </span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-white/45 transition-transform ${on ? "rotate-180" : ""}`} aria-hidden />
                </span>
                <span className="col-span-2">{r.bar}</span>
              </button>
              {on && (
                <div className="grid gap-4 border-t border-white/10 p-4 sm:p-5 lg:grid-cols-[1fr_1.9fr]">
                  <div className="grid content-start gap-4">
                    <div className="rounded-xl bg-white/[0.03] p-4 text-sm ring-1 ring-white/10">
                      <p className="font-semibold">Items</p>
                      <ul className="mt-2 grid gap-1.5">{r.items.map((i, n) => <li key={n} className="flex justify-between gap-3"><span className="text-white/75">{i.text}</span><span className="shrink-0 tabular-nums">{i.total}</span></li>)}</ul>
                    </div>
                    <div className="rounded-xl bg-white/[0.03] p-4 text-sm ring-1 ring-white/10">
                      <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-white/45" aria-hidden /><a href={`tel:${r.phone.replace(/\s/g, "")}`} className="hover:underline">{r.phone}</a></p>
                      <p className="mt-2 flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white/45" aria-hidden />{r.method}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {r.wa && <a href={r.wa} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#1f9d55] px-3.5 font-semibold text-white"><MessageCircle className="h-4 w-4" aria-hidden />WhatsApp</a>}
                        <Link href={`/admin/orders/${r.id}`} className="inline-flex min-h-10 items-center rounded-lg px-3.5 font-semibold ring-1 ring-white/15 hover:bg-white/10">Full order</Link>
                      </div>
                    </div>
                  </div>
                  {r.panel}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
