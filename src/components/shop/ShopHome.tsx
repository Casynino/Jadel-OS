import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, MessageCircle, Phone, Store, Truck } from "lucide-react";
import { Rail } from "@/components/home/Rail";
import { db } from "@/lib/db";
import { discountPct, formatPrice } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import { ProductCard } from "./ShopCards";
import { DealsRail } from "./DealsRail";
import { railItems } from "@/lib/rail";

const FOOTBALL = "/shop/all?c=jerseys-and-team-kits,football-boots,footballs-and-training-equipment,socks-and-shin-guards";

const SPORTS = [
  { name: "Football", href: FOOTBALL, img: "/images/stock/col-football.jpg", alt: "Footballer in a blue and white kit jumping for the ball" },
  { name: "Basketball", href: "/shop/basketball", img: "/images/stock/col-basketball.jpg", alt: "Basketball player holding the ball behind his head" },
  { name: "Tennis", href: "/shop/tennis", img: "/images/stock/col-tennis.jpg", alt: "Tennis player ready to return a serve" },
  { name: "Gym & fitness", href: "/shop/other-sports", img: "/images/stock/col-gym.jpg", alt: "Athlete lifting a dumbbell in the gym" },
  { name: "Running", href: "/shop/sports-shoes-and-sneakers", img: "/images/stock/col-running.jpg", alt: "Runner on a track at sunset" },
  { name: "Boxing", href: "/shop/all?q=boxing", img: "/images/stock/col-boxing.jpg", alt: "Boxer in the ring" },
];

function Tile({ href, img, alt, title, badge, className = "" }: { href: string; img: string; alt: string; title: string; badge?: string | null; className?: string }) {
  return (
    <Link href={href} role="listitem" className={`group relative isolate flex shrink-0 snap-start flex-col justify-end overflow-hidden rounded-2xl bg-[#0b1220] ${className}`}>
      <Image src={img} alt={alt} fill sizes="(min-width:1024px) 25vw, 70vw" className="-z-10 object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
      <div className="p-3 sm:p-5">
        {badge && <span className="mb-2 inline-block rounded-md bg-ac-yellow px-2 py-1 text-xs font-bold uppercase tracking-wide text-[#06122e]">{badge}</span>}
        <p className="ac-display ac-heavy text-xl leading-none text-white sm:text-[2rem]">{title}</p>
      </div>
    </Link>
  );
}

function Head({ title, href, link }: { title: string; href?: string; link?: string }) {
  return (
    <div className="mb-3.5 flex items-end justify-between gap-4 sm:mb-6 md:pr-28">
      <h2 className="ac-display ac-heavy text-[1.75rem] sm:text-5xl">{title}</h2>
      {href && <Link href={href} className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline">{link} <ArrowRight className="h-4 w-4" aria-hidden /></Link>}
    </div>
  );
}

export async function ShopHome() {
  const inc = { images: { orderBy: { sortOrder: "asc" as const }, take: 2 } };
  const [rail, picks, onSale, newest, s, counts] = await Promise.all([
    railItems(),
    db.product.findMany({ where: { published: true, featured: true }, include: inc, orderBy: { updatedAt: "desc" }, take: 12 }),
    db.product.findMany({ where: { published: true, compareAtCents: { not: null }, priceCents: { not: null } }, include: inc, take: 12 }),
    db.product.findMany({ where: { published: true }, include: inc, orderBy: { createdAt: "desc" }, take: 8 }),
    getSettings(),
    db.product.count({ where: { published: true } }),
  ]);
  const sale = onSale.filter((p) => discountPct(p.priceCents, p.compareAtCents)).sort((a, b) => discountPct(b.priceCents, b.compareAtCents)! - discountPct(a.priceCents, a.compareAtCents)!);
  const top = sale[0];
  const maxOff = top ? discountPct(top.priceCents, top.compareAtCents) : null;

  return (
    <>
      {/* Offer strip */}
      {top && (
        <Link href={`/shop/product/${top.slug}`} className="block truncate bg-ac-yellow px-4 py-2 text-center text-xs font-semibold text-[#06122e] sm:py-2.5 sm:text-sm">
          Clearance sale · {top.name.replace(/ — Clearance$/, "")} now {formatPrice(top.priceCents, top.currency)} <span className="font-normal line-through opacity-70">{formatPrice(top.compareAtCents, top.currency)}</span>
        </Link>
      )}

      {/* Hero: the deals themselves, hanging on the moving rail */}
      <section className="pt-5 sm:pt-12">
        <div className="container-x mb-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 sm:mb-8">
          <div>
            {maxOff && <span className="mb-2 inline-block rounded-md bg-ac-yellow px-2 py-0.5 text-xs font-bold text-[#06122e] sm:mb-3 sm:px-2.5 sm:py-1 sm:text-sm">Up to {maxOff}% off</span>}
            <h1 className="ac-display ac-heavy text-[2rem] leading-[0.9] sm:text-6xl lg:text-7xl">{rail.length > 0 ? "Deals on the rail" : "JADEL FA Sports"}</h1>
            <p className="mt-3 text-sm text-white/70 max-sm:hidden sm:text-base">{rail.length > 0 ? "Swipe the rail. Tap any item to add it to your bag." : "Sportswear, boots, balls and equipment, delivered in Harare."}</p>
          </div>
          <Link href={sale.length > 0 ? "/shop/all?sale=1" : "/shop/all"} className="inline-flex items-center gap-1.5 pb-1 text-sm font-semibold hover:underline">{sale.length > 0 ? "All offers" : `All ${counts} products`} <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </div>
        <DealsRail items={rail} big />
      </section>

      {/* Service line */}
      <div className="mt-2 border-y border-white/10 bg-[#0b1220]/80 backdrop-blur-md sm:mt-10">
        <ul className="container-x flex gap-x-6 overflow-x-auto whitespace-nowrap py-2.5 text-xs text-white/75 [scrollbar-width:none] sm:justify-between sm:gap-x-8 sm:py-3 sm:text-sm">
          <li className="flex items-center gap-2"><Truck className="h-4 w-4" aria-hidden />Delivery in Harare</li>
          <li className="flex items-center gap-2"><Store className="h-4 w-4" aria-hidden />Free collection in store</li>
          <li className="flex items-center gap-2"><MessageCircle className="h-4 w-4" aria-hidden />Order confirmed on WhatsApp</li>
        </ul>
      </div>

      <div className="container-x">
        {picks.length > 0 && (
          <section className="pt-7 sm:pt-14">
            <Head title="Our top picks" href="/shop/all" link={`All ${counts} products`} />
            <Rail label="Top picks">
              {picks.map((p) => <div key={p.id} role="listitem" className="w-[44%] shrink-0 snap-start sm:w-[36%] lg:w-[23.6%]"><ProductCard p={p} size="sm" /></div>)}
            </Rail>
          </section>
        )}

        <section className="pt-8 sm:pt-16">
          <Head title="Shop by sport" />
          <Rail label="Sports">
            {SPORTS.map((x) => <Tile key={x.name} href={x.href} img={x.img} alt={x.alt} title={x.name} className="aspect-[4/5] w-[38%] sm:w-[36%] lg:w-[23.6%]" />)}
          </Rail>
        </section>

        <section className="pt-8 sm:pt-16">
          <Head title="Collections" />
          {/* Phone: one row to swipe, the same size as the sports above, so the page stays short. */}
          <div className="sm:hidden">
            <Rail label="Collections">
              <Tile href="/shop/football-boots" img="/images/stock/col-boots.jpg" alt="Match ball and boots on the grass" title="Boots & balls" className="aspect-[4/5] w-[38%]" />
              <Tile href="/shop/tracksuits-and-training-wear" img="/images/stock/col-lifestyle.jpg" alt="Model in a black tracksuit" title="Training wear" className="aspect-[4/5] w-[38%]" />
              <Tile href="/shop/sports-shoes-and-sneakers" img="/images/stock/sneakers-white-orange.jpg" alt="White and orange sneaker" title="Sneakers" className="aspect-[4/5] w-[38%]" />
              <Tile href="/shop/jerseys-and-team-kits" img="/images/shop/poster-clearance-jerseys.jpg" alt="Club replica jerseys clearance" title="Club jerseys" badge={top && top.category === "JERSEYS_KITS" ? `${maxOff}% off` : null} className="aspect-[4/5] w-[38%]" />
              <Tile href="/shop/sports-accessories" img="/images/stock/duffel-green.jpg" alt="Green sports duffel bag" title="Bags & accessories" className="aspect-[4/5] w-[38%]" />
              <Tile href={FOOTBALL} img="/images/stock/col-kids.jpg" alt="Children playing football in club shirts" title="Kids football" className="aspect-[4/5] w-[38%]" />
            </Rail>
          </div>
          <div className="grid grid-cols-2 gap-4 max-sm:hidden lg:grid-cols-4">
            <Tile href="/shop/football-boots" img="/images/stock/col-boots.jpg" alt="Match ball and boots on the grass" title="Boots & balls" className="col-span-2 aspect-[16/9] md:aspect-[16/10] lg:aspect-auto" />
            <Tile href="/shop/tracksuits-and-training-wear" img="/images/stock/col-lifestyle.jpg" alt="Model in a black tracksuit" title="Training wear" className="aspect-square sm:aspect-[4/5]" />
            <Tile href="/shop/sports-shoes-and-sneakers" img="/images/stock/sneakers-white-orange.jpg" alt="White and orange sneaker" title="Sneakers" className="aspect-square sm:aspect-[4/5]" />
            <Tile href="/shop/jerseys-and-team-kits" img="/images/shop/poster-clearance-jerseys.jpg" alt="Club replica jerseys clearance" title="Club jerseys" badge={top && top.category === "JERSEYS_KITS" ? `${maxOff}% off` : null} className="aspect-square sm:aspect-[4/5]" />
            <Tile href="/shop/sports-accessories" img="/images/stock/duffel-green.jpg" alt="Green sports duffel bag" title="Bags & accessories" className="aspect-square sm:aspect-[4/5]" />
            <Tile href={FOOTBALL} img="/images/stock/col-kids.jpg" alt="Children playing football in club shirts" title="Kids football" className="col-span-2 aspect-[16/9] md:aspect-[16/10] lg:aspect-auto" />
          </div>
        </section>
      </div>

      {/* Team kits banner */}
      <section className="relative isolate mt-8 overflow-hidden sm:mt-16 bg-[#0b1220] text-white">
        <Image src="/images/stock/hero-striker.jpg" alt="Footballer striking the ball on a training pitch" fill sizes="100vw" className="-z-10 object-cover object-[50%_40%]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/50 to-transparent" />
        <div className="container-x py-8 sm:py-24">
          <p className="text-sm font-semibold text-ac-yellow">Clubs, schools and academies</p>
          <h2 className="ac-display ac-heavy mt-2 max-w-2xl text-[2rem] leading-[0.92] sm:text-7xl">Your team. Your colours.</h2>
          <p className="mt-3 max-w-md text-sm text-white/85 sm:mt-4 sm:text-base">Custom kits with names, numbers and your badge, with bulk prices for whole squads.</p>
          <div className="mt-5 flex flex-wrap gap-3 sm:mt-7">
            <Link href="/showroom/custom-team-kits#request" className="btn btn-light">Request a team kit</Link>
            <Link href="/showroom/bulk-orders" className="btn btn-ghost-light max-sm:hidden">Bulk orders</Link>
          </div>
        </div>
      </section>

      <div className="container-x pb-10 sm:pb-20">
        <section className="pt-8 sm:pt-16">
          <Head title="New in" href="/shop/all?sort=newest" link="See all" />
          <div className="sm:hidden">
            <Rail label="New in">
              {newest.map((p) => <div key={p.id} role="listitem" className="w-[44%] shrink-0 snap-start"><ProductCard p={p} size="sm" /></div>)}
            </Rail>
          </div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-6 max-sm:hidden md:grid-cols-4">{newest.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          <div className="mt-5 text-center sm:mt-10"><Link href="/shop/all" className="btn btn-light max-sm:w-full">Shop all {counts} products</Link></div>
        </section>

        <section className="mt-8 grid overflow-hidden max-sm:hidden sm:mt-16 rounded-2xl bg-white/[0.04] ring-1 ring-white/10 md:grid-cols-2">
          <div className="relative min-h-40 sm:min-h-64">
            <Image src="/images/shop/storefront.jpg" alt="The JADEL FA Sports shop in Emerald Hill, Harare" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover object-[50%_72%]" />
          </div>
          <div className="p-5 sm:p-10">
            <p className="text-sm font-semibold text-ac-yellow">Visit the shop</p>
            <h2 className="ac-display ac-heavy mt-2 text-4xl sm:text-5xl">JADEL FA Sports, Harare</h2>
            <ul className="mt-5 grid gap-3 text-white/85">
              {s.showroom_address && <li className="flex gap-3"><MapPin className="mt-1 h-4 w-4 shrink-0" aria-hidden />{s.showroom_address}</li>}
              {s.showroom_phone && <li className="flex gap-3"><Phone className="mt-1 h-4 w-4 shrink-0" aria-hidden /><a href={`tel:${s.showroom_phone.replace(/\s/g, "")}`} className="hover:underline">{s.showroom_phone}</a></li>}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              {s.showroom_whatsapp && <a href={`https://wa.me/${s.showroom_whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp"><MessageCircle className="h-[18px] w-[18px]" aria-hidden />WhatsApp the shop</a>}
              <Link href="/showroom" className="btn btn-ghost">About the shop</Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
