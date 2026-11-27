import Link from "next/link";
import type { ProductCategory } from "@prisma/client";
import { CATEGORIES } from "@/lib/content";
import { getProducts, type ProductSort } from "@/lib/queries";
import { ProductCard } from "./ShopCards";

const SORTS: [ProductSort, string][] = [["featured", "Featured"], ["newest", "Newest"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"]];
const GROUPS = ["Football", "Other sports", "Training & lifestyle", "Teams & clubs"] as const;

export async function ShopGrid({ category, sort, q, basePath }: { category?: ProductCategory; sort?: ProductSort; q?: string; basePath: string }) {
  const products = await getProducts({ category, sort, q });
  return (
    <div className="container-x grid gap-10 py-10 lg:grid-cols-[240px_1fr]">
      <nav aria-label="Shop categories" className="min-w-0 lg:sticky lg:top-28 lg:self-start">
        <Link href="/shop/all" className={`mb-4 block rounded-xl px-3 py-2 text-sm font-semibold ${!category ? "bg-sr-navy text-white" : "text-sr-navy hover:bg-sr-mist"}`}>All products</Link>
        <div className="-mx-1 flex gap-6 overflow-x-auto pb-2 lg:grid lg:gap-5 lg:overflow-visible">
          {GROUPS.map((g) => (
            <div key={g} className="shrink-0">
              <p className="px-3 text-sm font-medium text-muted">{g}</p>
              <ul className="mt-1 flex gap-1 lg:grid">
                {CATEGORIES.filter((c) => c.group === g).map((c) => (
                  <li key={c.key}><Link href={`/shop/${c.slug}`} className={`block whitespace-nowrap rounded-xl px-3 py-1.5 text-sm ${category === c.key ? "bg-sr-navy font-semibold text-white" : "text-sr-navy hover:bg-sr-mist"}`}>{c.name}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>
      <div className="min-w-0">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">{products.length} product{products.length === 1 ? "" : "s"}{q && <> for “{q}”</>}</p>
          <div className="flex flex-wrap gap-1.5">
            {SORTS.map(([k, l]) => {
              const qs = new URLSearchParams({ ...(q ? { q } : {}), ...(k !== "featured" ? { sort: k } : {}) }).toString();
              const on = (sort ?? "featured") === k;
              return <Link key={k} href={`${basePath}${qs ? `?${qs}` : ""}`} className={`rounded-lg px-3 py-1.5 text-sm font-medium ${on ? "bg-sr-navy text-white" : "bg-sr-mist text-sr-navy hover:bg-line"}`}>{l}</Link>;
            })}
          </div>
        </div>
        {products.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        ) : (
          <div className="rounded-2xl bg-sr-mist px-6 py-14 text-center">
            <p className="text-lg font-semibold text-sr-navy">New stock is being added</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted">Can’t see what you need? Ask us — we may have it in the shop.</p>
            <Link href="/contact" className="mt-5 inline-flex btn btn-shop btn-sm">Ask the shop</Link>
          </div>
        )}
      </div>
    </div>
  );
}
