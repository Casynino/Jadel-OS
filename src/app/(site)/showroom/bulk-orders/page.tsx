import type { Metadata } from "next";
import { ShowroomHero } from "@/components/heroes";
import { BulkOrderForm } from "@/components/ShowroomForms";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Bulk & Institutional Orders — JADEL Sports Shop",
  description: "Bulk sportswear, team kits and football equipment for clubs, schools, academies, associations, corporates and wholesale buyers.",
  alternates: { canonical: "/showroom/bulk-orders" },
};
export const revalidate = 300;

const WHO = ["Football clubs", "Schools", "Academies", "Sports associations", "Corporate organisations", "Wholesale customers"];

export default async function BulkOrdersPage() {
  const s = await getSettings();
  return (
    <>
      <ShowroomHero eyebrow="Bulk & institutional supply" title="Supplying teams, schools and organisations" text="Large quantities, customised kits or regular supply arrangements — tell us what you need." />
      <section className="container-x grid gap-12 py-16 lg:grid-cols-[1fr_1.5fr]">
        <div>
          <h2 className="sr-display text-2xl text-sr-navy">Who we work with</h2>
          <ul className="mt-5 grid grid-cols-2 gap-2">
            {WHO.map((w) => <li key={w} className="rounded-md bg-sr-mist px-4 py-3 text-sm font-medium text-sr-navy">{w}</li>)}
          </ul>
          <h2 className="sr-display mt-10 text-2xl text-sr-navy">What we can help with</h2>
          <ul className="mt-4 grid gap-2 text-ink/80">
            <li>• Large orders of kits, training wear and equipment</li>
            <li>• Customised kits with names, numbers and branding</li>
            <li>• Regular or seasonal supply arrangements</li>
          </ul>
          <div className="mt-8"><WhatsAppButton number={s.showroom_whatsapp} text="Hello JADEL Sports Shop, I would like to discuss a bulk order for my organisation." /></div>
        </div>
        <div className="rounded-2xl bg-white p-6 ring-1 ring-ink/[0.08] sm:p-8">
          <h2 className="sr-display text-3xl text-sr-navy">Bulk order enquiry</h2>
          <p className="mb-6 mt-1 text-muted">We’ll reply with availability and a quote.</p>
          <BulkOrderForm />
        </div>
      </section>
    </>
  );
}
