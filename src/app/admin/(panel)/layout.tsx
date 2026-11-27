import type { Metadata, Viewport } from "next";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logout } from "../actions-auth";
import { AdminSidebar, type NavGroup, type NavItem } from "../AdminSidebar";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#070c18", viewportFit: "cover" };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const isAdmin = user.role === "ADMIN";
  const [newOrders, newEnquiries] = isAdmin
    ? await Promise.all([db.order.count({ where: { status: "PENDING" } }), db.enquiry.count({ where: { status: "NEW" } })])
    : [0, 0];

  const home: NavItem = { href: "/admin", label: "Home", icon: "home" };
  const orders: NavItem = { href: "/admin/orders", label: "Orders", icon: "orders", badge: newOrders };
  const finance: NavItem = { href: "/admin/finance", label: "Finance", icon: "finance" };
  const products: NavItem = { href: "/admin/products", label: "Products", icon: "products" };
  const enquiries: NavItem = { href: "/admin/enquiries", label: "Enquiries", icon: "enquiries", badge: newEnquiries };
  const gallery: NavItem = { href: "/admin/gallery", label: "Gallery", icon: "gallery" };
  const news: NavItem = { href: "/admin/news", label: "News", icon: "news" };

  const groups: NavGroup[] = [
    { title: "Main", items: [home] },
    { title: "Shop", icon: "shop", items: isAdmin ? [orders, finance, products] : [products] },
    { title: "Academy", icon: "academy", items: [...(isAdmin ? [enquiries] : []), { href: "/admin/achievements", label: "Achievements", icon: "trophies" }, gallery, { href: "/admin/branches", label: "Branches", icon: "branches" }] },
    { title: "Website", icon: "website", items: [news] },
    ...(isAdmin ? [{ title: "Settings", icon: "settings" as const, items: [{ href: "/admin/settings", label: "Contacts & social", icon: "settings" as const }, { href: "/admin/users", label: "Staff accounts", icon: "users" as const }] }] : []),
  ];
  const tabs = isAdmin ? [home, orders, finance, enquiries, products] : [home, products, news, gallery];
  const today = new Date().toLocaleDateString("en-GB", { timeZone: "Africa/Harare", weekday: "short", day: "numeric", month: "short" });

  return (
    <div className="admin relative isolate min-h-dvh text-white">
      <div aria-hidden className="admin-sky print:hidden" />
      <div className="lg:flex lg:gap-8 lg:p-3">
        <AdminSidebar groups={groups} tabs={tabs} user={{ name: user.name, role: user.role }} logout={logout} today={today} />
        <main className="min-w-0 flex-1 overflow-x-clip px-3 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-[calc(4.75rem+env(safe-area-inset-top))] sm:px-5 lg:px-0 lg:pb-10 lg:pr-2 lg:pt-3">
          <div className="mx-auto w-full max-w-[1760px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
