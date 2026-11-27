import Link from "next/link";
import type { ProductCategory } from "@prisma/client";
import { CATEGORIES } from "@/lib/content";
import { getProducts } from "@/lib/queries";
import { ProductCard } from "./showroom";
import { EmptyState } from "./cards";

export async function Catalogue({ category }: { category?: ProductCategory }) {
  const products = await getProducts({ category });
  return (
    <div className="container-x grid gap-10 py-12 lg:grid-cols-[220px_1fr]">
      <nav aria-label="Categories" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <ul className="-mx-1 flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
          <li><Link href="/showroom/catalogue" className={`block shrink-0 whitespace-nowrap rounded-md px-3 py-2 text-sm ${!category ? "bg-sr-navy font-semibold text-white" : "text-sr-navy hover:bg-sr-mist"}`}>All products</Link></li>
          {CATEGORIES.map((c) => (
            <li key={c.key}><Link href={`/showroom/catalogue/${c.slug}`} className={`block shrink-0 whitespace-nowrap rounded-md px-3 py-2 text-sm ${category === c.key ? "bg-sr-navy font-semibold text-white" : "text-sr-navy hover:bg-sr-mist"}`}>{c.name}</Link></li>
          ))}
        </ul>
      </nav>
      <div className="min-w-0">
        {products.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        ) : (
          <EmptyState title="Products are being added" text="Our catalogue is being updated. Tell us what you need and we’ll check availability for you.">
            <Link href="/showroom/bulk-orders" className="rounded-md bg-sr-red px-5 py-2.5 text-sm font-semibold text-white">Send an enquiry</Link>
          </EmptyState>
        )}
      </div>
    </div>
  );
}
