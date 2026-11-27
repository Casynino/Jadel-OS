import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { logout } from "../actions-auth";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const CONTENT = [["/admin", "Dashboard"], ["/admin/products", "Products"], ["/admin/news", "News"], ["/admin/gallery", "Gallery"], ["/admin/achievements", "Achievements"], ["/admin/branches", "Branches"]];
const ADMIN = [["/admin/orders", "Shop orders"], ["/admin/enquiries", "Enquiries"], ["/admin/settings", "Contacts & social"], ["/admin/users", "Staff accounts"]];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const links = user.role === "ADMIN" ? [...CONTENT, ...ADMIN] : CONTENT;
  return (
    <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[230px_1fr]">
      <aside className="border-b border-line bg-white lg:sticky lg:top-0 lg:h-dvh lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-4 lg:block">
          <Link href="/admin" className="text-xl font-extrabold tracking-[-0.045em]">JADEL <span className="text-xs font-medium tracking-normal text-muted">Admin</span></Link>
          <Link href="/" className="text-xs text-muted hover:underline lg:mt-1 lg:block" target="_blank">View website ↗</Link>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:grid lg:overflow-visible">
          {links.map(([h, l]) => <Link key={h} href={h} className="shrink-0 whitespace-nowrap rounded-md px-3 py-2 text-sm hover:bg-paper">{l}</Link>)}
        </nav>
        <div className="hidden border-t border-line px-5 py-4 text-sm lg:absolute lg:inset-x-0 lg:bottom-0 lg:block">
          <p className="font-medium">{user.name}</p>
          <p className="text-xs text-muted">{user.role === "ADMIN" ? "Administrator" : "Editor"}</p>
          <form action={logout}><button className="mt-2 text-xs font-semibold text-red-700 hover:underline">Sign out</button></form>
        </div>
      </aside>
      <div className="min-w-0 px-4 py-6 sm:px-8 sm:py-8">
        {children}
        <form action={logout} className="mt-10 lg:hidden"><button className="text-sm font-semibold text-red-700">Sign out ({user.name})</button></form>
      </div>
    </div>
  );
}
