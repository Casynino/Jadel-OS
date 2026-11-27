import "server-only";
import type { Prisma, ProductCategory } from "@prisma/client";
import { db } from "./db";
import { CATEGORIES } from "./content";

export type ShopFilters = { cats: ProductCategory[]; size?: string; min?: number; max?: number; inStock: boolean; sort: string; q?: string; sale: boolean };

const SORTS = ["featured", "newest", "price-asc", "price-desc"];

/** Reads filters from the URL. Everything is validated; unknown values are ignored. */
export function parseFilters(sp: Record<string, string | string[] | undefined>, fixed?: ProductCategory): ShopFilters {
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : sp[k]) as string | undefined;
  const rawC = sp.c;
  const slugs = (Array.isArray(rawC) ? rawC : [rawC ?? ""]).flatMap((v) => v.split(",")).filter(Boolean);
  const cats = fixed ? [fixed] : CATEGORIES.filter((c) => slugs.includes(c.slug)).map((c) => c.key);
  const num = (v?: string) => (v && /^\d{1,6}$/.test(v) ? Number(v) : undefined);
  return {
    cats, size: one("size")?.slice(0, 20) || undefined, min: num(one("min")), max: num(one("max")),
    inStock: one("stock") === "1", sort: SORTS.includes(one("sort") ?? "") ? one("sort")! : "featured",
    q: one("q")?.trim().slice(0, 80) || undefined, sale: one("sale") === "1",
  };
}

export async function findProducts(f: ShopFilters) {
  const where: Prisma.ProductWhereInput = {
    published: true,
    ...(f.cats.length ? { category: { in: f.cats } } : {}),
    ...(f.size ? { sizes: { has: f.size } } : {}),
    ...(f.inStock ? { stockStatus: { notIn: ["OUT_OF_STOCK"] } } : {}),
    ...(f.sale ? { compareAtCents: { not: null } } : {}),
    ...(f.min != null || f.max != null ? { priceCents: { ...(f.min != null ? { gte: f.min * 100 } : {}), ...(f.max != null ? { lte: f.max * 100 } : {}) } } : {}),
    ...(f.q ? { OR: [{ name: { contains: f.q, mode: "insensitive" } }, { description: { contains: f.q, mode: "insensitive" } }] } : {}),
  };
  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    f.sort === "newest" ? [{ createdAt: "desc" }]
    : f.sort === "price-asc" ? [{ priceCents: { sort: "asc", nulls: "last" } }]
    : f.sort === "price-desc" ? [{ priceCents: { sort: "desc", nulls: "last" } }]
    : [{ featured: "desc" }, { updatedAt: "desc" }];
  return db.product.findMany({ where, orderBy, include: { images: { orderBy: { sortOrder: "asc" }, take: 2 } }, take: 120 });
}

/** Facets for the filter panel, from what is actually published. */
export async function shopFacets() {
  const rows = await db.product.findMany({ where: { published: true }, select: { category: true, sizes: true } });
  const counts = new Map<ProductCategory, number>();
  const sizes = new Set<string>();
  for (const r of rows) { counts.set(r.category, (counts.get(r.category) ?? 0) + 1); r.sizes.forEach((s) => sizes.add(s)); }
  const order = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];
  const sorted = [...sizes].sort((a, b) => {
    const ia = order.indexOf(a), ib = order.indexOf(b);
    if (ia >= 0 || ib >= 0) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    const na = parseFloat(a), nb = parseFloat(b);
    return !isNaN(na) && !isNaN(nb) ? na - nb : a.localeCompare(b);
  });
  return { counts, sizes: sorted, total: rows.length };
}
