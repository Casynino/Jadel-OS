import Image from "next/image";
import Link from "next/link";
import type { Product, ProductImage, ProductCategory } from "@prisma/client";
import { ArrowUpRight, Shirt } from "lucide-react";
import { CATEGORIES, categoryByKey } from "@/lib/content";
import { formatPrice, STOCK_LABEL } from "@/lib/format";

export function CategoryCard({ c, index, cover, count }: {
  c: (typeof CATEGORIES)[number]; index: number; cover?: { url: string; alt: string }; count?: number;
}) {
  return (
    <Link href={`/showroom/catalogue/${c.slug}`} className="group relative flex min-h-56 flex-col overflow-hidden rounded-md bg-sr-mist p-5 ring-1 ring-sr-navy/5 transition hover:ring-sr-navy/25">
      {cover ? (
        <>
          <Image src={cover.url} alt={cover.alt} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-sr-navy/85 via-sr-navy/20 to-transparent" />
        </>
      ) : (
        <span aria-hidden className="sr-display absolute -right-2 -top-4 text-[7rem] leading-none text-sr-navy/[0.05]">{String(index + 1).padStart(2, "0")}</span>
      )}
      <div className={`relative mt-auto ${cover ? "text-white" : "text-sr-navy"}`}>
        <span className={`text-xs font-semibold ${cover ? "text-white/80" : "text-sr-red"}`}>{String(index + 1).padStart(2, "0")}</span>
        <h3 className="sr-display mt-1 text-xl">{c.name}</h3>
        <p className={`mt-1 text-sm ${cover ? "text-white/80" : "text-sr-navy/70"}`}>{c.text}</p>
        <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold">
          {count ? `View ${count} product${count === 1 ? "" : "s"}` : "View products"} <ArrowUpRight className="h-4 w-4" aria-hidden />
        </span>
      </div>
    </Link>
  );
}

export function ProductCard({ p }: { p: Product & { images: ProductImage[] } }) {
  const img = p.images[0];
  const price = formatPrice(p.priceCents, p.currency);
  const stock = STOCK_LABEL[p.stockStatus];
  return (
    <Link href={`/showroom/products/${p.slug}`} className="group flex flex-col">
      <div className="relative aspect-square overflow-hidden rounded-md bg-sr-mist">
        {img ? (
          <Image src={img.url} alt={img.alt} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="grid h-full place-items-center text-sr-navy/25"><Shirt className="h-14 w-14" aria-hidden /><span className="sr-only">Photo coming soon</span></div>
        )}
        {stock && <span className={`absolute left-2 top-2 rounded px-2 py-0.5 text-xs font-semibold ${p.stockStatus === "OUT_OF_STOCK" ? "bg-white text-muted" : "bg-white text-sr-navy"}`}>{stock}</span>}
      </div>
      <p className="mt-3 text-xs font-medium text-sr-red">{categoryByKey(p.category).name}</p>
      <h3 className="sr-display mt-0.5 text-base text-sr-navy group-hover:underline">{p.name}</h3>
      <p className="mt-1 text-sm font-semibold text-sr-navy">{price ?? <span className="font-normal text-muted">Price on request</span>}</p>
    </Link>
  );
}

export function CategoryGrid({ covers, counts }: { covers: Map<ProductCategory, { url: string; alt: string }>; counts: Map<ProductCategory, number> }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {CATEGORIES.map((c, i) => <CategoryCard key={c.key} c={c} index={i} cover={covers.get(c.key)} count={counts.get(c.key)} />)}
    </div>
  );
}
