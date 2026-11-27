import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, MessageCircle, Phone, Store, Truck } from "lucide-react";
import { Rail } from "@/components/home/Rail";
import { db } from "@/lib/db";
import { discountPct, formatPrice } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import { ProductCard } from "./ShopCards";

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
      <div className="p-5">
        {badge && <span className="mb-2 inline-block rounded-md bg-ac-yellow px-2 py-1 text-xs font-bold uppercase tracking-wide text-[#06122e]">{badge}</span>}
        <p className="ac-display ac-heavy text-[2rem] leading-none text-white">{title}</p>
      </div>
    </Link>
  );
}

function Head({ title, href, link }: { title: string; href?: string; link?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 md:pr-28">
      <h2 className="ac-display ac-heavy text-4xl sm:text-5xl">{title}</h2>
      {href && <Link href={href} className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline">{link} <ArrowRight className="h-4 w-4" aria-hidden /></Link>}
    </div>
  );
}

export async function ShopHome() {
  const inc = { images: { orderBy: { sortOrder: "asc" as const }, take: 2 } };
  const [picks, onSale, newest, s, counts] = await Promise.all([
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
        <Link href={`/shop/product/${top.slug}`} className="block bg-ac-yellow px-4 py-2.5 text-center text-sm font-semibold text-[#06122e]">
          Clearance sale · {top.name.replace(/ — Clearance$/, "")} now {formatPrice(top.priceCents, top.currency)} <span className="font-normal line-through opacity-70">{formatPrice(top.compareAtCents, top.currency)}</span>
        </Link>
      )}

      {/* Hero banner */}
      <section className="relative isolate overflow-hidden bg-[#06122e] text-white">
        <Image src="/images/stock/hero-keeper.jpg" alt="Goalkeeper diving to save a shot under floodlights" fill priority sizes="100vw" className="-z-10 object-cover object-[60%_50%]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#06122e] via-[#06122e]/70 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-[#06122e]/90 to-transparent" />
        <div className="container-x flex min-h-[58svh] flex-col justify-end py-10 sm:min-h-[64svh] sm:py-14">
          {maxOff && <span className="mb-3 inline-block w-fit rounded-md bg-ac-yellow px-2.5 py-1 text-sm font-bold uppercase tracking-wide text-[#06122e]">Up to {maxOff}% off</span>}
          <h1 className="ac-display ac-heavy max-w-3xl text-[3.25rem] leading-[0.9] sm:text-7xl lg:text-[5.5rem]">Gear up for every game</h1>
          <p className="mt-4 max-w-md text-base text-white/85 sm:text-lg">Authentic sportswear, boots, balls and equipment — delivered in Harare.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/shop/all" className="btn btn-shop">Shop now <ArrowRight className="h-4 w-4" aria-hidden /></Link>
            {sale.length > 0 && <Link href="/shop/all?sale=1" className="btn btn-ghost-light">Shop the sale</Link>}
          </div>
        </div>
      </section>

      {/* Service line */}
      <div className="border-b border-white/10 bg-[#0b1220]/80 backdrop-blur-md">
        <ul className="container-x flex flex-wrap justify-center gap-x-8 gap-y-2 py-3 text-sm text-white/75 sm:justify-between">
          <li className="flex items-center gap-2"><Truck className="h-4 w-4" aria-hidden />Delivery in Harare</li>
          <li className="flex items-center gap-2"><Store className="h-4 w-4" aria-hidden />Free collection in store</li>
          <li className="flex items-center gap-2"><MessageCircle className="h-4 w-4" aria-hidden />Order confirmed on WhatsApp</li>
        </ul>
      </div>

      <div className="container-x">
        {picks.length > 0 && (
          <section className="pt-14">
            <Head title="Our top picks" href="/shop/all" link={`All ${counts} products`} />
            <Rail label="Top picks">
              {picks.map((p) => <div key={p.id} role="listitem" className="w-[62%] shrink-0 snap-start sm:w-[36%] lg:w-[23.6%]"><ProductCard p={p} size="sm" /></div>)}
            </Rail>
          </section>
        )}

        {sale.length > 0 && (
          <section className="pt-16">
            <Head title="On sale now" href="/shop/all?sale=1" link="All offers" />
            <Rail label="Sale">
              {sale.map((p) => <div key={p.id} role="listitem" className="w-[62%] shrink-0 snap-start sm:w-[36%] lg:w-[23.6%]"><ProductCard p={p} size="sm" /></div>)}
            </Rail>
          </section>
        )}

        <section className="pt-16">
          <Head title="Shop by sport" />
          <Rail label="Sports">
            {SPORTS.map((x) => <Tile key={x.name} href={x.href} img={x.img} alt={x.alt} title={x.name} className="aspect-[4/5] w-[62%] sm:w-[36%] lg:w-[23.6%]" />)}
          </Rail>
        </section>

        <section className="pt-16">
          <Head title="Collections" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Tile href="/shop/football-boots" img="/images/stock/col-boots.jpg" alt="Match ball and boots on the grass" title="Boots & balls" className="aspect-[4/5] md:aspect-[16/10] lg:col-span-2 lg:aspect-auto" />
            <Tile href="/shop/tracksuits-and-training-wear" img="/images/stock/col-lifestyle.jpg" alt="Model in a black tracksuit" title="Training wear" className="aspect-[4/5]" />
            <Tile href="/shop/sports-shoes-and-sneakers" img="/images/stock/sneakers-white-orange.jpg" alt="White and orange sneaker" title="Sneakers" className="aspect-[4/5]" />
            <Tile href="/shop/jerseys-and-team-kits" img="/images/shop/poster-clearance-jerseys.jpg" alt="Club replica jerseys clearance" title="Club jerseys" badge={top && top.category === "JERSEYS_KITS" ? `${maxOff}% off` : null} className="aspect-[4/5]" />
            <Tile href="/shop/sports-accessories" img="/images/stock/duffel-green.jpg" alt="Green sports duffel bag" title="Bags & accessories" className="aspect-[4/5]" />
            <Tile href={FOOTBALL} img="/images/stock/col-kids.jpg" alt="Children playing football in club shirts" title="Kids football" className="aspect-[4/5] md:aspect-[16/10] lg:col-span-2 lg:aspect-auto" />
          </div>
        </section>
      </div>

      {/* Team kits banner */}
      <section className="relative isolate mt-16 overflow-hidden bg-[#0b1220] text-white">
        <Image src="/images/stock/hero-striker.jpg" alt="Footballer striking the ball on a training pitch" fill sizes="100vw" className="-z-10 object-cover object-[50%_40%]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/50 to-transparent" />
        <div className="container-x py-16 sm:py-24">
          <p className="text-sm font-semibold text-ac-yellow">Clubs, schools and academies</p>
          <h2 className="ac-display ac-heavy mt-2 max-w-2xl text-5xl leading-[0.92] sm:text-7xl">Your team. Your colours.</h2>
          <p className="mt-4 max-w-md text-white/85">Custom kits with names, numbers and your badge, with bulk prices for whole squads.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/showroom/custom-team-kits#request" className="btn btn-light">Request a team kit</Link>
            <Link href="/showroom/bulk-orders" className="btn btn-ghost-light">Bulk orders</Link>
          </div>
        </div>
      </section>

      <div className="container-x pb-20">
        <section className="pt-16">
          <Head title="New in" href="/shop/all?sort=newest" link="See all" />
          <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 md:grid-cols-4">{newest.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          <div className="mt-10 text-center"><Link href="/shop/all" className="btn btn-light">Shop all {counts} products</Link></div>
        </section>

        <section className="mt-16 grid overflow-hidden rounded-2xl bg-white/[0.04] ring-1 ring-white/10 md:grid-cols-2">
          <div className="relative min-h-64">
            <Image src="/images/shop/storefront.jpg" alt="The JADEL FA Sports shop in Emerald Hill, Harare" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover object-[50%_72%]" />
          </div>
          <div className="p-7 sm:p-10">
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
