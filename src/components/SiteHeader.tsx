"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { CartButton } from "./shop/CartDrawer";
import { Label } from "./Label";

type Item = { href: string; label: string; text?: string };
type Mega = { key: string; label: string; href: string; tone: "academy" | "shop"; items: Item[]; feature: { href: string; title: string; kicker: string; image: string } };

const ACADEMY: Mega = {
  key: "academy", label: "Academy", href: "/academy", tone: "academy",
  items: [
    { href: "/academy", label: "About the Academy", text: "Our story and philosophy" },
    { href: "/academy/programmes", label: "Programmes", text: "Kindergarten to Under-15" },
    { href: "/academy/achievements", label: "Achievements", text: "Trophies and milestones" },
    { href: "/academy/2034-world-cup-project", label: "2034 World Cup Project", text: "Our long-term vision" },
    { href: "/academy/gallery", label: "Gallery", text: "Training, matches and tours" },
    { href: "/academy/register", label: "Register a player", text: "Enquire about joining" },
  ],
  feature: { href: "/academy/register", kicker: "Join us", title: "Register your child for the Academy", image: "/images/academy/training-running.jpg" },
};
const SHOP: Mega = {
  key: "shop", label: "Shop", href: "/shop", tone: "shop",
  items: [
    { href: "/shop", label: "Shop home", text: "Offers and top picks" },
    { href: "/shop/all", label: "All products", text: "Browse and filter everything" },
    { href: "/shop/jerseys-and-team-kits", label: "Jerseys & Team Kits" },
    { href: "/shop/football-boots", label: "Football Boots" },
    { href: "/shop/footballs-and-training-equipment", label: "Footballs & Training Gear" },
    { href: "/shop/basketball", label: "Basketball" },
    { href: "/shop/tennis", label: "Tennis" },
    { href: "/shop/jadel-academy-merchandise", label: "JADEL Merchandise" },
    { href: "/showroom/custom-team-kits", label: "Custom Team Kits" },
    { href: "/showroom/bulk-orders", label: "Bulk & School Orders" },
  ],
  feature: { href: "/shop", kicker: "JADEL FA Sports", title: "Delivery in Harare, order on WhatsApp", image: "/images/shop/storefront.jpg" },
};
const LINKS: Item[] = [{ href: "/academy/achievements", label: "Trophies" }, { href: "/news", label: "News" }, { href: "/about", label: "About" }, { href: "/contact", label: "Contact" }];

function MegaPanel({ m, onClose }: { m: Mega; onClose: () => void }) {
  const accent = m.tone === "academy" ? "text-ac-yellow" : "text-[#ff6b72]";
  return (
    <div className="absolute inset-x-0 top-full border-t border-white/10 bg-ink text-white">
      <div className="container-x grid gap-8 py-8 lg:grid-cols-[1fr_360px]">
        <ul className="grid content-start gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
          {m.items.map((i) => (
            <li key={i.href}>
              <Link href={i.href} onClick={onClose} className="group block rounded-xl px-3 py-3 hover:bg-white/5">
                <span className="block text-[15px] font-semibold">{i.label}</span>
                {i.text && <span className="mt-0.5 block text-sm text-white/55">{i.text}</span>}
              </Link>
            </li>
          ))}
        </ul>
        <Link href={m.feature.href} onClick={onClose} className="group relative isolate flex min-h-52 flex-col justify-end overflow-hidden rounded-2xl bg-sr-navy p-5">
          <Image src={m.feature.image} alt="" fill sizes="360px" className="-z-10 object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 to-transparent" />
          <span className={`text-sm font-medium ${accent}`}>{m.feature.kicker}</span>
          <span className="ac-display mt-1 text-3xl leading-none">{m.feature.title}</span>
        </Link>
      </div>
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => { setOpen(false); setMega(null); }, [pathname]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setMega(null); setOpen(false); } };
    const s = () => setScrolled(window.scrollY > 24);
    window.addEventListener("keydown", k); window.addEventListener("scroll", s, { passive: true }); s();
    return () => { window.removeEventListener("keydown", k); window.removeEventListener("scroll", s); };
  }, []);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; }, [open]);
  useEffect(() => {
    const o = () => setOpen(true);
    window.addEventListener("jadel:menu", o);
    return () => window.removeEventListener("jadel:menu", o);
  }, []);

  const active = (h: string) => pathname === h || (h !== "/" && pathname.startsWith(h));
  const overlay = !scrolled && !mega && !open;
  const link = "inline-flex h-16 items-center gap-1 px-3 text-[15px] font-medium text-white/80 transition-colors hover:text-white";

  return (
    <header className={`sticky top-0 z-50 transition-colors duration-200 ${overlay ? "bg-transparent" : "bg-ink/80 backdrop-blur-md"}`} onMouseLeave={() => setMega(null)}>
      <div className="relative text-white">
        <div className="container-x flex h-16 items-center justify-between gap-4">
          <Link href="/" aria-label="JADEL home" className="ac-display text-[1.75rem] leading-none" onMouseEnter={() => setMega(null)}>JADEL</Link>

          <nav aria-label="Main" className="hidden items-center xl:flex">
            <button type="button" className={`${link} ${active("/academy") ? "text-white" : ""}`} aria-expanded={mega === "academy"} onMouseEnter={() => setMega("academy")} onClick={() => setMega(mega === "academy" ? null : "academy")}>
              Academy <ChevronDown className="h-4 w-4 opacity-60" aria-hidden />
            </button>
            <button type="button" className={`${link} ${active("/shop") || active("/showroom") ? "text-white" : ""}`} aria-expanded={mega === "shop"} onMouseEnter={() => setMega("shop")} onClick={() => setMega(mega === "shop" ? null : "shop")}>
              Shop <ChevronDown className="h-4 w-4 opacity-60" aria-hidden />
            </button>
            {LINKS.map((l) => <Link key={l.href} href={l.href} className={`${link} ${active(l.href) ? "text-white" : ""}`} onMouseEnter={() => setMega(null)}>{l.label}</Link>)}
          </nav>

          <div className="flex items-center gap-1">
            <Link href="/shop" aria-label="Search the shop" className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10"><Search className="h-[18px] w-[18px]" /></Link>
            <CartButton className="hidden md:grid" />
            <Link href="/login" className="ml-3 hidden text-[15px] font-medium text-white/80 transition-colors hover:text-white md:inline">Log in</Link>
            <button type="button" className="-mr-2 hidden h-10 w-10 place-items-center rounded-full hover:bg-white/10 md:grid xl:hidden" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
        {mega && <MegaPanel m={mega === "academy" ? ACADEMY : SHOP} onClose={() => setMega(null)} />}
      </div>

      {open && (
        <div className="fixed inset-0 z-[80] overflow-y-auto bg-ink pb-safe text-white" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="container-x flex h-16 items-center justify-between">
            <span className="ac-display text-3xl">JADEL</span>
            <button type="button" aria-label="Close menu" className="-mr-2 grid h-10 w-10 place-items-center rounded-full hover:bg-white/10" onClick={() => setOpen(false)}><X className="h-6 w-6" /></button>
          </div>
          <div className="container-x grid gap-8 pb-12 pt-4">
            {[ACADEMY, SHOP].map((m) => (
              <section key={m.key}>
                <Label tone={m.tone === "academy" ? "academy" : "shop"} dark>{m.tone === "academy" ? "JADEL Football Academy" : "JADEL FA Sports"}</Label>
                <ul className="mt-3 grid">
                  {m.items.map((i) => <li key={i.href}><Link href={i.href} className="block py-2.5 text-lg font-medium">{i.label}</Link></li>)}
                </ul>
              </section>
            ))}
            <ul className="grid gap-0.5 border-t border-white/10 pt-6">
              {[{ href: "/", label: "Home" }, ...LINKS, { href: "/locations", label: "Locations" }, { href: "/login", label: "Log in" }].map((l) => <li key={l.href}><Link href={l.href} className="block py-2.5 text-lg font-medium text-white/80">{l.label}</Link></li>)}
            </ul>
          </div>
        </div>
      )}
    </header>
  );
}
