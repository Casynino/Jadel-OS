import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { PROGRAMMES } from "@/lib/content";
import { RegistrationForm } from "@/components/RegistrationForm";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { getSettings } from "@/lib/settings";
import { getBranches } from "@/lib/queries";

export const revalidate = 300;
export function generateStaticParams() { return PROGRAMMES.map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = PROGRAMMES.find((x) => x.slug === slug);
  if (!p) return {};
  return { title: `${p.name} Football Programme`, description: `${p.short} JADEL Football Academy — ${p.ageGroup}.`, alternates: { canonical: `/academy/programmes/${p.slug}` }, openGraph: { images: [p.image] } };
}

export default async function ProgrammePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = PROGRAMMES.find((x) => x.slug === slug);
  if (!p) notFound();
  const [s, branches] = await Promise.all([getSettings(), getBranches()]);

  return (
    <>
      <section className="bg-ac-deep text-white">
        <div className="container-x grid gap-10 py-14 lg:grid-cols-2 lg:items-center lg:py-20">
          <div>
            <Link href="/academy/programmes" className="text-sm text-white/70 hover:text-white">← All programmes</Link>
            <p className="ac-display mt-6 inline-block rounded bg-ac-yellow px-2 py-1 text-base text-ac-deep">{p.ageGroup}</p>
            <h1 className="ac-display mt-4 text-5xl sm:text-7xl">{p.name}</h1>
            <p className="mt-5 max-w-xl text-lg text-white/85">{p.description}</p>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
            <Image src={p.image} alt={p.imageAlt} fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>

      <section className="container-x grid gap-12 py-16 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="ac-display text-4xl text-ac-navy">Training objectives</h2>
          <ul className="mt-6 grid gap-3">
            {p.objectives.map((o) => (
              <li key={o} className="flex gap-3 rounded-md bg-white p-4 ring-1 ring-ink/[0.08]">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-ac-navy" aria-hidden /><span>{o}</span>
              </li>
            ))}
          </ul>
          <h2 className="ac-display mt-10 text-3xl text-ac-navy">Where</h2>
          <ul className="mt-3 grid gap-1 text-ink/80">
            {branches.map((b) => <li key={b.id}>{b.name} — {b.address ?? `${b.city}, ${b.country}`}</li>)}
          </ul>
          <p className="mt-4 text-sm text-muted">Availability, schedules and fees are confirmed per branch on enquiry.</p>
          <div className="mt-6"><WhatsAppButton number={s.academy_whatsapp} text={`Hello JADEL Football Academy, I would like to enquire about the ${p.name} programme.`} /></div>
        </div>
        <div className="rounded-2xl bg-white p-6 ring-1 ring-ink/[0.08] sm:p-8">
          <h2 className="ac-display text-4xl text-ac-navy">Register interest</h2>
          <p className="mb-6 mt-2 text-muted">Tell us about the player and we’ll get back to you.</p>
          <RegistrationForm programme={p.name} />
        </div>
      </section>
    </>
  );
}
