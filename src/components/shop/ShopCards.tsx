import Image from "next/image";
import Link from "next/link";
import type { Product, ProductImage } from "@prisma/client";
import { ArrowRight } from "lucide-react";
import { categoryByKey, type Category } from "@/lib/content";
import { discountPct, formatPrice, STOCK_LABEL } from "@/lib/format";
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

export function ProductCard({ p, size = "md" }: { p: Product & { images: ProductImage[] }; size?: "md" | "sm" }) {
  const [img, alt2] = p.images;
  const price = formatPrice(p.priceCents, p.currency);
  const was = discountPct(p.priceCents, p.compareAtCents) ? formatPrice(p.compareAtCents, p.currency) : null;
  const off = discountPct(p.priceCents, p.compareAtCents);
  const stock = STOCK_LABEL[p.stockStatus];
  const simple = p.priceCents != null && !p.sizes.length && !p.colours.length && p.stockStatus !== "OUT_OF_STOCK";
  return (
    <Link href={`/shop/product/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white/[0.04] ring-1 ring-white/10 transition-colors hover:bg-white/[0.07]">
      <div className="relative aspect-square overflow-hidden bg-[#f4f5f7]">
        {img ? (
          <>
            <Image src={img.url} alt={img.alt} fill sizes={size === "sm" ? "(min-width:1024px) 18vw, 45vw" : "(min-width:1280px) 22vw, (min-width:768px) 30vw, 48vw"} className="object-cover" />
            {alt2 && <Image src={alt2.url} alt="" fill sizes="(min-width:1280px) 22vw, 48vw" className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100" />}
          </>
        ) : <div className="grid h-full place-items-center text-sm text-[#5b6272]">Photo coming soon</div>}
        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {off && <span className="rounded-md bg-sr-red px-2 py-1 text-xs font-bold tabular-nums text-white">-{off}%</span>}
          {stock && p.stockStatus !== "IN_STOCK" && <span className={`rounded-md px-2 py-1 text-xs font-semibold ${p.stockStatus === "LOW_STOCK" ? "bg-ac-yellow text-[#06122e]" : "bg-[#0b1220]/80 text-white"}`}>{stock}</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-2.5 sm:p-4">
        <p className="text-[13px] text-white/50 max-sm:hidden">{categoryByKey(p.category).name}</p>
        <h3 className="mt-0.5 line-clamp-2 text-[13px] font-medium leading-snug text-white sm:text-base">{p.name}</h3>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2 sm:pt-3">
          <p className="leading-tight">
            {was && <span className="mr-1.5 text-sm tabular-nums text-white/45 line-through">{was}</span>}
            <span className={`font-semibold tabular-nums ${off ? "text-[#ff8a8f]" : "text-white"}`}>{price ?? <span className="text-sm font-normal text-white/55">Price on request</span>}</span>
          </p>
          {simple ? <QuickAdd p={{ id: p.id, slug: p.slug, name: p.name, image: img?.url, priceCents: p.priceCents!, currency: p.currency }} />
            : p.priceCents != null && p.stockStatus !== "OUT_OF_STOCK" ? <span className="shrink-0 rounded-full px-2.5 py-1 text-xs text-white/60 ring-1 ring-white/15 max-sm:hidden">Options</span> : null}
        </div>
      </div>
    </Link>
  );
}
