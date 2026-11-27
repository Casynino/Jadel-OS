"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight, Menu, Search, X } from "lucide-react";
import { CartButton } from "./shop/CartDrawer";
import { Label } from "./Label";

type Item = { href: string; label: string; text?: string; image?: string };
type Mega = { key: string; label: string; href: string; tone: "academy" | "shop"; items: Item[]; feature: { href: string; title: string; kicker: string; image: string } };

const ACADEMY: Mega = {
  key: "academy", label: "Academy", href: "/academy", tone: "academy",
  items: [
    { href: "/academy", label: "About the Academy", text: "Our story and philosophy", image: "/images/academy/squad-photo-harare.jpg" },
    { href: "/academy/programmes", label: "Programmes", text: "Kindergarten to Under-15", image: "/images/academy/training-drills.jpg" },
    { href: "/academy/achievements", label: "Achievements", text: "Trophies and milestones", image: "/images/academy/stadium-team-medals.jpg" },
    { href: "/academy/2034-world-cup-project", label: "2034 World Cup Project", text: "Our long-term vision", image: "/images/academy/world-cup-project-stand.jpg" },
    { href: "/academy/gallery", label: "Gallery", text: "Training, matches and tours", image: "/images/academy/international-match-lineup.jpg" },
    { href: "/academy/register", label: "Register a player", text: "Enquire about joining", image: "/images/academy/coach-and-player.jpg" },
  ],
  feature: { href: "/academy/register", kicker: "Join us", title: "Register your child for the Academy", image: "/images/academy/training-running.jpg" },
};
const SHOP: Mega = {
  key: "shop", label: "Shop", href: "/shop", tone: "shop",
  items: [
    { href: "/shop", label: "Shop home", text: "Offers and top picks", image: "/images/stock/duffel-green.jpg" },
    { href: "/shop/all", label: "All products", text: "Browse and filter everything", image: "/images/stock/sneakers-white-orange.jpg" },
    { href: "/shop/jerseys-and-team-kits", label: "Jerseys & Team Kits", image: "/images/stock/kit-striped.jpg" },
    { href: "/shop/football-boots", label: "Football Boots", image: "/images/stock/boots-predator.jpg" },
    { href: "/shop/footballs-and-training-equipment", label: "Footballs & Training Gear", image: "/images/stock/ball-match.jpg" },
    { href: "/shop/basketball", label: "Basketball", image: "/images/stock/basketball-indoor.jpg" },
    { href: "/shop/tennis", label: "Tennis", image: "/images/stock/tennis-racket.jpg" },
    { href: "/shop/jadel-academy-merchandise", label: "JADEL Merchandise", image: "/images/stock/hoodie-white.jpg" },
    { href: "/showroom/custom-team-kits", label: "Custom Team Kits", image: "/images/stock/jersey-black-custom.jpg" },
    { href: "/showroom/bulk-orders", label: "Bulk & School Orders", image: "/images/stock/shorts-black-set.jpg" },
  ],
  feature: { href: "/shop", kicker: "JADEL FA Sports", title: "Delivery in Harare, order on WhatsApp", image: "/images/shop/storefront.jpg" },
};
const LINKS: Item[] = [{ href: "/academy/achievements", label: "Trophies" }, { href: "/news", label: "News" }, { href: "/about", label: "About" }, { href: "/contact", label: "Contact" }];

/** One menu row: a big target with a small photo (when the item has one), the name and an arrow. */
function Row({ i, onClose, compact }: { i: Item; onClose?: () => void; compact?: boolean }) {
  return (
    <Link href={i.href} onClick={onClose} className={`group flex items-center gap-3.5 rounded-xl transition-colors hover:bg-white/[0.07] focus-visible:bg-white/[0.07] ${compact ? "min-h-14 px-2 py-2" : "min-h-16 px-2.5 py-2.5"}`}>
      {i.image && (
        <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#f4f5f7] ring-1 ring-white/10">
          <Image src={i.image} alt="" fill sizes="48px" className="object-cover" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold leading-snug text-white">{i.label}</span>
        {i.text && <span className="mt-0.5 block text-sm leading-snug text-white/55">{i.text}</span>}
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-white/35 transition-[transform,color] group-hover:translate-x-0.5 group-hover:text-white" aria-hidden />
    </Link>
  );
}

function MegaPanel({ m, onClose }: { m: Mega; onClose: () => void }) {
  const accent = m.tone === "academy" ? "text-ac-yellow" : "text-[#ff6b72]";
  return (
    <div className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-white/10 bg-[#0b1220] text-white shadow-[0_30px_60px_-20px_rgb(0_0_0/0.8)]">
      <div className="container-x grid gap-8 py-6 lg:grid-cols-[1fr_340px]">
        <ul className="grid content-start gap-x-4 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
          {m.items.map((i) => <li key={i.href}><Row i={i} onClose={onClose} /></li>)}
        </ul>
        <Link href={m.feature.href} onClick={onClose} className="group relative isolate flex min-h-52 flex-col justify-end overflow-hidden rounded-2xl bg-sr-navy p-5">
          <Image src={m.feature.image} alt="" fill sizes="340px" className="-z-10 object-cover" />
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
  const [pinned, setPinned] = useState(false);   // opened by a click or tap: stays until clicked away

  const hover = (key: string) => { setMega(key); if (mega !== key) setPinned(false); };
  // A click must never shut a menu that hovering has only just opened.
  const press = (key: string) => { const shut = mega === key && pinned; setMega(shut ? null : key); setPinned(!shut); };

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
    <>
    <header className={`sticky top-0 z-50 transition-colors duration-200 ${overlay ? "bg-transparent" : "bg-ink/80 backdrop-blur-md"}`} onMouseLeave={() => !pinned && setMega(null)}>
      <div className="relative text-white">
        <div className="container-x flex h-16 items-center justify-between gap-4">
          <Link href="/" aria-label="JADEL home" className="ac-display text-[1.75rem] leading-none" onMouseEnter={() => setMega(null)}>JADEL</Link>

          <nav aria-label="Main" className="hidden items-center xl:flex">
            <button type="button" className={`${link} ${active("/academy") ? "text-white" : ""}`} aria-expanded={mega === "academy"} onPointerEnter={(e) => e.pointerType === "mouse" && hover("academy")} onClick={() => press("academy")}>
              Academy <ChevronDown className="h-4 w-4 opacity-60" aria-hidden />
            </button>
            <button type="button" className={`${link} ${active("/shop") || active("/showroom") ? "text-white" : ""}`} aria-expanded={mega === "shop"} onPointerEnter={(e) => e.pointerType === "mouse" && hover("shop")} onClick={() => press("shop")}>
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
        {mega && <div aria-hidden className="absolute inset-x-0 top-full h-dvh bg-black/50" onClick={() => setMega(null)} onMouseEnter={() => !pinned && setMega(null)} />}
        {mega && <MegaPanel m={mega === "academy" ? ACADEMY : SHOP} onClose={() => setMega(null)} />}
      </div>
    </header>

      {open && (
        <div className="fixed inset-0 z-[80] overflow-y-auto overscroll-contain bg-[#0b1220] pb-safe text-white" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="sticky top-0 z-10 border-b border-white/10 bg-[#0b1220]"><div className="container-x flex h-16 items-center justify-between">
            <span className="ac-display text-3xl">JADEL</span>
            <button type="button" aria-label="Close menu" className="-mr-2 grid h-10 w-10 place-items-center rounded-full hover:bg-white/10" onClick={() => setOpen(false)}><X className="h-6 w-6" /></button>
          </div></div>
          <div className="container-x grid gap-8 pb-12 pt-4">
            {[ACADEMY, SHOP].map((m) => (
              <section key={m.key}>
                <Label tone={m.tone === "academy" ? "academy" : "shop"} dark>{m.tone === "academy" ? "JADEL Football Academy" : "JADEL FA Sports"}</Label>
                <ul className="-mx-2 mt-3 grid sm:grid-cols-2 sm:gap-x-4">
                  {m.items.map((i) => <li key={i.href}><Row i={i} compact /></li>)}
                </ul>
              </section>
            ))}
            <ul className="-mx-2 grid border-t border-white/10 pt-4 sm:grid-cols-2 sm:gap-x-4">
              {[{ href: "/", label: "Home" }, ...LINKS, { href: "/locations", label: "Locations" }, { href: "/login", label: "Log in" }].map((l) => <li key={l.href}><Row i={l} compact /></li>)}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
