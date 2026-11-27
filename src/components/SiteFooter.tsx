import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { Label } from "./Label";
import { SocialLinks } from "./Social";

function Contact({ phone, whatsapp, email, address }: { phone?: string; whatsapp?: string; email?: string; address?: string }) {
  if (!phone && !whatsapp && !email && !address) return <p className="text-sm text-white/55">Contact details coming soon</p>;
  return (
    <ul className="grid gap-1.5 text-sm text-white/70">
      {phone && <li><a className="hover:text-white" href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a></li>}
      {whatsapp && <li><a className="hover:text-white" href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}>WhatsApp {whatsapp}</a></li>}
      {email && <li><a className="hover:text-white" href={`mailto:${email}`}>{email}</a></li>}
      {address && <li>{address}</li>}
    </ul>
  );
}

const COLS = [
  { tone: "academy" as const, title: "Football Academy", links: [["/academy", "About the Academy"], ["/academy/programmes", "Programmes"], ["/academy/achievements", "Achievements"], ["/academy/2034-world-cup-project", "2034 World Cup Project"], ["/academy/register", "Register a player"]] },
  { tone: "shop" as const, title: "JADEL FA Sports", links: [["/shop", "Shop home"], ["/shop/all", "All products"], ["/showroom/custom-team-kits", "Custom team kits"], ["/showroom/bulk-orders", "Bulk orders"], ["/shop/cart", "Your bag"]] },
  { tone: "jadel" as const, title: "JADEL", links: [["/about", "About JADEL"], ["/locations", "Locations"], ["/news", "News"], ["/contact", "Contact"], ["/privacy", "Privacy and safeguarding"]] },
];

export async function SiteFooter() {
  const s = await getSettings();
  return (
    <footer className="mt-auto bg-ink text-white">
      <div className="container-x grid gap-12 py-16 lg:grid-cols-[1.2fr_2fr]">
        <div>
          <p className="ac-display text-5xl leading-none">JADEL</p>
          <p className="mt-4 max-w-xs text-sm text-white/65">Youth football development and sports supply — Beijing, Harare and Bulawayo.</p>
          <SocialLinks settings={s} className="mt-6" />
        </div>
        <div className="grid gap-10 sm:grid-cols-3">
          {COLS.map((c) => (
            <div key={c.title}>
              <Label tone={c.tone} dark>{c.title}</Label>
              <ul className="mt-4 grid gap-2.5 text-sm">
                {c.links.map(([h, l]) => <li key={h}><Link href={h} className="text-white/75 transition-colors hover:text-white">{l}</Link></li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="container-x grid gap-8 border-t border-white/10 py-10 sm:grid-cols-2">
        <div><p className="mb-3 text-sm font-semibold">Academy contact</p><Contact phone={s.academy_phone} whatsapp={s.academy_whatsapp} email={s.academy_email} /></div>
        <div><p className="mb-3 text-sm font-semibold">Shop contact</p><Contact phone={s.showroom_phone} whatsapp={s.showroom_whatsapp} email={s.showroom_email} address={s.showroom_address} /></div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-white/45 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} JADEL. All rights reserved.</p>
          <p>Delivery in Harare · Orders confirmed on WhatsApp</p>
        </div>
      </div>
    </footer>
  );
}
