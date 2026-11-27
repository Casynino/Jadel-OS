import type { Metadata } from "next";
import { AcademyHero } from "@/components/heroes";
import { ProgrammeCard } from "@/components/cards";
import { PROGRAMMES } from "@/lib/content";

export const metadata: Metadata = {
  title: "Academy Programmes — Kindergarten to Under-15",
  description: "JADEL Football Academy programmes: kindergarten football, Under-7 to Under-15, girls’ and boys’ football, international tours and professional player development.",
  alternates: { canonical: "/academy/programmes" },
};

export default function ProgrammesPage() {
  return (
    <>
      <AcademyHero eyebrow="Academy programmes" title="A pathway for every young player"
        text="From a first kick in kindergarten to performance training at Under-15 — for girls and boys." />
      <section className="container-x py-16">
        <h2 className="ac-display text-4xl text-ac-navy">Age-group development</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PROGRAMMES.filter((p) => p.group === "age").map((p) => <ProgrammeCard key={p.slug} p={p} />)}
        </div>
        <h2 className="ac-display mt-16 text-4xl text-ac-navy">Pathways & opportunities</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PROGRAMMES.filter((p) => p.group === "pathway").map((p) => <ProgrammeCard key={p.slug} p={p} />)}
        </div>
        <p className="mt-10 max-w-2xl text-sm text-muted">Training days, times and fees vary by branch and age group. Send a registration enquiry and our team will share the current details for your branch.</p>
      </section>
    </>
  );
}
