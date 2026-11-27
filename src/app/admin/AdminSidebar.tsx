"use client";
// The admin's way around, built like an app.
//  Computer: a floating panel that folds to a rail of icons (remembered on this device).
//  Phone and iPad: a top bar with menu, back and forward; a slide-in menu; and a tab bar along the bottom.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Award, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, GraduationCap, Globe, Image as ImageIcon, Inbox, LayoutGrid, LogOut, MapPin, Menu, Newspaper, Package, Search, Settings, ShoppingBag, SlidersHorizontal, Store, Users, Wallet, X } from "lucide-react";

const ICONS = { home: LayoutGrid, products: Package, orders: ShoppingBag, finance: Wallet, news: Newspaper, gallery: ImageIcon, trophies: Award, branches: MapPin, enquiries: Inbox, settings: Settings, users: Users };
const GROUP_ICONS = { shop: Store, academy: GraduationCap, website: Globe, settings: SlidersHorizontal };
export type NavItem = { href: string; label: string; icon: keyof typeof ICONS; badge?: number };
export type NavGroup = { title: string; icon?: keyof typeof GROUP_ICONS; items: NavItem[] };

type Props = { groups: NavGroup[]; tabs: NavItem[]; user: { name: string; role: string }; logout: () => Promise<void>; today: string };

export function AdminSidebar({ groups, tabs, user, logout, today }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [rail, setRail] = useState(false);
  const [shut, setShut] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const drawerEntry = useRef(false);

  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem("jadel-admin-rail"); } catch { /* private window */ }
    setRail(saved ? saved === "1" : window.innerWidth < 1280);
  }, []);
  const fold = (v: boolean) => { setRail(v); try { localStorage.setItem("jadel-admin-rail", v ? "1" : "0"); } catch { /* private window */ } };

  // The phone's own Back button closes the menu instead of leaving the page.
  const openMenu = () => { setOpen(true); window.history.pushState({ ...window.history.state, menu: true }, ""); drawerEntry.current = true; };
  const closeMenu = () => { setOpen(false); if (drawerEntry.current) { drawerEntry.current = false; window.history.back(); } };
  useEffect(() => {
    const pop = () => { drawerEntry.current = false; setOpen(false); };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  useEffect(() => { drawerEntry.current = false; setOpen(false); setQ(""); }, [pathname]);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setRail(false); setTimeout(() => input.current?.focus(), 60); }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const shown = useMemo(() => groups.map((g) => ({ ...g, items: g.items.filter((i) => i.label.toLowerCase().includes(q.trim().toLowerCase())) })).filter((g) => g.items.length), [groups, q]);
  const active = (h: string) => (h === "/admin" ? pathname === "/admin" : pathname.startsWith(h));

  const link = (i: NavItem, o: { child?: boolean; icons?: boolean; sheet?: boolean }) => {
    const Icon = ICONS[i.icon];
    const on = active(i.href);
    return (
      <Link href={i.href} replace={o.sheet} onClick={() => o.sheet && on && closeMenu()} aria-current={on ? "page" : undefined} title={o.icons ? i.label : undefined} aria-label={o.icons ? i.label : undefined}
        className={`relative flex h-11 items-center rounded-xl text-sm transition-colors ${o.icons ? "justify-center" : "gap-3 px-3"} ${on ? "bg-white/[0.09] font-semibold text-white" : "text-white/70 hover:bg-white/[0.06] hover:text-white"}`}>
        {on && <span aria-hidden className="absolute bottom-2.5 left-0 top-2.5 w-[3px] rounded-full bg-ac-yellow" />}
        <Icon className={`h-[18px] w-[18px] shrink-0 ${on ? "text-ac-yellow" : ""}`} aria-hidden />
        {!o.icons && <span className="flex-1 truncate">{i.label}</span>}
        {!!i.badge && <span className={o.icons ? "absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-sr-red" : "rounded-full bg-sr-red px-1.5 text-[11px] font-semibold leading-5 tabular-nums text-white"}>{o.icons ? "" : i.badge}</span>}
      </Link>
    );
  };

  const panel = (mode: "desk" | "sheet") => {
    const icons = mode === "desk" && rail;
    const sheet = mode === "sheet";
    return (
      <div className="flex h-full flex-col rounded-[26px] bg-gradient-to-b from-white/[0.05] via-white/[0.025] to-[#1e4fd8]/[0.16] p-3 ring-1 ring-white/10 backdrop-blur-xl">
        <div className={`flex h-11 shrink-0 items-center ${icons ? "justify-center" : "justify-between px-2"}`}>
          <Link href="/admin" replace={sheet} className="ac-display leading-none">{icons ? <span className="text-2xl">J</span> : <span className="text-[1.75rem]">JADEL <span className="font-sans text-[11px] font-medium normal-case text-white/45">Admin</span></span>}</Link>
          {sheet && <button type="button" aria-label="Close menu" onClick={closeMenu} className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10"><X className="h-5 w-5" /></button>}
        </div>
        {icons ? (
          <button type="button" aria-label="Search pages" title="Search pages" onClick={() => { fold(false); setTimeout(() => input.current?.focus(), 60); }} className="mt-2 grid h-11 shrink-0 place-items-center rounded-xl text-white/60 hover:bg-white/[0.06] hover:text-white"><Search className="h-[18px] w-[18px]" /></button>
        ) : (
          <label className="relative mt-2 block shrink-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" aria-hidden />
            <input ref={sheet ? undefined : input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pages" aria-label="Search admin pages"
              className="!h-11 w-full !rounded-xl !border-0 !bg-white/[0.06] pl-9 pr-3 text-sm text-white placeholder:text-white/45 focus:outline-none focus:!ring-1 focus:!ring-white/25" />
          </label>
        )}
        <nav aria-label="Admin" className="mt-2 min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none]">
          {shown.map((g, n) => {
            if (!g.icon) return <ul key={g.title} className="grid gap-0.5">{g.items.map((i) => <li key={i.href}>{link(i, { icons, sheet })}</li>)}</ul>;
            if (icons) return <ul key={g.title} className={`grid gap-0.5 ${n ? "mt-2 border-t border-white/10 pt-2" : ""}`}>{g.items.map((i) => <li key={i.href}>{link(i, { icons, sheet })}</li>)}</ul>;
            const Head = GROUP_ICONS[g.icon];
            const openNow = !!q || !shut.includes(g.title);
            return (
              <div key={g.title} className="mt-1.5">
                <button type="button" aria-expanded={openNow} onClick={() => setShut((s) => (s.includes(g.title) ? s.filter((x) => x !== g.title) : [...s, g.title]))}
                  className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-white/80 hover:bg-white/[0.05]">
                  <Head className="h-[18px] w-[18px]" aria-hidden /><span className="flex-1 text-left">{g.title}</span><ChevronDown className={`h-4 w-4 text-white/40 transition-transform ${openNow ? "rotate-180" : ""}`} aria-hidden />
                </button>
                {openNow && <ul className="ml-[1.3rem] grid gap-0.5 border-l border-white/10 pl-2">{g.items.map((i) => <li key={i.href}>{link(i, { child: true, sheet })}</li>)}</ul>}
              </div>
            );
          })}
        </nav>
        <div className="mt-2 shrink-0 border-t border-white/10 pt-2">
          {!icons && <div className="px-3 pb-1"><p className="truncate text-sm font-semibold">{user.name}</p><p className="text-xs text-white/45">{user.role === "ADMIN" ? "Administrator" : "Editor"}</p></div>}
          <a href="/" target="_blank" rel="noopener" title="Open website" className={`flex h-10 items-center rounded-xl text-sm text-white/65 hover:bg-white/[0.06] hover:text-white ${icons ? "justify-center" : "gap-3 px-3"}`}><ExternalLink className="h-[18px] w-[18px]" aria-hidden />{icons ? <span className="sr-only">Website</span> : "Website"}</a>
          <form action={logout}><button title="Sign out" className={`flex h-10 w-full items-center rounded-xl text-sm font-semibold text-[#ff8a8f] hover:bg-white/[0.06] ${icons ? "justify-center" : "gap-3 px-3"}`}><LogOut className="h-[18px] w-[18px]" aria-hidden />{icons ? <span className="sr-only">Sign out</span> : "Sign out"}</button></form>
        </div>
      </div>
    );
  };

  const arrow = "grid h-10 w-9 place-items-center rounded-xl text-white/70 active:bg-white/10";

  return (
    <>
      {/* phone and iPad: the top bar floats and stays; the page scrolls away under it */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-40 bg-gradient-to-b from-[#070c18] via-[#070c18]/85 to-transparent px-3 pb-3 pt-[calc(0.6rem+env(safe-area-inset-top))] lg:hidden print:hidden">
        <div className="pointer-events-auto flex h-12 items-center rounded-2xl bg-[#121a2c]/95 px-1 ring-1 ring-white/10">
          <button type="button" aria-label="Open menu" onClick={openMenu} className={`${arrow} w-11`}><Menu className="h-5 w-5" /></button>
          <button type="button" aria-label="Back" onClick={() => router.back()} className={arrow}><ChevronLeft className="h-5 w-5" /></button>
          <button type="button" aria-label="Forward" onClick={() => router.forward()} className={arrow}><ChevronRight className="h-5 w-5" /></button>
          <span className="min-w-0 flex-1 truncate px-2 text-center text-sm font-semibold text-white/80">{groups.flatMap((g) => g.items).find((i) => active(i.href))?.label ?? "Admin"}</span>
          <span className="shrink-0 pr-3 text-xs text-white/45">{today}</span>
        </div>
      </div>

      {/* computer */}
      <aside className={`sticky top-3 hidden h-[calc(100dvh-24px)] shrink-0 transition-[width] duration-200 lg:block print:!hidden ${rail ? "w-[76px]" : "w-60"}`}>
        {panel("desk")}
        <button type="button" onClick={() => fold(!rail)} aria-label={rail ? "Open the sidebar" : "Fold the sidebar"} className="absolute -right-3.5 top-6 z-10 grid h-7 w-7 place-items-center rounded-full bg-[#1a2338] text-white/75 ring-1 ring-white/15 hover:text-white">
          {rail ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </aside>

      {open && (
        <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button aria-label="Close menu" className="absolute inset-0 bg-black/75" onClick={closeMenu} />
          <div className="drawer-in absolute bottom-[calc(0.75rem+env(safe-area-inset-bottom))] left-3 top-[calc(0.75rem+env(safe-area-inset-top))] w-[min(17rem,78vw)] rounded-[26px] bg-[#0d1424]">{panel("sheet")}</div>
        </div>
      )}

      {/* the tab bar */}
      <nav aria-label="Main tabs" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-white/10 bg-[#0d1424]/95 pb-[max(0.25rem,env(safe-area-inset-bottom))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] backdrop-blur lg:hidden print:hidden">
        {tabs.map((t) => {
          const Icon = ICONS[t.icon];
          const on = active(t.href);
          return (
            <Link key={t.href} href={t.href} aria-current={on ? "page" : undefined} className={`relative flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium ${on ? "text-ac-yellow" : "text-white/55"}`}>
              {on && <span aria-hidden className="absolute inset-x-6 top-0 h-0.5 rounded-full bg-ac-yellow" />}
              <span className="relative"><Icon className="h-5 w-5" aria-hidden />{!!t.badge && <span className="absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-sr-red px-1 text-[10px] font-bold text-white">{t.badge > 99 ? "99+" : t.badge}</span>}</span>
              {t.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
