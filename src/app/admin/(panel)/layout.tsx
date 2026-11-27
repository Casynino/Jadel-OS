import type { Metadata, Viewport } from "next";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logout } from "../actions-auth";
import { AdminSidebar } from "../AdminSidebar";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#070a14" };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const isAdmin = user.role === "ADMIN";
  const [pendingOrders, newEnquiries] = isAdmin
    ? await Promise.all([db.order.count({ where: { status: "PENDING" } }), db.enquiry.count({ where: { status: "NEW" } })])
    : [0, 0];

  const groups = [
    { title: "Main", items: [{ href: "/admin", label: "Home", icon: "home" as const }] },
    ...(isAdmin ? [{ title: "Business", items: [
      { href: "/admin/orders", label: "Shop orders", icon: "orders" as const, badge: pendingOrders },
      { href: "/admin/enquiries", label: "Enquiries", icon: "enquiries" as const, badge: newEnquiries },
    ] }] : []),
    { title: "Website", items: [
      { href: "/admin/products", label: "Products", icon: "products" as const },
      { href: "/admin/news", label: "News", icon: "news" as const },
      { href: "/admin/gallery", label: "Gallery", icon: "gallery" as const },
      { href: "/admin/achievements", label: "Achievements", icon: "trophies" as const },
      { href: "/admin/branches", label: "Branches", icon: "branches" as const },
    ] },
    ...(isAdmin ? [{ title: "Settings", items: [
      { href: "/admin/settings", label: "Contacts & social", icon: "settings" as const },
      { href: "/admin/users", label: "Staff accounts", icon: "users" as const },
    ] }] : []),
  ];

  return (
    <div className="admin relative isolate min-h-dvh text-white">
      <div aria-hidden className="admin-sky" />
      <div className="lg:flex lg:gap-8 lg:p-4">
        <AdminSidebar groups={groups} user={{ name: user.name, role: user.role }} logout={logout} />
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-2 lg:py-4 xl:pr-6">{children}</main>
      </div>
    </div>
  );
}
