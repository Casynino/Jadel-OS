import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { CUTOUTS } from "./rail-cutouts";
import { categoryByKey } from "./content";
import { optionLabel } from "./format";
import type { RailItem } from "@/components/shop/DealsRail";

/**
 * What hangs on the rail, priced items only. Products with a cut-out photo hang like real things on a shop rail;
 * if there are too few of those (staff photos have backgrounds), sale items and featured picks fill it instead.
 */
export async function railItems(max = 14): Promise<RailItem[]> {
  const find = (where: Prisma.ProductWhereInput) => db.product.findMany({
    where: { published: true, priceCents: { not: null }, ...where },
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
    orderBy: [{ compareAtCents: { sort: "desc", nulls: "last" } }, { updatedAt: "desc" }],
  });
  const keys = Object.keys(CUTOUTS);
  const place = (url?: string) => (url && keys.includes(url) ? keys.indexOf(url) : keys.length);
  let rows = (await find({ images: { some: { url: { in: keys } } } }))
    .filter((p) => CUTOUTS[p.images[0]?.url ?? ""])
    .sort((a, b) => place(a.images[0]?.url) - place(b.images[0]?.url));
  if (rows.length < 6) {
    const have = new Set(rows.map((p) => p.id));
    rows = rows.concat((await find({ OR: [{ compareAtCents: { not: null } }, { featured: true }] })).filter((p) => !have.has(p.id)));
  }
  return rows.slice(0, max).map((p) => ({
    id: p.id, slug: p.slug, name: p.name, image: p.images[0]?.url ?? null, cut: CUTOUTS[p.images[0]?.url ?? ""] ?? null,
    category: categoryByKey(p.category).name, optionLabel: optionLabel(p.category),
    priceCents: p.priceCents!, compareAtCents: p.compareAtCents && p.compareAtCents > p.priceCents! ? p.compareAtCents : null,
    currency: p.currency, sizes: p.sizes, colours: p.colours, outOfStock: p.stockStatus === "OUT_OF_STOCK",
  }));
}
