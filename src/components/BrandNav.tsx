"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ACADEMY = [
  ["/academy", "Overview"], ["/academy/programmes", "Programmes"], ["/academy/achievements", "Achievements"],
  ["/academy/2034-world-cup-project", "2034 Project"], ["/academy/gallery", "Gallery"],
] as const;
const SHOWROOM = [
  ["/shop", "Shop home"], ["/shop/all", "All products"], ["/shop/jerseys-and-team-kits", "Kits"], ["/shop/football-boots", "Boots"],
  ["/shop/basketball", "Basketball"], ["/shop/tennis", "Tennis"], ["/shop/tracksuits-and-training-wear", "Training wear"],
  ["/shop/sports-shoes-and-sneakers", "Sneakers"], ["/shop/sports-accessories", "Accessories"], ["/showroom/custom-team-kits", "Custom team kits"],
] as const;

export function BrandNav({ brand }: { brand: "academy" | "showroom" }) {
  const pathname = usePathname();
  const items = brand === "academy" ? ACADEMY : SHOWROOM;
  const isActive = (h: string) => (h === "/academy" || h === "/showroom" || h === "/shop" ? pathname === h : pathname.startsWith(h));
  const academy = brand === "academy";
  return (
    <div className={academy ? "bg-ac-navy text-white" : "border-b border-line bg-white text-sr-navy"}>
      <div className="container-x flex items-center gap-4">
        <span className={`hidden shrink-0 py-3 text-sm md:inline ${academy ? "ac-display text-base text-ac-yellow" : "sr-display text-sr-red"}`}>
          {academy ? "Football Academy" : "JADEL FA Sports"}
        </span>
        <nav aria-label={academy ? "Academy" : "Shop"} className="-mx-1 flex min-w-0 flex-1 gap-1 overflow-x-auto py-2 [scrollbar-width:none]">
          {items.map(([href, label]) => (
            <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined}
              className={`shrink-0 rounded-md px-3 py-1.5 text-sm font-medium ${
                academy
                  ? isActive(href) ? "bg-white/10 text-ac-yellow" : "text-white/80 hover:text-white"
                  : isActive(href) ? "bg-sr-mist text-sr-red" : "text-sr-navy/75 hover:text-sr-navy"}`}>
              {label}
            </Link>
          ))}
        </nav>
        {academy && (
          <Link href="/academy/register"
            className={`hidden shrink-0 rounded-md px-3.5 py-1.5 text-sm font-semibold sm:inline-flex ${academy ? "bg-ac-yellow text-ac-deep" : "bg-sr-red text-white"}`}>
            Register
          </Link>
        )}
      </div>
    </div>
  );
}
