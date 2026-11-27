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

export async function SiteFooter() {
  const s = await getSettings();
  return (
    <footer className="mt-auto border-t border-white/10 bg-ink text-white">
      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-5 py-7 md:grid-cols-3 md:gap-y-8 md:py-10 lg:grid-cols-[1.25fr_1fr_1fr_1fr_1.35fr]">
        <div className="col-span-2 md:col-span-3 lg:col-span-1">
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
        {/* Phone: the menu button already holds every page, so the footer stays short. */}
        <div className="col-span-2 grid gap-4 md:hidden">
          <div className="grid grid-cols-2 gap-3">
            {([["Academy", s.academy_whatsapp], ["Shop", s.showroom_whatsapp]] as const).map(([name, n]) => n && (
              <a key={name} href={`https://wa.me/${digits(n)}`} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center gap-2.5 rounded-xl bg-white/[0.06] px-3.5 text-sm font-semibold ring-1 ring-white/10">
                <MessageCircle className="h-4 w-4 shrink-0 text-[#34c473]" aria-hidden /><span>{name}<span className="sr-only"> on WhatsApp</span></span>
              </a>
            ))}
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-white/70">
            {[["/contact", "Contact"], ["/guide", "How to order"], ["/locations", "Locations"], ["/privacy", "Privacy"]].map(([h, l]) => <Link key={h} href={h} className="py-1 hover:text-white">{l}</Link>)}
          </nav>
        </div>
        <div className="grid content-start gap-4 max-md:hidden md:max-lg:col-span-3 md:max-lg:grid-cols-2">
          <Contact title="Academy" phone={s.academy_phone} whatsapp={s.academy_whatsapp} email={s.academy_email} />
          <Contact title="Shop" phone={s.showroom_phone} whatsapp={s.showroom_whatsapp} email={s.showroom_email} />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-x-8 gap-y-1 py-3 text-xs md:py-4 text-white/50 lg:flex-row lg:justify-between">
          <p className="shrink-0">© {new Date().getFullYear()} JADEL. All rights reserved.</p>
          {s.showroom_address && <p>Shop: {s.showroom_address}</p>}
        </div>
      </div>
    </footer>
  );
}
