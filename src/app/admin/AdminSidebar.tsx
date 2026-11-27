"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Award, ExternalLink, Image as ImageIcon, Inbox, LayoutGrid, LogOut, MapPin, Menu, Newspaper, Package, Search, Settings, ShoppingBag, Users, X } from "lucide-react";

const ICONS = { home: LayoutGrid, products: Package, orders: ShoppingBag, news: Newspaper, gallery: ImageIcon, trophies: Award, branches: MapPin, enquiries: Inbox, settings: Settings, users: Users };
type Item = { href: string; label: string; icon: keyof typeof ICONS; badge?: number };
type Group = { title: string; items: Item[] };

export function AdminSidebar({ groups, user, logout }: { groups: Group[]; user: { name: string; role: string }; logout: () => Promise<void> }) {
  const pathname = usePathname();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen(true); setTimeout(() => input.current?.focus(), 50); } if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const shown = useMemo(() => groups.map((g) => ({ ...g, items: g.items.filter((i) => i.label.toLowerCase().includes(q.toLowerCase())) })).filter((g) => g.items.length), [groups, q]);
  const active = (h: string) => (h === "/admin" ? pathname === "/admin" : pathname.startsWith(h));

  const panel = (
    <div className="flex h-full flex-col rounded-[28px] bg-white/[0.035] p-3 ring-1 ring-white/10 backdrop-blur-xl">
      <div className="flex items-center justify-between px-2 pb-3 pt-2">
        <Link href="/admin" className="ac-display text-[1.6rem] leading-none">JADEL <span className="font-sans text-xs font-medium normal-case tracking-normal text-white/50">Admin</span></Link>
        <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10 lg:hidden"><X className="h-5 w-5" /></button>
      </div>
      <label className="relative mx-1 block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" aria-hidden />
        <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pages" aria-label="Search admin pages"
          className="h-10 w-full rounded-xl border-0 bg-white/[0.06] pl-9 pr-12 text-sm text-white placeholder:text-white/45 focus:outline-none focus:ring-1 focus:ring-white/30" />
        <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-white/15 px-1.5 text-[10px] text-white/50">⌘K</kbd>
      </label>
      <nav aria-label="Admin" className="mt-4 flex-1 overflow-y-auto px-1">
        {shown.map((g) => (
          <div key={g.title} className="mb-5">
            <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">{g.title}</p>
            <ul className="grid gap-0.5">
              {g.items.map((i) => {
                const Icon = ICONS[i.icon];
                const on = active(i.href);
                return (
                  <li key={i.href}>
                    <Link href={i.href} aria-current={on ? "page" : undefined}
                      className={`relative flex h-10 items-center gap-3 rounded-xl px-3 text-sm transition-colors ${on ? "bg-white/[0.08] font-medium text-white" : "text-white/70 hover:bg-white/[0.05] hover:text-white"}`}>
                      {on && <span aria-hidden className="absolute -left-1 top-2 bottom-2 w-1 rounded-full bg-sr-red" />}
                      <Icon className={`h-[18px] w-[18px] shrink-0 ${on ? "text-sr-red" : ""}`} aria-hidden />
                      <span className="flex-1">{i.label}</span>
                      {!!i.badge && <span className="rounded-full bg-sr-red px-1.5 text-[11px] font-semibold tabular-nums text-white">{i.badge}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="mt-2 rounded-2xl bg-white/[0.04] p-3 ring-1 ring-white/10">
        <p className="text-sm font-semibold">{user.name}</p>
        <p className="text-xs text-white/50">{user.role === "ADMIN" ? "Administrator" : "Editor"}</p>
        <div className="mt-3 flex items-center justify-between text-xs">
          <Link href="/" target="_blank" className="inline-flex items-center gap-1 text-white/60 hover:text-white">Website <ExternalLink className="h-3 w-3" aria-hidden /></Link>
          <form action={logout}><button className="inline-flex items-center gap-1 font-semibold text-[#ff8a8f] hover:text-white"><LogOut className="h-3.5 w-3.5" aria-hidden /> Sign out</button></form>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-white/10 bg-[#070a14]/80 px-4 backdrop-blur-md lg:hidden">
        <button type="button" aria-label="Open menu" onClick={() => setOpen(true)} className="-ml-2 grid h-10 w-10 place-items-center rounded-full hover:bg-white/10"><Menu className="h-5 w-5" /></button>
        <Link href="/admin" className="ac-display text-2xl">JADEL</Link>
        <span className="w-10" />
      </div>
      <aside className="sticky top-3 hidden h-[calc(100dvh-24px)] w-[264px] shrink-0 lg:block">{panel}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button aria-label="Close menu" className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-3 left-3 w-[min(300px,85vw)] bg-[#0b0f1c] rounded-[28px]">{panel}</div>
        </div>
      )}
    </>
  );
}
