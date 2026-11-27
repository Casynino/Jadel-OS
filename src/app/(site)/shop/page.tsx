import type { Metadata } from "next";
import { ShopBrowser } from "@/components/shop/ShopBrowser";

export const metadata: Metadata = {
  title: "JADEL FA Sports — Sportswear, Football Kits & Equipment in Harare",
  description: "Shop football kits, boots, footballs, basketball and tennis equipment, training wear and JADEL Academy merchandise. Delivery in Harare, order on WhatsApp.",
  alternates: { canonical: "/shop" },
};
export const dynamic = "force-dynamic";

export default async function ShopHome({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <ShopBrowser sp={await searchParams} title="JADEL FA Sports" intro="Authentic sportswear, clothing, equipment and accessories — football, basketball, tennis and more." />;
}
