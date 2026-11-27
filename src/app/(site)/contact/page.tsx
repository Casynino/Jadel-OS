import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Mail, MapPin, MessageCircle, Phone, Clock } from "lucide-react";
import { Label } from "@/components/Label";
import { AcademyLogo, ShowroomLogo } from "@/components/Logos";
import { EnquiryForm } from "@/components/EnquiryForm";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Contact JADEL",
  description: "Contact JADEL Football Academy and JADEL FA Sports — phone, WhatsApp, email and enquiry forms.",
  alternates: { canonical: "/contact" },
};
export const revalidate = 300;

const PANEL = "overflow-hidden rounded-2xl bg-[#0b1220]/90 ring-1 ring-white/10";
const digits = (n: string) => n.replace(/\D/g, "");
/** 263786175049 reads as +263 78 617 5049. Anything else is shown as staff typed it. */
const pretty = (n: string) => digits(n).replace(/^263(\d{2})(\d{3})(\d{4})$/, "+263 $1 $2 $3").replace(/^(\d+)$/, n);

type Way = { icon: typeof Phone; name: string; value: string; href?: string; external?: boolean };

function ways(phone?: string, whatsapp?: string, email?: string, greeting = ""): Way[] {
  const list: (Way | false)[] = [
    !!whatsapp && { icon: MessageCircle, name: "WhatsApp", value: pretty(whatsapp), href: `https://wa.me/${digits(whatsapp)}?text=${encodeURIComponent(greeting)}`, external: true },
    !!phone && { icon: Phone, name: "Call", value: phone, href: `tel:${phone.replace(/\s/g, "")}` },
    !!email && { icon: Mail, name: "Email", value: email, href: `mailto:${email}` },
  ];
  return list.filter((w): w is Way => !!w);
}

/** One contact detail: the whole row is the button. */
function Row({ w }: { w: Way }) {
  const body = (
    <>
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${w.name === "WhatsApp" ? "bg-[#1f9d55] text-white" : "bg-white/[0.08] text-white"}`}><w.icon className="h-5 w-5" aria-hidden /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-white/55">{w.name}</span>
        <span className="block break-words text-[15px] font-semibold leading-snug">{w.value}</span>
      </span>
      {w.href && <ChevronRight className="h-4 w-4 shrink-0 text-white/35 group-hover:text-white" aria-hidden />}
    </>
  );
  const cls = "group flex min-h-[4.25rem] items-center gap-4 px-5 py-3 sm:px-7";
  return w.href ? <a href={w.href} {...(w.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={`${cls} transition-colors hover:bg-white/[0.05]`}>{body}</a> : <div className={cls}>{body}</div>;
}

function Team({ logo, text, list, action }: { logo: React.ReactNode; text: string; list: Way[]; action: { href: string; label: string; cls: string } }) {
  return (
    <section className={`${PANEL} flex flex-col`}>
      <div className="flex min-h-28 flex-col justify-center border-b border-white/10 px-5 py-5 sm:px-7">
        {logo}
        <p className="mt-2 text-sm text-white/65">{text}</p>
      </div>
      <div className="flex-1 divide-y divide-white/[0.08]">
        {list.length ? list.map((w) => <Row key={w.name} w={w} />) : <p className="px-5 py-6 text-sm text-white/70 sm:px-7">Official contact details will be published here soon. Please use the enquiry form.</p>}
      </div>
      <div className="border-t border-white/10 p-5 sm:px-7"><Link href={action.href} className={`btn ${action.cls} w-full`}>{action.label}</Link></div>
    </section>
  );
}

export default async function ContactPage() {
  const s = await getSettings();
  const socials = [
    ["Academy on Facebook", s.facebook_url], ["Shop on Facebook", s.facebook_shop_url], ["Instagram", s.instagram_url], ["TikTok", s.tiktok_url], ["YouTube", s.youtube_url],
  ].filter((x): x is [string, string] => !!x[1]);
  return (
    <div data-page="contact" className="container-x pb-20 text-white">
      <header className="pb-8 pt-8 sm:pt-12">
        <Label dark>Contact us</Label>
        <h1 className="ac-display ac-heavy mt-3 text-[3.25rem] leading-[0.92] sm:text-7xl">Talk to the right team</h1>
        <p className="mt-4 max-w-xl text-base text-white/80 sm:text-lg">Reach the Football Academy or the shop directly, or send us a general enquiry.</p>
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        <Team logo={<AcademyLogo light />} text="Joining, programmes, branches and tours."
          list={ways(s.academy_phone, s.academy_whatsapp, s.academy_email, "Hello JADEL Football Academy,")}
          action={{ href: "/academy/register", label: "Registration enquiry", cls: "btn-academy" }} />
        <Team logo={<ShowroomLogo light />} text="Orders, stock, team kits and bulk supply."
          list={ways(s.showroom_phone, s.showroom_whatsapp, s.showroom_email, "Hello JADEL FA Sports,")}
          action={{ href: "/showroom/bulk-orders", label: "Order enquiry", cls: "btn-shop" }} />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.45fr_1fr]">
        <section className={`${PANEL} p-5 sm:p-8`}>
          <h2 className="ac-display text-4xl">General enquiry</h2>
          <p className="mb-6 mt-2 text-white/65">Partnerships, sponsorship, media or anything else.</p>
          <EnquiryForm type="GENERAL" tone="jadel" submitLabel="Send message" fields={[
            { name: "name", label: "Your name", required: true },
            { name: "organisation", label: "Organisation (optional)" },
            { name: "phone", label: "Phone / WhatsApp", type: "tel", hint: "Phone or email is required" },
            { name: "email", label: "Email", type: "email" },
            { name: "productRef", label: "Subject", type: "select", options: ["Football Academy", "Shop", "Partnership or sponsorship", "Media", "Other"], full: true },
            { name: "message", label: "Message", type: "textarea" },
          ]} />
        </section>

        <section className={`${PANEL} flex flex-col`}>
          <div className="relative min-h-60 flex-1">
            <Image src="/images/shop/storefront.jpg" alt="The JADEL FA Sports shop in Emerald Hill, Harare" fill sizes="(min-width:1024px) 520px, 100vw" className="object-cover object-[50%_72%]" />
          </div>
          <div className="p-5 sm:p-7">
            <h2 className="ac-display text-4xl">Visit the shop</h2>
            <ul className="mt-4 grid gap-3 text-[15px] text-white/85">
              {s.showroom_address && <li className="flex gap-3"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-white/55" aria-hidden />{s.showroom_address}</li>}
              {s.showroom_hours && <li className="flex gap-3"><Clock className="mt-0.5 h-5 w-5 shrink-0 text-white/55" aria-hidden />{s.showroom_hours}</li>}
            </ul>
            <div className="mt-5 flex flex-wrap gap-3">
              {s.showroom_map_url && <a href={s.showroom_map_url} target="_blank" rel="noopener noreferrer" className="btn btn-light">Get directions</a>}
              <Link href="/locations" className="btn btn-ghost">All locations</Link>
            </div>
            {socials.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-1 border-t border-white/10 pt-4 text-sm">
                {socials.map(([label, href]) => <li key={label}><a href={href} target="_blank" rel="noopener noreferrer" className="inline-block py-1.5 font-medium text-white/75 hover:text-white">{label}</a></li>)}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
