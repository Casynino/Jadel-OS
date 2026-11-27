import Image from "next/image";
import Link from "next/link";
import type { Product, ProductImage } from "@prisma/client";
import { ArrowRight } from "lucide-react";
import { categoryByKey, type Category } from "@/lib/content";
import { formatPrice, STOCK_LABEL } from "@/lib/format";
import { QuickAdd } from "./QuickAdd";

export function CategoryTile({ c, cover, count, size = "md" }: { c: Category; i?: number; cover?: { url: string; alt: string }; count?: number; size?: "md" | "lg" }) {
  const img = cover ?? (c.image ? { url: c.image, alt: c.name } : undefined);
  const meta = count ? `${count} product${count === 1 ? "" : "s"}` : c.group;
  if (img) {
    return (
      <Link href={`/shop/${c.slug}`} className={`group relative isolate flex overflow-hidden rounded-2xl bg-sr-navy text-white ${size === "lg" ? "min-h-80" : "min-h-56"}`}>
        <Image src={img.url} alt={img.alt} fill sizes="(min-width:1024px) 33vw, 50vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/25 to-transparent transition-opacity group-hover:opacity-90" />
        <div className="mt-auto w-full p-5">
          <p className="text-sm text-white/70">{meta}</p>
          <h3 className="ac-display mt-1 text-[1.75rem] leading-none">{c.name}</h3>
        </div>
      </Link>
    );
  }
  return (
    <Link href={`/shop/${c.slug}`} className={`group flex flex-col rounded-2xl bg-white p-5 ring-1 ring-ink/[0.08] transition-shadow hover:ring-ink/25 ${size === "lg" ? "min-h-80" : "min-h-56"}`}>
      <p className="text-sm text-muted">{meta}</p>
      <h3 className="ac-display mt-1 text-[1.75rem] leading-none text-sr-navy">{c.name}</h3>
      <p className="mt-2 line-clamp-2 text-sm text-muted">{c.text}</p>
      <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-sr-navy">Shop <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
    </Link>
  );
}

export function ProductCard({ p }: { p: Product & { images: ProductImage[] } }) {
  const [img, alt2] = p.images;
  const price = formatPrice(p.priceCents, p.currency);
  const stock = STOCK_LABEL[p.stockStatus];
  const simple = p.priceCents != null && !p.sizes.length && !p.colours.length && p.stockStatus !== "OUT_OF_STOCK";
  return (
    <Link href={`/shop/product/${p.slug}`} className="group flex flex-col">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-white/[0.06] ring-1 ring-white/10">
        {img ? (
          <>
            <Image src={img.url} alt={img.alt} fill sizes="(min-width:1280px) 22vw, (min-width:768px) 30vw, 48vw" className="object-cover" />
            {alt2 && <Image src={alt2.url} alt="" fill sizes="(min-width:1280px) 22vw, (min-width:768px) 30vw, 48vw" className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100" />}
          </>
        ) : <div className="grid h-full place-items-center text-sm text-white/45">Photo coming soon</div>}
        {stock && <span className={`absolute left-3 top-3 rounded-md px-2 py-1 text-xs font-semibold ${p.stockStatus === "LOW_STOCK" ? "bg-sr-red text-white" : "bg-black/60 text-white backdrop-blur"}`}>{stock}</span>}
        {simple && <QuickAdd p={{ id: p.id, slug: p.slug, name: p.name, image: img?.url, priceCents: p.priceCents!, currency: p.currency }} />}
      </div>
      <p className="mt-3 text-[13px] text-white/55">{categoryByKey(p.category).name}</p>
      <h3 className="mt-0.5 line-clamp-2 font-medium leading-snug text-white">{p.name}</h3>
      <div className="mt-1.5 flex items-center justify-between gap-2">
        <p className="font-semibold tabular-nums text-white">{price ?? <span className="text-sm font-normal text-white/55">Price on request</span>}</p>
        {!simple && p.priceCents != null && p.stockStatus !== "OUT_OF_STOCK" && (p.sizes.length > 0 || p.colours.length > 0) && <span className="text-xs text-white/55">{p.sizes.length ? `${p.sizes.length} sizes` : `${p.colours.length} colours`}</span>}
      </div>
    </Link>
  );
}
