import type { Metadata } from "next";
import { AcademyHero } from "@/components/heroes";
import { Gallery } from "@/components/Gallery";
import { EmptyState } from "@/components/cards";
import { getGallery } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Academy Gallery — Photos & Videos",
  description: "Training sessions, matches, tournaments, international tours and celebrations at JADEL Football Academy.",
  alternates: { canonical: "/academy/gallery" },
};
export const revalidate = 300;

export default async function AcademyGalleryPage() {
  const items = await getGallery("ACADEMY");
  return (
    <>
      <AcademyHero eyebrow="Gallery" title="On the pitch & on tour" text="Training, matches, tournaments, international tours and celebrations." />
      <section className="container-x py-16">
        {items.length ? <Gallery tone="academy" items={items} /> : <EmptyState title="Photos coming soon" text="New photos from training, matches and tours will appear here." />}
      </section>
    </>
  );
}
