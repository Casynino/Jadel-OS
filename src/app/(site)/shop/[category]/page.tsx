import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categoryBySlug } from "@/lib/content";
import { ShopGrid } from "@/components/shop/ShopGrid";
import type { ProductSort } from "@/lib/queries";
import { Label } from "@/components/Label";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  if (category === "all") return { title: "All products — JADEL Sports Shop", alternates: { canonical: "/shop/all" } };
  const c = categoryBySlug(category);
  if (!c) return {};
  return { title: `${c.name} — JADEL Sports Shop`, description: `${c.text} Delivery in Harare, order on WhatsApp.`, alternates: { canonical: `/shop/${c.slug}` } };
}

const SORTS = ["featured", "newest", "price-asc", "price-desc"];

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ category: string }>; searchParams: Promise<{ sort?: string; q?: string }> }) {
  const { category } = await params;
  const sp = await searchParams;
  const c = category === "all" ? null : categoryBySlug(category);
  if (category !== "all" && !c) notFound();
  const sort = SORTS.includes(sp.sort ?? "") ? (sp.sort as ProductSort) : undefined;
  const q = sp.q?.trim().slice(0, 80) || undefined;
  return (
    <>
      <section className="container-x pt-3 sm:pt-5">
        <div className="rounded-[20px] bg-sr-navy px-6 py-10 text-white sm:px-12 sm:py-12">
          <Label tone="shop" dark>{c?.group ?? "JADEL Sports Shop"}</Label>
          <h1 className="ac-display mt-4 text-5xl sm:text-6xl">{c?.name ?? (q ? "Search" : "All products")}</h1>
          {c && <p className="mt-3 max-w-lg text-white/75">{c.text}</p>}
        </div>
      </section>
      <ShopGrid category={c?.key} sort={sort} q={q} basePath={`/shop/${category}`} />
    </>
  );
}
