import type { Metadata } from "next";
import Link from "next/link";
import { ShowroomHero } from "@/components/heroes";
import { Gallery } from "@/components/Gallery";
import { EmptyState } from "@/components/cards";
import { getGallery } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Showroom Gallery — Products & Teamwear",
  description: "Products, new arrivals, football kits, custom teamwear and displays at JADEL Showroom.",
  alternates: { canonical: "/showroom/gallery" },
};
export const revalidate = 300;

export default async function ShowroomGalleryPage() {
  const items = await getGallery("SHOWROOM");
  return (
    <>
      <ShowroomHero eyebrow="Gallery" title="Products, kits & new arrivals" />
      <section className="container-x py-16">
        {items.length ? <Gallery tone="showroom" items={items} /> : (
          <EmptyState title="Photos coming soon" text="Product photos, new arrivals and custom teamwear will be shown here.">
            <Link href="/showroom/catalogue" className="rounded-md bg-sr-red px-5 py-2.5 text-sm font-semibold text-white">Browse the catalogue</Link>
          </EmptyState>
        )}
      </section>
    </>
  );
}
