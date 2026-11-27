import Image from "next/image";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { CATEGORIES, categoryByKey } from "@/lib/content";
import { formatPrice, STOCK_LABEL } from "@/lib/format";
import { Badge, Flash, LinkBtn, PageHeader } from "../../ui";
import { ConfirmButton } from "../../ConfirmButton";
import { removeSampleProducts } from "./actions";

export default async function ProductsAdmin({ searchParams }: { searchParams: Promise<{ c?: string; error?: string; saved?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const samples = await db.product.count({ where: { sample: true } });
  const cat = CATEGORIES.find((c) => c.key === sp.c);
  const products = await db.product.findMany({
    where: cat ? { category: cat.key } : {}, include: { images: { take: 1, orderBy: { sortOrder: "asc" } } }, orderBy: { updatedAt: "desc" },
  });
  return (
    <>
      <PageHeader title="Products" text="Shop catalogue. Leave price empty to show “Price on request”." action={<LinkBtn href="/admin/products/new">Add product</LinkBtn>} />
      <Flash sp={sp} />
      {samples > 0 && (
        <div className="mb-5 flex flex-col justify-between gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200 sm:flex-row sm:items-center">
          <p><strong>{samples} sample products</strong> use stock photos and sample prices. Before launch, open each one to set the real price and photo and confirm it, or remove them.</p>
          {user.role === "ADMIN" && <form action={removeSampleProducts}><ConfirmButton message={`Remove all ${samples} sample products? Real products are not touched.`}>Remove samples</ConfirmButton></form>}
        </div>
      )}
      <div className="mb-4 flex flex-wrap gap-1.5 text-sm">
        <Link href="/admin/products" className={`rounded-full px-3 py-1 ${!cat ? "bg-[#fff] text-[#0b1220]" : "bg-white ring-1 ring-line"}`}>All</Link>
        {CATEGORIES.map((c) => <Link key={c.key} href={`/admin/products?c=${c.key}`} className={`rounded-full px-3 py-1 ${cat?.key === c.key ? "bg-[#fff] text-[#0b1220]" : "bg-white ring-1 ring-line"}`}>{c.name}</Link>)}
      </div>
      {products.length === 0 ? (
        <p className="rounded-2xl bg-white p-8 text-center text-sm text-muted ring-1 ring-line">No products yet. Add the first product with its real name, photos and details.</p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl bg-white ring-1 ring-line">
          {products.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/products/${p.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-paper">
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-paper">{p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="48px" className="object-cover" />}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-medium">{p.name}</span>
                  <span className="block text-sm text-muted">{categoryByKey(p.category).name} · {formatPrice(p.priceCents, p.currency) ?? "Price on request"}{p.compareAtCents ? ` (was ${formatPrice(p.compareAtCents, p.currency)})` : ""}{STOCK_LABEL[p.stockStatus] ? ` · ${STOCK_LABEL[p.stockStatus]}` : ""}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center">
                  {p.sample && <Badge tone="amber">Sample</Badge>}
                  {p.featured && <Badge tone="blue">Featured</Badge>}
                  {p.published ? <Badge tone="green">Published</Badge> : <Badge tone="amber">Draft</Badge>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
