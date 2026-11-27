import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Log in", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#0b1220" };

/**
 * Staff sign-in. Always dark, over a real academy photo, so the first screen staff
 * see belongs to JADEL rather than looking like a bought template.
 * On a phone the form comes first; the photo stays as a quiet backdrop.
 */
export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/admin");
  return (
    <div className="relative isolate min-h-dvh overflow-hidden bg-ink text-white">
      <Image src="/images/academy/squad-photo-harare.jpg" alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-50" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/85 to-ink/40" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-transparent to-ink/60" />

      <div className="flex min-h-dvh flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
        <header className="flex items-center justify-between px-5 py-5 sm:px-10">
          <Link href="/" className="ac-display text-[1.75rem] leading-none">JADEL</Link>
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-white/75 transition-colors hover:bg-white/10 hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Back to website
          </Link>
        </header>

        <main className="flex flex-1 items-center px-5 pb-16 sm:px-10">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1fr_400px]">
            <div className="hidden lg:block">
              <p className="flex items-center gap-2.5 text-sm font-medium text-white/75"><span aria-hidden className="h-0.5 w-4 bg-ac-yellow" />Football Academy<span aria-hidden className="ml-3 h-0.5 w-4 bg-sr-red" />JADEL FA Sports</p>
              <h1 className="ac-display mt-5 text-7xl leading-[0.92]">Log in</h1>
              <p className="mt-5 max-w-md text-lg text-white/75">Manage registrations, shop orders, products, news and the gallery for JADEL.</p>
              <dl className="mt-12 flex gap-12">
                <div><dt className="ac-display text-4xl">3</dt><dd className="mt-1 text-sm text-white/60">Branches</dd></div>
                <div><dt className="ac-display text-4xl">2017</dt><dd className="mt-1 text-sm text-white/60">Started in Beijing</dd></div>
              </dl>
            </div>

            <div className="mx-auto w-full max-w-sm lg:max-w-none">
              <div className="mb-8 text-center lg:hidden">
                <Image src="/images/brand/jfa-crest.png" alt="" width={64} height={71} className="mx-auto" />
                <h1 className="ac-display mt-4 text-5xl">Log in</h1>
                <p className="mt-2 text-sm text-white/70">One gate for the JADEL team</p>
              </div>
              <div className="rounded-[20px] bg-white p-6 text-ink shadow-[0_24px_64px_-24px_rgb(0_0_0/0.6)] sm:p-8">
                <h2 className="text-xl font-semibold">Sign in</h2>
                <p className="mt-1 text-sm text-muted">Use the email and password JADEL gave you.</p>
                <LoginForm />
              </div>
              <p className="mt-6 text-center text-xs text-white/50">For the JADEL team. Parents and customers don’t need an account.</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
