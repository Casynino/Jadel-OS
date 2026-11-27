import type { Metadata } from "next";
import Link from "next/link";
import { JadelHero } from "@/components/heroes";
import { AcademyLogo, ShowroomLogo } from "@/components/Logos";
import { EnquiryForm } from "@/components/EnquiryForm";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Contact JADEL",
  description: "Contact JADEL Football Academy and JADEL Showroom — phone, WhatsApp, email and enquiry forms.",
  alternates: { canonical: "/contact" },
};
export const revalidate = 300;

function Lines({ items }: { items: [string, string | undefined, string?][] }) {
  const shown = items.filter(([, v]) => v);
  if (!shown.length) return <p className="text-sm opacity-75">Official contact details will be published here soon. Please use the enquiry form.</p>;
  return (
    <dl className="grid gap-2 text-sm">
      {shown.map(([k, v, href]) => (
        <div key={k} className="flex gap-2"><dt className="w-24 shrink-0 opacity-70">{k}</dt><dd>{href ? <a className="font-medium hover:underline" href={href}>{v}</a> : v}</dd></div>
      ))}
    </dl>
  );
}

export default async function ContactPage() {
  const s = await getSettings();
  return (
    <>
      <JadelHero eyebrow="Contact us" title="Talk to the right team" text="Reach the Football Academy or the Showroom directly, or send us a general enquiry." />
      <section className="container-x grid gap-5 py-12 md:grid-cols-2">
        <div data-brand="academy" className="rounded-lg bg-ac-navy p-8 text-white">
          <AcademyLogo light />
          <div className="mt-6"><Lines items={[
            ["Phone", s.academy_phone, s.academy_phone && `tel:${s.academy_phone.replace(/\s/g, "")}`],
            ["WhatsApp", s.academy_whatsapp],
            ["Email", s.academy_email, s.academy_email && `mailto:${s.academy_email}`],
          ]} /></div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/academy/register" className="ac-display inline-flex min-h-11 items-center rounded-md bg-ac-yellow px-5 text-lg text-ac-deep">Registration enquiry</Link>
            <WhatsAppButton number={s.academy_whatsapp} text="Hello JADEL Football Academy," />
          </div>
        </div>
        <div data-brand="showroom" className="rounded-lg bg-sr-mist p-8 text-sr-navy ring-1 ring-sr-navy/10">
          <ShowroomLogo />
          <div className="mt-6"><Lines items={[
            ["Phone", s.showroom_phone, s.showroom_phone && `tel:${s.showroom_phone.replace(/\s/g, "")}`],
            ["WhatsApp", s.showroom_whatsapp],
            ["Email", s.showroom_email, s.showroom_email && `mailto:${s.showroom_email}`],
            ["Address", s.showroom_address],
            ["Hours", s.showroom_hours],
          ]} /></div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/showroom/bulk-orders" className="sr-display inline-flex min-h-11 items-center rounded-md bg-sr-red px-5 text-white">Order enquiry</Link>
            <WhatsAppButton number={s.showroom_whatsapp} text="Hello JADEL Showroom," />
          </div>
        </div>
      </section>
      <section className="container-x pb-20">
        <div className="mx-auto max-w-3xl rounded-lg bg-white p-6 ring-1 ring-line sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight">General enquiry</h2>
          <p className="mb-6 mt-1 text-muted">Partnerships, sponsorship, media or anything else.</p>
          <EnquiryForm type="GENERAL" tone="jadel" submitLabel="Send message" fields={[
            { name: "name", label: "Your name", required: true },
            { name: "organisation", label: "Organisation (optional)" },
            { name: "phone", label: "Phone / WhatsApp", type: "tel", hint: "Phone or email is required" },
            { name: "email", label: "Email", type: "email" },
            { name: "productRef", label: "Subject", type: "select", options: ["Football Academy", "Showroom", "Partnership or sponsorship", "Media", "Other"], full: true },
            { name: "message", label: "Message", type: "textarea" },
          ]} />
        </div>
      </section>
    </>
  );
}
