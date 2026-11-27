import type { Metadata } from "next";
import { JadelHero } from "@/components/heroes";
import { BranchCard } from "@/components/cards";
import { ShowroomLogo } from "@/components/Logos";
import { getBranches } from "@/lib/queries";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Locations — Beijing, Harare & Bulawayo",
  description: "JADEL Football Academy locations in Beijing (China), Harare and Bulawayo (Zimbabwe), and the JADEL Showroom.",
  alternates: { canonical: "/locations" },
};
export const revalidate = 300;

export default async function LocationsPage() {
  const [branches, s] = await Promise.all([getBranches(), getSettings()]);
  return (
    <>
      <JadelHero eyebrow="Locations" title="China and Zimbabwe, connected by football" />
      <section className="container-x py-12">
        <div className="flex flex-col items-stretch gap-4 rounded-lg bg-ac-navy p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div className="flex-1"><p className="ac-display text-3xl">Beijing</p><p className="text-sm text-white/70">China · since 2017</p></div>
          <div aria-hidden className="flex flex-[2] items-center gap-2"><span className="h-2 w-2 rounded-full bg-ac-yellow" /><span className="h-px flex-1 border-t-2 border-dashed border-ac-yellow/60" /><span className="h-2 w-2 rounded-full bg-ac-yellow" /></div>
          <div className="flex-1 sm:text-right"><p className="ac-display text-3xl">Harare · Bulawayo</p><p className="text-sm text-white/70">Zimbabwe · since 2019</p></div>
        </div>
      </section>
      <section className="container-x pb-12">
        <h2 className="text-2xl font-bold tracking-tight">Football Academy branches</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">{branches.map((b) => <BranchCard key={b.id} b={b} />)}</div>
      </section>
      <section className="container-x pb-20">
        <div className="rounded-lg bg-sr-mist p-8 ring-1 ring-sr-navy/10">
          <ShowroomLogo />
          <h2 className="sr-display mt-4 text-2xl text-sr-navy">Showroom location</h2>
          {s.showroom_address ? (
            <div className="mt-2 text-sr-navy/80">
              <p>{s.showroom_address}</p>
              {s.showroom_hours && <p className="mt-1 text-sm">Hours: {s.showroom_hours}</p>}
              {s.showroom_map_url && <a href={s.showroom_map_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block font-semibold text-sr-blue hover:underline">Get directions</a>}
            </div>
          ) : (
            <p className="mt-2 text-sr-navy/75">The JADEL Showroom address will be published here soon. The Showroom operates separately from the Academy branches.</p>
          )}
        </div>
      </section>
    </>
  );
}
