import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { AcademyLogo, ShowroomLogo } from "./Logos";
import { SocialLinks } from "./Social";

function ContactLines({ phone, whatsapp, email, address }: { phone?: string; whatsapp?: string; email?: string; address?: string }) {
  const any = phone || whatsapp || email || address;
  if (!any) return <p className="text-sm text-white/60">Contact details coming soon. Use the enquiry form and we’ll get back to you.</p>;
  return (
    <ul className="grid gap-1 text-sm text-white/80">
      {phone && <li>Tel: <a className="hover:text-white" href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a></li>}
      {whatsapp && <li>WhatsApp: <a className="hover:text-white" href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}>{whatsapp}</a></li>}
      {email && <li>Email: <a className="hover:text-white" href={`mailto:${email}`}>{email}</a></li>}
      {address && <li>{address}</li>}
    </ul>
  );
}

export async function SiteFooter() {
  const s = await getSettings();
  return (
    <footer className="mt-auto bg-ink text-white">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <p className="text-2xl font-extrabold tracking-[-0.045em]">JADEL</p>
          <p className="mt-3 max-w-xs text-sm text-white/70">Grassroots football development and sports supply, from Beijing to Zimbabwe.</p>
          <SocialLinks settings={s} className="mt-5" />
        </div>
        <div className="grid content-start gap-4 border-t-2 border-ac-yellow pt-5">
          <AcademyLogo light size={36} />
          <ContactLines phone={s.academy_phone} whatsapp={s.academy_whatsapp} email={s.academy_email} />
          <ul className="grid gap-1 text-sm">
            <li><Link className="text-white/80 hover:text-white" href="/academy/programmes">Programmes</Link></li>
            <li><Link className="text-white/80 hover:text-white" href="/academy/register">Register a player</Link></li>
          </ul>
        </div>
        <div className="grid content-start gap-4 border-t-2 border-sr-red pt-5">
          <ShowroomLogo light />
          <ContactLines phone={s.showroom_phone} whatsapp={s.showroom_whatsapp} email={s.showroom_email} address={s.showroom_address} />
          <ul className="grid gap-1 text-sm">
            <li><Link className="text-white/80 hover:text-white" href="/showroom/catalogue">Product catalogue</Link></li>
            <li><Link className="text-white/80 hover:text-white" href="/showroom/custom-team-kits">Custom team kits</Link></li>
          </ul>
        </div>
        <div className="grid content-start gap-2 border-t-2 border-white/20 pt-5 text-sm">
          <p className="mb-1 font-semibold">JADEL</p>
          {[["/about", "About JADEL"], ["/locations", "Locations"], ["/news", "News & Media"], ["/contact", "Contact us"], ["/privacy", "Privacy & child safeguarding"]].map(([h, l]) => (
            <Link key={h} href={h} className="text-white/80 hover:text-white">{l}</Link>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-5 text-xs text-white/50 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} JADEL. All rights reserved.</p>
          <p>Beijing · Harare · Bulawayo</p>
        </div>
      </div>
    </footer>
  );
}
