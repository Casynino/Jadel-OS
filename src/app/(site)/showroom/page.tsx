import type { Metadata } from "next";
import Link from "next/link";
import { ShowroomHero } from "@/components/heroes";
import { CategoryGrid, ProductCard } from "@/components/showroom";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { CUSTOMER_GROUPS } from "@/lib/content";
import { getCategoryCounts, getCategoryCovers, getProducts } from "@/lib/queries";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "JADEL Showroom — Football Kits, Sportswear & Equipment in Zimbabwe",
  description: "Football kits, team uniforms, boots, sportswear, training equipment and accessories for individuals, clubs, schools and organisations.",
  alternates: { canonical: "/showroom" },
};
export const revalidate = 300;

export default async function ShowroomPage() {
  const [featured, covers, counts, s] = await Promise.all([getProducts({ featured: true, take: 4 }), getCategoryCovers(), getCategoryCounts(), getSettings()]);
  return (
    <>
      <ShowroomHero eyebrow="JADEL Showroom · Opened 2025" title="Sportswear and football supply for players and teams"
        text="We supply football kits, sportswear, footwear, training equipment and accessories — to individual buyers and to organisations ordering in bulk.">
        <Link href="/showroom/catalogue" className="sr-display inline-flex min-h-12 items-center rounded-md bg-sr-red px-6 text-white hover:bg-sr-red-dark">Browse catalogue</Link>
        <WhatsAppButton number={s.showroom_whatsapp} text="Hello JADEL Showroom, I would like to enquire about your products." />
      </ShowroomHero>

      {(s.showroom_address || s.showroom_hours) && (
        <div className="border-b border-line bg-white">
          <div className="container-x flex flex-wrap gap-x-8 gap-y-1 py-4 text-sm text-sr-navy">
            {s.showroom_address && <p><strong>Visit:</strong> {s.showroom_address}{s.showroom_map_url && <> · <a className="text-sr-blue hover:underline" href={s.showroom_map_url} target="_blank" rel="noopener noreferrer">Directions</a></>}</p>}
            {s.showroom_hours && <p><strong>Hours:</strong> {s.showroom_hours}</p>}
          </div>
        </div>
      )}

      <section className="container-x py-16">
        <h2 className="sr-display text-3xl text-sr-navy sm:text-4xl">Product categories</h2>
        <div className="mt-8"><CategoryGrid covers={covers} counts={counts} /></div>
      </section>

      {featured.length > 0 && (
        <section className="container-x pb-16">
          <h2 className="sr-display text-3xl text-sr-navy">Featured products</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">{featured.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}

      <section className="bg-sr-navy py-16 text-white">
        <div className="container-x">
          <h2 className="sr-display text-3xl sm:text-4xl">Who we supply</h2>
          <div className="mt-8 grid gap-px overflow-hidden rounded-md bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
            {CUSTOMER_GROUPS.map((g) => (
              <div key={g.name} className="bg-sr-navy p-6">
                <h3 className="sr-display text-lg">{g.name}</h3>
                <p className="mt-2 text-sm text-white/75">{g.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x grid gap-4 py-16 md:grid-cols-2">
        <Link href="/showroom/custom-team-kits" className="rounded-md bg-sr-red p-8 text-white hover:bg-sr-red-dark">
          <h2 className="sr-display text-3xl">Custom team kits & printing</h2>
          <p className="mt-2 text-white/85">Names, numbers, badges and club branding for whole squads.</p>
        </Link>
        <Link href="/showroom/bulk-orders" className="rounded-md bg-sr-mist p-8 text-sr-navy ring-1 ring-sr-navy/10 hover:ring-sr-navy/30">
          <h2 className="sr-display text-3xl">Bulk & institutional orders</h2>
          <p className="mt-2 text-sr-navy/75">Large quantities and regular supply for clubs, schools and organisations.</p>
        </Link>
      </section>
    </>
  );
}
