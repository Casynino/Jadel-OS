import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { AcademyHero } from "@/components/heroes";
import { RegistrationForm } from "@/components/RegistrationForm";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Register a Player — JADEL Football Academy",
  description: "Parents and guardians: enquire about enrolling your child at JADEL Football Academy in Harare, Bulawayo or Beijing.",
  alternates: { canonical: "/academy/register" },
};
export const revalidate = 300;

export default async function RegisterPage() {
  const s = await getSettings();
  return (
    <>
      <AcademyHero eyebrow="Registration & enquiries" title="Join JADEL Football Academy" text="Parents and guardians can enquire about enrolling their child. We’ll reply with programme details for your branch." />
      <section className="container-x grid gap-10 py-16 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl bg-white p-6 ring-1 ring-ink/[0.08] sm:p-8">
          <RegistrationForm />
        </div>
        <aside className="grid content-start gap-5">
          <div className="rounded-2xl bg-ac-navy p-6 text-white">
            <h2 className="ac-display text-3xl">Prefer WhatsApp?</h2>
            <p className="mt-2 text-sm text-white/80">{s.academy_whatsapp ? "Message the Academy team directly." : "Our official WhatsApp number will be listed here soon. Please use the form for now."}</p>
            <div className="mt-4"><WhatsAppButton number={s.academy_whatsapp} text="Hello JADEL Football Academy, I would like to enquire about registering my child." /></div>
          </div>
          <div className="rounded-2xl bg-white p-6 ring-1 ring-ink/[0.08]">
            <h2 className="flex items-center gap-2 font-semibold"><ShieldCheck className="h-5 w-5 text-ac-navy" aria-hidden /> Child privacy</h2>
            <p className="mt-2 text-sm text-muted">We collect only what we need to reply. Children’s details are never shown on the website, and we ask for a parent or guardian’s consent before publishing identifiable photos of players.</p>
            <Link href="/privacy" className="mt-3 inline-block text-sm font-semibold underline-offset-4 hover:underline">Privacy & safeguarding</Link>
          </div>
        </aside>
      </section>
    </>
  );
}
