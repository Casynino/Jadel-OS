import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, Store, Truck } from "lucide-react";
import { db } from "@/lib/db";
import { categoryByKey, SITE } from "@/lib/content";
import { discountPct, formatPrice, optionLabel, STOCK_LABEL, whatsappLink } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import { getProducts } from "@/lib/queries";
import { AddToCart } from "@/components/shop/AddToCart";
import { ProductGallery } from "@/components/shop/ProductGallery";
import { ProductCard } from "@/components/shop/ShopCards";
import { Label } from "@/components/Label";

export const revalidate = 300;

const getProduct = (slug: string) => db.product.findFirst({ where: { slug, published: true }, include: { images: { orderBy: { sortOrder: "asc" } } } });

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  return { title: `${p.name} — JADEL FA Sports`, description: p.description?.slice(0, 155) ?? `${p.name} from JADEL FA Sports. Delivery in Harare.`, alternates: { canonical: `/shop/product/${p.slug}` }, openGraph: { images: p.images[0] ? [p.images[0].url] : [] } };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const [s, related] = await Promise.all([getSettings(), getProducts({ category: p.category, take: 5 })]);
  const cat = categoryByKey(p.category);
  const price = formatPrice(p.priceCents, p.currency);
  const stock = STOCK_LABEL[p.stockStatus];
  const ask = whatsappLink(s.showroom_whatsapp, `Hello JADEL Shop, I’m interested in: ${p.name} (${SITE.url}/shop/product/${p.slug})`);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description ?? undefined,
    image: p.images.map((i) => (i.url.startsWith("http") ? i.url : `${SITE.url}${i.url}`)), category: cat.name,
    ...(p.priceCents != null ? { offers: { "@type": "Offer", priceCurrency: p.currency, price: (p.priceCents / 100).toFixed(2),
      availability: p.stockStatus === "OUT_OF_STOCK" ? "https://schema.org/OutOfStock" : "https://schema.org/InStock" } } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="container-x py-8 lg:py-12">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/shop" className="hover:underline">Shop</Link> / <Link href={`/shop/${cat.slug}`} className="hover:underline">{cat.name}</Link>
        </nav>
        <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
          <ProductGallery images={p.images.map((i) => ({ url: i.url, alt: i.alt }))} />
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Label tone="shop">{cat.name}</Label>
            <h1 className="ac-display mt-3 text-5xl leading-none text-sr-navy">{p.name}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {discountPct(p.priceCents, p.compareAtCents) && <span className="text-xl tabular-nums text-white/45 line-through">{formatPrice(p.compareAtCents, p.currency)}</span>}
              <p className={`text-3xl font-semibold tabular-nums ${discountPct(p.priceCents, p.compareAtCents) ? "text-[#ff8a8f]" : "text-white"}`}>{price ?? <span className="text-xl font-semibold text-muted">Price on request</span>}</p>
              {discountPct(p.priceCents, p.compareAtCents) && <span className="rounded-md bg-sr-red px-2 py-1 text-sm font-bold tabular-nums text-white">-{discountPct(p.priceCents, p.compareAtCents)}%</span>}
              {stock && <span className="rounded-md bg-sr-mist px-2 py-1 text-sm font-medium text-sr-navy">{stock}</span>}
            </div>
            <div className="mt-8">
              {p.priceCents != null ? (
                <AddToCart p={{ optionLabel: optionLabel(p.category), id: p.id, slug: p.slug, name: p.name, image: p.images[0]?.url, priceCents: p.priceCents, currency: p.currency, sizes: p.sizes, colours: p.colours, outOfStock: p.stockStatus === "OUT_OF_STOCK" }} />
              ) : (
                <p className="rounded-xl bg-sr-mist p-4 text-sm text-sr-navy">Ask us for the price and availability of this item.</p>
              )}
            </div>
            {ask && (
              <a href={ask} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-3 w-full sm:w-auto">
                <MessageCircle className="h-[18px] w-[18px] text-[#1f9d55]" aria-hidden /> Ask about this on WhatsApp
              </a>
            )}
            <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
              {p.description && (
                <details open className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">Product description<span className="text-white/50 transition-transform group-open:rotate-45">+</span></summary>
                  <p className="mt-3 whitespace-pre-line text-white/75">{p.description}</p>
                  {p.variations.length > 0 && <p className="mt-3 text-sm text-white/60">Includes: {p.variations.join(", ")}</p>}
                </details>
              )}
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">Delivery and collection<span className="text-white/50 transition-transform group-open:rotate-45">+</span></summary>
                <ul className="mt-3 grid gap-2.5 text-sm text-white/75">
                  <li className="flex gap-3"><Truck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />Delivery in Harare — the fee is confirmed with your order on WhatsApp.</li>
                  <li className="flex gap-3"><Store className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />Free collection from JADEL FA Sports{s.showroom_address ? `, ${s.showroom_address}` : ""}.</li>
                </ul>
              </details>
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">How ordering works<span className="text-white/50 transition-transform group-open:rotate-45">+</span></summary>
                <p className="mt-3 text-sm text-white/75">Add to your bag and place the order. It opens WhatsApp with your order so the shop can confirm stock, delivery and payment. Nothing is charged online.</p>
              </details>
            </div>
          </div>
        </div>
      </section>
      {related.filter((r) => r.id !== p.id).length > 0 && (
        <section className="container-x pb-16">
          <h2 className="ac-display text-4xl text-sr-navy">You may also like</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">{related.filter((r) => r.id !== p.id).slice(0, 4).map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}
    </>
  );
}
