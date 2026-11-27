import type { ProductCategory } from "@prisma/client";
import { CATEGORIES } from "@/lib/content";
import { CategoryTile } from "./shop/ShopCards";

export { ProductCard } from "./shop/ShopCards";

export function CategoryGrid({ covers, counts, limit }: { covers: Map<ProductCategory, { url: string; alt: string }>; counts: Map<ProductCategory, number>; limit?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {CATEGORIES.slice(0, limit).map((c, i) => <CategoryTile key={c.key} c={c} i={i} cover={covers.get(c.key)} count={counts.get(c.key)} />)}
    </div>
  );
}
