import type { Metadata } from "next";
import { JadelHero } from "@/components/heroes";

export const metadata: Metadata = {
  title: "Privacy & Child Safeguarding",
  description: "How JADEL handles enquiry data and protects children’s privacy, including photo consent.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <JadelHero eyebrow="Privacy" title="Privacy & child safeguarding" />
      <section className="container-x max-w-3xl py-12">
        <div className="prose-news text-lg text-ink/85">
          <h2>What we collect</h2>
          <p>When you send an enquiry we collect the details you enter in the form — for example your name, phone number, email address and message. For Academy registration enquiries we also ask for the player’s name, age, gender and preferred branch. We do not ask for any other sensitive information.</p>
          <h2>How we use it</h2>
          <p>We use these details only to respond to your enquiry and, if you go ahead, to arrange registration or your order. We do not sell your details or share them for marketing.</p>
          <h2>Children’s privacy</h2>
          <p>Children’s personal details are never published on this website. Enquiries are visible only to authorised JADEL administrators.</p>
          <h2>Photos of players</h2>
          <p>We obtain a parent or guardian’s consent before publishing identifiable photographs or profiles of players. If you would like a photo removed, contact us and we will take it down.</p>
          <h2>Contact</h2>
          <p>To ask about, correct or delete your information, please contact us through the Contact page.</p>
        </div>
        <p className="mt-10 text-sm text-muted">This notice will be finalised and approved by JADEL before launch.</p>
      </section>
    </>
  );
}
