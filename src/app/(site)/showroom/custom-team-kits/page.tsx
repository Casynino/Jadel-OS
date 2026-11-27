import type { Metadata } from "next";
import { Check } from "lucide-react";
import { ShowroomHero } from "@/components/heroes";
import { CustomKitForm } from "@/components/ShowroomForms";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Custom Team Kits & Printing — JADEL Showroom",
  description: "Custom football jerseys and complete team kits with team names, player numbers, club branding and printing for clubs, academies, schools and organisations.",
  alternates: { canonical: "/showroom/custom-team-kits" },
};
export const revalidate = 300;

const OFFER = [
  { t: "Custom football jerseys", d: "Your colours and design on match-quality shirts." },
  { t: "Complete team kits", d: "Shirts, shorts and socks, matched for the whole squad." },
  { t: "Team names & player numbers", d: "Names and numbers printed for every player." },
  { t: "Club or academy branding", d: "Badges, crests and sponsor logos applied to your kit." },
  { t: "Custom printing", d: "Printing on training wear, tracksuits and accessories." },
  { t: "Bulk team orders", d: "Kits for multiple teams, age groups or a whole school." },
];
const STEPS = ["Share your idea — colours, badge, names and numbers", "We confirm options, sizes and quantities with you", "Approve your design and order", "Collect or arrange delivery of your finished kits"];

export default async function CustomKitsPage() {
  const s = await getSettings();
  return (
    <>
      <ShowroomHero eyebrow="Custom teamwear" title="Your team. Your colours. Your kit." text="Clubs, academies, schools and organisations can order customised teamwear — designed around your identity.">
        <a href="#request" className="sr-display inline-flex min-h-12 items-center rounded-md bg-sr-red px-6 text-white hover:bg-sr-red-dark">Request a custom team kit</a>
        <WhatsAppButton number={s.showroom_whatsapp} label="Share your design on WhatsApp" text="Hello JADEL Showroom, I would like a quote for custom team kits. Team: ___ Number of players: ___" />
      </ShowroomHero>

      <section className="container-x py-16">
        <div className="grid gap-px overflow-hidden rounded-md bg-line sm:grid-cols-2 lg:grid-cols-3">
          {OFFER.map((o) => (
            <div key={o.t} className="bg-white p-6">
              <Check className="h-5 w-5 text-sr-red" aria-hidden />
              <h2 className="sr-display mt-3 text-xl text-sr-navy">{o.t}</h2>
              <p className="mt-1 text-sm text-muted">{o.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-sr-navy py-16 text-white">
        <div className="container-x">
          <h2 className="sr-display text-3xl">How it works</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-4">
            {STEPS.map((t, i) => (
              <li key={t} className="rounded-md bg-white/5 p-5 ring-1 ring-white/10">
                <span className="sr-display text-3xl text-[#ff8a8f]">{i + 1}</span>
                <p className="mt-2 text-white/85">{t}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="request" className="container-x scroll-mt-24 py-16">
        <div className="mx-auto max-w-3xl">
          <h2 className="sr-display text-4xl text-sr-navy">Request a custom team kit</h2>
          <p className="mb-8 mt-2 text-muted">Tell us about your team and we’ll come back with options and a quote.</p>
          <CustomKitForm />
        </div>
      </section>
    </>
  );
}
