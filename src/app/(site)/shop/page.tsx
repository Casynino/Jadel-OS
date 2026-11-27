import type { Metadata } from "next";
import { ShopBrowser } from "@/components/shop/ShopBrowser";
import { ShopHome } from "@/components/shop/ShopHome";

export const metadata: Metadata = {
  title: "JADEL FA Sports — Sportswear, Football Kits & Equipment in Harare",
  description: "Shop football kits, boots, footballs, basketball and tennis equipment, training wear and JADEL Academy merchandise. Delivery in Harare, order on WhatsApp.",
  alternates: { canonical: "/shop" },
};
export const dynamic = "force-dynamic";

export default async function ShopPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  if (Object.keys(sp).length === 0) return <ShopHome />;
  return <ShopBrowser sp={sp} title="All products" />;
}
