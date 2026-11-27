import Image from "next/image";
import Link from "next/link";
import { Rail } from "@/components/home/Rail";
import { db } from "@/lib/db";
import { discountPct, formatPrice } from "@/lib/format";
import type { ProductCategory } from "@prisma/client";
import { ArrowRight, MessageCircle, Search, Store, Truck } from "lucide-react";
import { CATEGORIES } from "@/lib/content";
import { findProducts, parseFilters, shopFacets } from "@/lib/shop";
import { getSettings } from "@/lib/settings";
import { MapPin, Phone } from "lucide-react";
import { CategoryTile, ProductCard } from "./ShopCards";
import { FilterPanel, FilterSheet, SortSelect } from "./FilterForm";

type SP = Record<string, string | string[] | undefined>;

export async function ShopBrowser({ sp, category, title, intro }: { sp: SP; category?: ProductCategory; title: string; intro?: string }) {
  const f = parseFilters(sp, category);
  const [products, facets, s] = await Promise.all([findProducts(f), shopFacets(), getSettings()]);
  const cat = category ? CATEGORIES.find((c) => c.key === category) : undefined;
  const basePath = cat ? `/shop/${cat.slug}` : "/shop";
  const current = { c: category ? [] : CATEGORIES.filter((c) => f.cats.includes(c.key)).map((c) => c.slug), size: f.size, min: f.min, max: f.max, stock: f.inStock, sort: f.sort, q: f.q };
  const query = new URLSearchParams(Object.entries(sp).flatMap(([k, v]) => (v == null ? [] : (Array.isArray(v) ? v : [v]).map((x) => [k, x])))).toString();
  const options = CATEGORIES.map((c) => ({ slug: c.slug, name: c.name, group: c.group, count: facets.counts.get(c.key) ?? 0 }));
  const active = current.c.length + (f.size ? 1 : 0) + (f.min != null || f.max != null ? 1 : 0) + (f.inStock ? 1 : 0);
  const filterProps = { basePath, categories: options, sizes: facets.sizes, current, fixedCategory: !!category };
  const landing = !category && !f.q && active === 0;
  const picks = landing ? await db.product.findMany({ where: { published: true, featured: true }, include: { images: { orderBy: { sortOrder: "asc" }, take: 2 } }, orderBy: { updatedAt: "desc" }, take: 10 }) : [];
  const sale = (await db.product.findMany({ where: { published: true, compareAtCents: { not: null }, priceCents: { not: null } }, select: { slug: true, name: true, priceCents: true, compareAtCents: true, currency: true } }))
    .filter((x) => discountPct(x.priceCents, x.compareAtCents)).sort((a, b) => discountPct(b.priceCents, b.compareAtCents)! - discountPct(a.priceCents, a.compareAtCents)!)[0];

  return (
    <div className="container-x pb-16 pt-8">
      {sale && (
        <Link href={`/shop/product/${sale.slug}`} className="mb-6 flex items-center justify-center gap-2 rounded-xl bg-ac-yellow px-4 py-2.5 text-center text-sm font-semibold text-[#06122e]">
          Clearance sale · {sale.name.replace(/ — Clearance$/, "")} now {formatPrice(sale.priceCents, sale.currency)} <span className="font-normal line-through opacity-70">{formatPrice(sale.compareAtCents, sale.currency)}</span> →
        </Link>
      )}
      <div className={`grid gap-6 ${landing ? "lg:grid-cols-[1fr_400px] lg:items-stretch" : ""}`}>
        <div className="flex flex-col justify-end">
          <nav aria-label="Breadcrumb" className="text-sm text-white/55">
            <Link href="/shop" className="hover:text-white">Shop</Link>{cat && <> / <span className="text-white/80">{cat.name}</span></>}
          </nav>
          <h1 className="ac-display mt-2 text-5xl sm:text-6xl">{f.q ? `“${f.q}”` : title}</h1>
          {intro && <p className="mt-2 max-w-xl text-white/70">{intro}</p>}
          <form action={basePath} className="mt-5 flex h-12 w-full max-w-xl overflow-hidden rounded-xl ring-1 ring-white/15">
            <label htmlFor="shop-search" className="sr-only">Search products</label>
            <input id="shop-search" name="q" defaultValue={f.q} placeholder="Search products" className="min-w-0 flex-1 !border-0 !bg-white/[0.06] px-4 text-[15px]" />
            <button aria-label="Search" className="grid w-12 place-items-center bg-white/[0.06] text-white/80 hover:text-white"><Search className="h-[18px] w-[18px]" /></button>
          </form>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/65">
            <li className="flex items-center gap-2"><Truck className="h-4 w-4" aria-hidden />Delivery in Harare</li>
            <li className="flex items-center gap-2"><Store className="h-4 w-4" aria-hidden />Free collection in store</li>
            <li className="flex items-center gap-2"><MessageCircle className="h-4 w-4" aria-hidden />Order confirmed on WhatsApp</li>
          </ul>
        </div>
        {landing && (
          <div className="relative isolate flex min-h-60 flex-col justify-end overflow-hidden rounded-2xl p-5 ring-1 ring-white/10">
            <Image src="/images/shop/storefront.jpg" alt="The JADEL FA Sports shop in Emerald Hill, Harare" fill sizes="(min-width:1024px) 400px, 100vw" className="-z-10 object-cover object-[50%_70%]" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
            <p className="text-sm font-medium text-ac-yellow">Visit the shop</p>
            {s.showroom_address && <p className="mt-1 flex items-start gap-2 text-sm text-white/85"><MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{s.showroom_address}</p>}
            {s.showroom_phone && <a href={`tel:${s.showroom_phone.replace(/\s/g, "")}`} className="mt-1 flex items-center gap-2 text-sm text-white/85 hover:text-white"><Phone className="h-4 w-4" aria-hidden />{s.showroom_phone}</a>}
          </div>
        )}
      </div>

      {picks.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-6 text-2xl font-semibold">Top picks</h2>
          <Rail label="Top picks">
            {picks.map((p) => <div key={p.id} role="listitem" className="w-[62%] shrink-0 snap-start sm:w-[36%] lg:w-[23.5%]"><ProductCard p={p} size="sm" /></div>)}
          </Rail>
        </section>
      )}

      {/* Category chips */}
      <nav aria-label="Categories" className="-mx-4 mt-6 overflow-x-auto px-4 [scrollbar-width:none] md:-mx-6 md:px-6">
        <ul className="flex gap-2">
          <li><Link href="/shop" className={`inline-flex h-10 items-center whitespace-nowrap rounded-full px-4 text-sm font-medium ring-1 transition-colors ${!cat && !current.c.length ? "bg-[#fff] text-[#0b1220] ring-white" : "text-white/80 ring-white/15 hover:bg-white/10"}`}>All</Link></li>
          {CATEGORIES.map((c) => {
            const on = cat?.key === c.key || (!cat && current.c.length === 1 && current.c[0] === c.slug);
            return <li key={c.key}><Link href={`/shop/${c.slug}`} className={`inline-flex h-10 items-center whitespace-nowrap rounded-full px-4 text-sm font-medium ring-1 transition-colors ${on ? "bg-[#fff] text-[#0b1220] ring-white" : "text-white/80 ring-white/15 hover:bg-white/10"}`}>{c.name}</Link></li>;
          })}
        </ul>
      </nav>

      <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/10 backdrop-blur-md [scrollbar-width:thin]">
            <div className="mb-5 flex items-center justify-between"><p className="font-semibold">Filters</p>{active > 0 && <Link href={basePath} className="text-sm text-white/60 hover:text-white">Clear</Link>}</div>
            <FilterPanel {...filterProps} />
          </div>
        </aside>

        <section aria-label="Products" className="min-w-0">
          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="text-sm text-white/65"><span className="font-semibold tabular-nums text-white">{products.length}</span> product{products.length === 1 ? "" : "s"}</p>
            <div className="flex items-center gap-2">
              <FilterSheet {...filterProps} active={active} />
              <SortSelect basePath={basePath} query={query} sort={f.sort} />
            </div>
          </div>

          {landing && <h2 className="sr-only">All products</h2>}
          {products.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">
              {products.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          ) : facets.total === 0 ? (
            <div>
              <div className="rounded-2xl bg-white/[0.04] p-6 ring-1 ring-white/10">
                <p className="text-lg font-semibold">The online shelves are being stocked</p>
                <p className="mt-1 text-sm text-white/65">Browse by category, or tell us what you need and we’ll check the shop for you.</p>
                <Link href="/contact" className="btn btn-shop btn-sm mt-4">Ask the shop <ArrowRight className="h-4 w-4" aria-hidden /></Link>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
                {CATEGORIES.map((c) => <CategoryTile key={c.key} c={c} />)}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white/[0.04] p-8 text-center ring-1 ring-white/10">
              <p className="text-lg font-semibold">No products match these filters</p>
              <Link href={basePath} className="btn btn-ghost btn-sm mt-4">Clear filters</Link>
            </div>
          )}

          <Link href="/showroom/custom-team-kits" className="group mt-14 flex flex-col justify-between gap-4 rounded-2xl bg-white/[0.04] p-6 ring-1 ring-white/10 transition-colors hover:bg-white/[0.07] sm:flex-row sm:items-center">
            <span><span className="block text-lg font-semibold">Need kit for a whole team?</span><span className="text-sm text-white/65">Custom jerseys with names, numbers and your badge — and bulk prices for clubs and schools.</span></span>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold">Custom team kits <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
          </Link>
        </section>
      </div>
    </div>
  );
}
