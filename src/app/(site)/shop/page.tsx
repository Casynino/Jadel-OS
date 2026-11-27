import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle, Search, Store, Truck } from "lucide-react";
import { CATEGORIES } from "@/lib/content";
import { getCategoryCounts, getCategoryCovers, getProducts } from "@/lib/queries";
import { CategoryTile, ProductCard } from "@/components/shop/ShopCards";
import { Label } from "@/components/Label";

export const metadata: Metadata = {
  title: "JADEL Sports Shop — Football, Basketball, Tennis & Team Kits in Harare",
  description: "Shop football kits, boots, footballs, basketball and tennis equipment, training wear and JADEL Academy merchandise. Delivery in Harare, order on WhatsApp.",
  alternates: { canonical: "/shop" },
};
export const revalidate = 300;

const SERVICE = [
  { Icon: Truck, t: "Delivery in Harare", d: "Fee confirmed with your order" },
  { Icon: Store, t: "Collect in store", d: "Free, from the JADEL shop" },
  { Icon: MessageCircle, t: "Order on WhatsApp", d: "We confirm stock and payment" },
];

export default async function ShopHome() {
  const [featured, newest, covers, counts] = await Promise.all([
    getProducts({ featured: true, take: 8 }), getProducts({ sort: "newest", take: 8 }), getCategoryCovers(), getCategoryCounts(),
  ]);
  const rail = featured.length ? featured : newest;
  const big = CATEGORIES.filter((c) => c.image && c.key !== "CUSTOM_UNIFORMS");
  const rest = CATEGORIES.filter((c) => !big.includes(c) && c.key !== "CUSTOM_UNIFORMS");

  return (
    <>
      <section className="container-x pt-3 sm:pt-5">
        <div className="relative isolate overflow-hidden rounded-[20px] bg-sr-navy text-white">
          <Image src="/images/academy/players-changing-room.jpg" alt="Two JADEL players in the official academy kit" fill priority sizes="(min-width:1280px) 1240px, 100vw" className="-z-10 object-cover object-[70%_30%]" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-sr-navy via-sr-navy/85 to-sr-navy/10" />
          <div className="max-w-xl px-6 py-14 sm:px-10 sm:py-20 lg:px-14 lg:py-24">
            <Label tone="shop" dark>JADEL Sports Shop · Harare</Label>
            <h1 className="ac-display mt-4 text-[3rem] sm:text-7xl">Kit, boots and balls for every game</h1>
            <p className="mt-5 max-w-md text-base text-white/80 sm:text-lg">Football, basketball, tennis and more — for players, schools and clubs. Order online and we deliver in Harare.</p>
            <form action="/shop/all" className="mt-8 flex h-12 max-w-md overflow-hidden rounded-[10px] bg-white">
              <label htmlFor="shop-q" className="sr-only">Search products</label>
              <input id="shop-q" name="q" placeholder="Search" className="min-w-0 flex-1 px-4 text-ink placeholder:text-muted focus:outline-none" />
              <button className="grid w-12 place-items-center text-sr-navy hover:bg-sr-mist" aria-label="Search"><Search className="h-[18px] w-[18px]" /></button>
            </form>
          </div>
        </div>
      </section>

      <section className="container-x mt-3 grid divide-y divide-ink/[0.08] rounded-2xl bg-sr-mist sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {SERVICE.map(({ Icon, t, d }) => (
          <div key={t} className="flex items-center gap-3 px-5 py-4">
            <Icon className="h-[18px] w-[18px] shrink-0 text-sr-navy/70" aria-hidden />
            <span><span className="block text-sm font-semibold text-sr-navy">{t}</span><span className="text-sm text-muted">{d}</span></span>
          </div>
        ))}
      </section>

      <section className="container-x py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div><Label tone="shop">Categories</Label><h2 className="ac-display mt-3 text-5xl text-sr-navy">Shop by sport</h2></div>
          <Link href="/shop/all" className="inline-flex items-center gap-1.5 text-sm font-semibold text-sr-navy hover:underline">All products <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {big.map((c) => <CategoryTile key={c.key} c={c} cover={covers.get(c.key)} count={counts.get(c.key)} size="lg" />)}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {rest.map((c) => <CategoryTile key={c.key} c={c} cover={covers.get(c.key)} count={counts.get(c.key)} />)}
        </div>
      </section>

      {rail.length > 0 && (
        <section className="container-x pb-16">
          <Label tone="shop">{featured.length ? "Featured" : "Just added"}</Label>
          <h2 className="ac-display mt-3 text-5xl text-sr-navy">{featured.length ? "Top picks" : "New in"}</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">{rail.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}

      <section className="container-x pb-16">
        <div className="grid overflow-hidden rounded-[20px] bg-sr-navy text-white md:grid-cols-2">
          <div className="p-8 sm:p-12">
            <Label tone="shop" dark>Clubs, schools and academies</Label>
            <h2 className="ac-display mt-4 text-5xl">Custom team kits</h2>
            <p className="mt-3 max-w-md text-white/80">Your colours, badge, names and numbers — made for the whole squad.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/showroom/custom-team-kits#request" className="btn btn-shop">Request a kit</Link>
              <Link href="/showroom/bulk-orders" className="btn btn-ghost-light">Bulk orders</Link>
            </div>
          </div>
          <div className="relative min-h-64">
            <Image src="/images/academy/team-lineup.jpg" alt="A full squad lined up in matching team kits" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>
    </>
  );
}
