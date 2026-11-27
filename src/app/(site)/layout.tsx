import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SITE } from "@/lib/content";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SportsOrganization",
  name: "JADEL Football Academy",
  alternateName: "JADEL",
  url: SITE.url,
  logo: `${SITE.url}/images/brand/jfa-crest.png`,
  sport: "Soccer",
  areaServed: ["Harare, Zimbabwe", "Bulawayo, Zimbabwe", "Beijing, China"],
  subOrganization: { "@type": "SportingGoodsStore", name: "JADEL Showroom", url: `${SITE.url}/showroom` },
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
