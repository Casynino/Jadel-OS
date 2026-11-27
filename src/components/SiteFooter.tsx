import Link from "next/link";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { Label } from "./Label";
import { SocialLinks } from "./Social";

const digits = (n: string) => n.replace(/\D/g, "");
/** 263786175049 reads as +263 78 617 5049. Anything else is shown as staff typed it. */
const pretty = (n: string) => digits(n).replace(/^263(\d{2})(\d{3})(\d{4})$/, "+263 $1 $2 $3").replace(/^(\d+)$/, n);

function Contact({ title, phone, whatsapp, email }: { title: string; phone?: string; whatsapp?: string; email?: string }) {
  const link = "inline-flex items-center gap-2 py-0.5 text-white/75 transition-colors hover:text-white";
  return (
    <div className="text-sm">
      <p className="font-semibold">{title}</p>
      {!phone && !whatsapp && !email && <p className="mt-1 text-white/55">Contact details coming soon</p>}
      <ul className="mt-1.5 grid justify-items-start gap-0.5">
        {whatsapp && <li><a className={link} href={`https://wa.me/${digits(whatsapp)}`} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4 text-[#34c473]" aria-label="WhatsApp" />{pretty(whatsapp)}</a></li>}
        {phone && (!whatsapp || digits(phone) !== digits(whatsapp)) && <li><a className={link} href={`tel:${phone.replace(/\s/g, "")}`}><Phone className="h-4 w-4 text-white/45" aria-label="Call" />{phone}</a></li>}
        {email && <li><a className={`${link} break-all`} href={`mailto:${email}`}><Mail className="h-4 w-4 shrink-0 text-white/45" aria-label="Email" />{email}</a></li>}
      </ul>
    </div>
  );
}

const COLS = [
  { tone: "academy" as const, title: "Football Academy", links: [["/academy", "About the Academy"], ["/academy/programmes", "Programmes"], ["/academy/achievements", "Achievements"], ["/academy/2034-world-cup-project", "2034 World Cup Project"], ["/academy/register", "Register a player"]] },
  { tone: "shop" as const, title: "JADEL FA Sports", links: [["/shop", "Shop home"], ["/shop/all", "All products"], ["/showroom/custom-team-kits", "Custom team kits"], ["/showroom/bulk-orders", "Bulk orders"], ["/shop/cart", "Your bag"]] },
  { tone: "jadel" as const, title: "JADEL", links: [["/about", "About JADEL"], ["/locations", "Locations"], ["/news", "News"], ["/contact", "Contact"], ["/guide", "How to order"], ["/privacy", "Privacy and safeguarding"]] },
];

const PHONE = [
  { tone: "academy" as const, title: "Academy", links: [["/academy", "About"], ["/academy/programmes", "Programmes"], ["/academy/achievements", "Trophies"], ["/academy/2034-world-cup-project", "2034 Project"], ["/academy/register", "Register"]] },
  { tone: "shop" as const, title: "Shop", links: [["/shop", "Shop home"], ["/shop/all", "All products"], ["/showroom/custom-team-kits", "Team kits"], ["/guide", "How to order"], ["/contact", "Contact"]] },
];

export async function SiteFooter() {
  const s = await getSettings();
  const wa = (n: string) => `https://wa.me/${digits(n)}`;
  type Touch = { name: string; value: string; href?: string; wide?: boolean };
  const touch = ([
    s.academy_whatsapp && { name: "Academy WhatsApp", value: pretty(s.academy_whatsapp), href: wa(s.academy_whatsapp) },
    s.showroom_whatsapp && { name: "Shop WhatsApp", value: pretty(s.showroom_whatsapp), href: wa(s.showroom_whatsapp) },
    (s.showroom_email || s.academy_email) && { name: "Email", value: (s.showroom_email || s.academy_email)!, href: `mailto:${s.showroom_email || s.academy_email}`, wide: true },
    s.showroom_address && { name: "Visit the shop", value: s.showroom_address, wide: true },
  ] as (Touch | "" | undefined)[]).filter((t): t is Touch => !!t);
  return (
    <footer className="mt-auto border-t border-white/10 bg-ink text-white">
      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-5 pb-4 pt-10 md:grid-cols-3 md:gap-y-8 md:py-10 lg:grid-cols-[1.25fr_1fr_1fr_1fr_1.35fr]">
        <div className="col-span-2 max-md:hidden md:col-span-3 lg:col-span-1">
          <p className="ac-display text-4xl leading-none">JADEL</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/65">Youth football development and sports supply in Beijing, Harare and Bulawayo.</p>
          <SocialLinks settings={s} className="mt-3" />
        </div>
        {COLS.map((c) => (
          <nav key={c.title} aria-label={c.title} className="max-md:hidden">
            <Label tone={c.tone} dark>{c.title}</Label>
            <ul className="mt-3 grid gap-x-6 gap-y-1 text-sm">
              {c.links.map(([h, l]) => <li key={h}><Link href={h} className="inline-block py-0.5 text-white/70 transition-colors hover:text-white">{l}</Link></li>)}
            </ul>
          </nav>
        ))}
        {/* Phone: two calm columns of links, then how to reach us, each with a small label over the value. */}
        <div className="col-span-2 grid gap-9 md:hidden">
          <div className="grid grid-cols-2 gap-x-6">
            {PHONE.map((c) => (
              <nav key={c.title} aria-label={c.title}>
                <Label tone={c.tone} dark>{c.title}</Label>
                <ul className="mt-4 grid gap-3 text-[17px] text-white/85">
                  {c.links.map(([h, l]) => <li key={h}><Link href={h} className="inline-block py-0.5 hover:text-white">{l}</Link></li>)}
                </ul>
              </nav>
            ))}
          </div>
          <div>
            <Label dark>Get in touch</Label>
            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-5">
              {touch.map((t) => (
                <div key={t.name} className={t.wide ? "col-span-2" : ""}>
                  <dt className="text-sm text-white/50">{t.name}</dt>
                  <dd className="mt-0.5 break-words text-[17px] text-white">{t.href ? <a href={t.href} {...(t.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{t.value}</a> : t.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="grid content-start gap-4 max-md:hidden md:max-lg:col-span-3 md:max-lg:grid-cols-2">
          <Contact title="Academy" phone={s.academy_phone} whatsapp={s.academy_whatsapp} email={s.academy_email} />
          <Contact title="Shop" phone={s.showroom_phone} whatsapp={s.showroom_whatsapp} email={s.showroom_email} />
        </div>
      </div>
      {/* Phone: the name, large and quiet, closes the page. */}
      <p aria-hidden className="ac-display ac-heavy select-none overflow-hidden text-center text-[31vw] leading-[0.8] text-white/[0.07] md:hidden">JADEL</p>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-x-8 gap-y-1 py-4 text-xs text-white/50 lg:flex-row lg:justify-between">
          <p className="shrink-0">© {new Date().getFullYear()} JADEL. All rights reserved.</p>
          {s.showroom_address && <p className="max-md:hidden">Shop: {s.showroom_address}</p>}
        </div>
      </div>
    </footer>
  );
}
