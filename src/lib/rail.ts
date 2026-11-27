import "server-only";
import { db } from "./db";
import { categoryByKey } from "./content";
import { optionLabel } from "./format";
import type { RailItem } from "@/components/shop/DealsRail";

/** What hangs on the rail: everything on sale first, then the featured picks, priced items only. */
export async function railItems(max = 14): Promise<RailItem[]> {
  const rows = await db.product.findMany({
    where: { published: true, priceCents: { not: null }, OR: [{ compareAtCents: { not: null } }, { featured: true }] },
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
    orderBy: [{ compareAtCents: { sort: "desc", nulls: "last" } }, { updatedAt: "desc" }],
    take: max,
  });
  return rows.map((p) => ({
    id: p.id, slug: p.slug, name: p.name, image: p.images[0]?.url ?? null, category: categoryByKey(p.category).name, optionLabel: optionLabel(p.category),
    priceCents: p.priceCents!, compareAtCents: p.compareAtCents && p.compareAtCents > p.priceCents! ? p.compareAtCents : null,
    currency: p.currency, sizes: p.sizes, colours: p.colours, outOfStock: p.stockStatus === "OUT_OF_STOCK",
  }));
}
