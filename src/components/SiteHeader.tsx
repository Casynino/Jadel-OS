"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";

type Item = { href: string; label: string };
type Group = { label: string; href: string; tone: "academy" | "showroom"; items: Item[] };

const GROUPS: Group[] = [
  {
    label: "Football Academy", href: "/academy", tone: "academy",
    items: [
      { href: "/academy", label: "About the Academy" },
      { href: "/academy/programmes", label: "Academy Programmes" },
      { href: "/academy/achievements", label: "Achievements" },
      { href: "/academy/2034-world-cup-project", label: "The 2034 World Cup Project" },
      { href: "/academy/gallery", label: "Academy Gallery" },
      { href: "/academy/register", label: "Register / Enquire" },
    ],
  },
  {
    label: "JADEL Showroom", href: "/showroom", tone: "showroom",
    items: [
      { href: "/showroom", label: "About the Showroom" },
      { href: "/showroom/catalogue", label: "Product Catalogue" },
      { href: "/showroom/custom-team-kits", label: "Custom Team Kits" },
      { href: "/showroom/bulk-orders", label: "Bulk & Institutional Orders" },
      { href: "/showroom/gallery", label: "Showroom Gallery" },
    ],
  },
];
const LINKS: Item[] = [
  { href: "/about", label: "About JADEL" },
  { href: "/locations", label: "Locations" },
  { href: "/news", label: "News & Media" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);

  useEffect(() => { setOpen(false); setMenu(null); }, [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(null); setOpen(false); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2" aria-label="JADEL home">
          <span className="text-[1.35rem] font-extrabold tracking-[-0.045em] text-ink">JADEL</span>
          <span className="hidden text-xs font-medium text-muted sm:inline">Academy · Showroom</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-0.5 whitespace-nowrap xl:flex">
          <Link href="/" className={`rounded-md px-3 py-2 text-sm font-medium ${active("/") ? "text-ink" : "text-muted hover:text-ink"}`}>Home</Link>
          {GROUPS.map((g) => (
            <div key={g.label} className="relative" onMouseLeave={() => setMenu(null)}>
              <button
                type="button"
                aria-expanded={menu === g.label}
                onClick={() => setMenu(menu === g.label ? null : g.label)}
                onMouseEnter={() => setMenu(g.label)}
                className={`inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium ${active(g.href) ? "text-ink" : "text-muted hover:text-ink"}`}
              >
                <span className={`h-2 w-2 rounded-full ${g.tone === "academy" ? "bg-ac-yellow ring-2 ring-ac-navy" : "bg-sr-red"}`} aria-hidden />
                {g.label}
                <ChevronDown className="h-3.5 w-3.5" aria-hidden />
              </button>
              {menu === g.label && (
                <div className="absolute left-0 top-full w-64 pt-2">
                  <ul className={`rounded-lg border bg-white p-1.5 shadow-lg ${g.tone === "academy" ? "border-ac-navy/15" : "border-sr-navy/15"}`}>
                    {g.items.map((i) => (
                      <li key={i.href}>
                        <Link href={i.href} className="block rounded-md px-3 py-2 text-sm text-ink hover:bg-paper">{i.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`rounded-md px-3 py-2 text-sm font-medium ${active(l.href) ? "text-ink" : "text-muted hover:text-ink"}`}>{l.label}</Link>
          ))}
        </nav>

        <button type="button" className="-mr-2 rounded-md p-2 xl:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <nav aria-label="Mobile" className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-white xl:hidden">
          <div className="container-x grid gap-6 py-6">
            <Link href="/" className="text-base font-semibold">Home</Link>
            {GROUPS.map((g) => (
              <div key={g.label}>
                <p className={`mb-2 text-xs font-bold uppercase tracking-wider ${g.tone === "academy" ? "text-ac-navy" : "text-sr-red"}`}>{g.label}</p>
                <ul className="grid gap-1 border-l-2 pl-3" style={{ borderColor: g.tone === "academy" ? "var(--color-ac-yellow)" : "var(--color-sr-red)" }}>
                  {g.items.map((i) => (<li key={i.href}><Link href={i.href} className="block py-1.5 text-[0.95rem]">{i.label}</Link></li>))}
                </ul>
              </div>
            ))}
            <ul className="grid gap-1 border-t border-line pt-4">
              {LINKS.map((l) => (<li key={l.href}><Link href={l.href} className="block py-1.5 text-base font-medium">{l.label}</Link></li>))}
            </ul>
          </div>
        </nav>
      )}
    </header>
  );
}
