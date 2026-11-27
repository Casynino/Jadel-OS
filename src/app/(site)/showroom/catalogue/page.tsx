import type { Metadata } from "next";
import { ShowroomHero } from "@/components/heroes";
import { Catalogue } from "@/components/Catalogue";

export const metadata: Metadata = {
  title: "Product Catalogue — JADEL Showroom",
  description: "Browse football jerseys, team kits, tracksuits, boots, sneakers, socks, shin guards, footballs, training equipment and accessories.",
  alternates: { canonical: "/showroom/catalogue" },
};
export const revalidate = 300;

export default function CataloguePage() {
  return (
    <>
      <ShowroomHero eyebrow="Product catalogue" title="Everything for the game" text="Order or enquire on WhatsApp from any product page." />
      <Catalogue />
    </>
  );
}
