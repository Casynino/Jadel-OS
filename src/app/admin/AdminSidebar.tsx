"use client";
// The admin's way around, built like an app.
//  Computer: a floating panel that folds to a rail of icons (remembered on this device).
//  Phone and iPad: a top bar with menu, back and forward; a slide-in menu; and a tab bar along the bottom.
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Award, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, GraduationCap, Globe, Image as ImageIcon, Inbox, LayoutGrid, LogOut, MapPin, Menu, Newspaper, Package, Receipt, Search, Settings, ShoppingBag, ShoppingCart, SlidersHorizontal, Users, Wallet, X } from "lucide-react";

const ICONS = { home: LayoutGrid, products: Package, orders: ShoppingBag, finance: Wallet, expenses: Receipt, news: Newspaper, gallery: ImageIcon, trophies: Award, branches: MapPin, enquiries: Inbox, settings: Settings, users: Users, site: ExternalLink };
const GROUP_ICONS = { selling: ShoppingCart, money: Wallet, academy: GraduationCap, website: Globe, settings: SlidersHorizontal };
export type NavItem = { href: string; label: string; icon: keyof typeof ICONS; badge?: number };
export type NavGroup = { title: string; icon?: keyof typeof GROUP_ICONS; items: NavItem[] };

type Props = { groups: NavGroup[]; tabs: NavItem[]; user: { name: string; role: string }; logout: () => Promise<void>; today: string };

export function AdminSidebar({ groups, tabs, user, logout, today }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [rail, setRail] = useState(false);
  const [folds, setFolds] = useState<Record<string, boolean>>({});   // what the person opened or shut
  const tab = useSearchParams().get("tab");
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
  const active = (h: string) => {
    const [path, query] = h.split("?tab=");
    if (path === "/") return false;   // the link out to the website is never "the page you are on"
    if (path === "/admin") return pathname === "/admin";
    if (query) return pathname === path && tab === query;
    if (path === "/admin/finance") return pathname === path && tab !== "expenses";
    return pathname.startsWith(path);
  };

  const link = (i: NavItem, o: { icons?: boolean; sheet?: boolean }) => {
    const Icon = ICONS[i.icon];
    const on = active(i.href);
    const cls = `relative flex h-10 items-center rounded-lg text-sm transition-colors ${o.icons ? "justify-center" : "gap-3 px-3"} ${on ? "font-semibold text-white" : "text-white/60 hover:bg-white/[0.05] hover:text-white"}`;
    const body = (
      <>
        {on && <span aria-hidden className="absolute -left-1 bottom-2 top-2 w-[3px] rounded-full bg-ac-yellow" />}
        <Icon className={`h-[17px] w-[17px] shrink-0 ${on ? "text-ac-yellow" : "text-white/45"}`} aria-hidden />
        {!o.icons && <span className="flex-1 truncate">{i.label}</span>}
        {!!i.badge && <span className={o.icons ? "absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-sr-red" : "min-w-5 rounded-full bg-sr-red px-1.5 text-center text-[11px] font-semibold leading-5 tabular-nums text-white"}>{o.icons ? "" : i.badge}</span>}
      </>
    );
    const name = o.icons ? { title: i.label, "aria-label": i.label } : {};
    if (i.icon === "site") return <a href={i.href} target="_blank" rel="noopener" className={cls} {...name}>{body}</a>;
    return <Link href={i.href} replace={o.sheet} onClick={() => o.sheet && on && closeMenu()} aria-current={on ? "page" : undefined} className={cls} {...name}>{body}</Link>;
  };

  const heading = (text: string) => <p className="mb-1 mt-4 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">{text}</p>;

  const panel = (mode: "desk" | "sheet") => {
    const icons = mode === "desk" && rail;
    const sheet = mode === "sheet";
    return (
      <div className={`flex h-full flex-col bg-gradient-to-b from-white/[0.045] via-white/[0.02] to-[#1e4fd8]/[0.17] py-3 ring-1 ring-white/[0.1] backdrop-blur-xl ${icons ? "rounded-full px-2.5" : "rounded-[30px] px-3"}`}>
        {icons ? (
          <button type="button" aria-label="Search pages" title="Search pages" onClick={() => { fold(false); setTimeout(() => input.current?.focus(), 60); }} className="mt-1 grid h-10 shrink-0 place-items-center border-b border-white/10 text-white/55 hover:text-white"><Search className="h-[17px] w-[17px]" /></button>
        ) : (
          <div className="flex shrink-0 items-center gap-1">
            <label className="relative block min-w-0 flex-1 border-b border-white/10">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" aria-hidden />
              <input ref={sheet ? undefined : input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pages" aria-label="Search admin pages"
                className="!h-11 w-full !rounded-none !border-0 !bg-transparent pl-10 pr-10 text-sm text-white placeholder:text-white/45 focus:outline-none" />
              {!sheet && !q && <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-sans text-[11px] font-medium text-white/35">⌘K</kbd>}
            </label>
            {sheet && <button type="button" aria-label="Close menu" onClick={closeMenu} className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-white/10"><X className="h-5 w-5" /></button>}
          </div>
        )}
        <nav aria-label="Admin" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 [scrollbar-width:none]">
          {shown.map((g, n) => {
            if (!g.icon) return (
              <div key={g.title}>
                {!icons && heading(g.title)}
                <ul className={`grid gap-0.5 ${icons ? "mt-2" : ""}`}>{g.items.map((i) => <li key={i.href}>{link(i, { icons, sheet })}</li>)}</ul>
              </div>
            );
            if (icons) return <ul key={g.title} className="mt-1.5 grid gap-0.5 border-t border-white/10 pt-1.5">{g.items.filter((i) => i.icon !== "expenses").map((i) => <li key={i.href}>{link(i, { icons, sheet })}</li>)}</ul>;
            const Head = GROUP_ICONS[g.icon];
            const here = g.items.some((i) => active(i.href));
            // open when it holds the page you are on (Selling also on Home), unless you chose otherwise
            const openNow = !!q || (folds[g.title] ?? (here || (g.icon === "selling" && pathname === "/admin")));
            const first = shown.findIndex((x) => x.icon) === n;
            return (
              <div key={g.title}>
                {first && heading("Workspace")}
                <button type="button" aria-expanded={openNow} onClick={() => setFolds((f) => ({ ...f, [g.title]: !openNow }))}
                  className={`flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium hover:bg-white/[0.05] ${here ? "text-white" : "text-white/70"}`}>
                  <Head className="h-[17px] w-[17px] text-white/50" aria-hidden /><span className="flex-1 text-left">{g.title}</span>
                  {!openNow && g.items.some((i) => i.badge) && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-sr-red" />}
                  <ChevronDown className={`h-4 w-4 text-white/35 transition-transform ${openNow ? "rotate-180" : ""}`} aria-hidden />
                </button>
                {openNow && (
                  <ul className="mb-1 ml-5 grid gap-0.5">
                    {g.items.map((i, k) => (
                      // the tree: a line down the group with a rounded branch to each page
                      <li key={i.href} className="relative pl-4">
                        <span aria-hidden className="absolute left-0 top-0 h-5 w-3 rounded-bl-[10px] border-b border-l border-white/[0.14]" />
                        {k < g.items.length - 1 && <span aria-hidden className="absolute -bottom-0.5 left-0 top-0 border-l border-white/[0.14]" />}
                        {link(i, { sheet })}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>
        <div className="mt-2 shrink-0 border-t border-white/10 pt-2">
          {!icons && (
            user.role === "ADMIN"
              ? <Link href="/admin/users" replace={sheet} className="flex h-10 items-center justify-between gap-2 rounded-lg px-4 text-sm font-semibold hover:bg-white/[0.05]"><span className="truncate">{user.name}</span><ChevronRight className="h-4 w-4 shrink-0 text-white/35" aria-hidden /></Link>
              : <p className="truncate px-4 py-2 text-sm font-semibold">{user.name}</p>
          )}
          <form action={logout}><button title="Sign out" className={`flex h-10 w-full items-center rounded-lg text-sm font-medium text-[#ff8a8f] hover:bg-white/[0.05] ${icons ? "justify-center" : "gap-3 px-4"}`}><LogOut className="h-[17px] w-[17px]" aria-hidden />{icons ? <span className="sr-only">Sign out</span> : "Sign out"}</button></form>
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
      <aside className={`sticky top-3 hidden h-[calc(100dvh-24px)] shrink-0 transition-[width] duration-200 lg:block print:!hidden ${rail ? "w-[68px]" : "w-60"}`}>
        {panel("desk")}
        <button type="button" onClick={() => fold(!rail)} aria-label={rail ? "Open the sidebar" : "Fold the sidebar"} className="absolute -right-3.5 top-6 z-10 grid h-7 w-7 place-items-center rounded-full bg-[#1a2338] text-white/75 ring-1 ring-white/15 hover:text-white">
          {rail ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </aside>

      {open && (
        <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button aria-label="Close menu" className="absolute inset-0 bg-black/75" onClick={closeMenu} />
          <div className="drawer-in absolute bottom-[calc(0.75rem+env(safe-area-inset-bottom))] left-3 top-[calc(0.75rem+env(safe-area-inset-top))] w-[min(16rem,76vw)] rounded-[30px] bg-[#0d1424]">{panel("sheet")}</div>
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
