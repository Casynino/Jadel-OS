import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { LoginFilm } from "./LoginFilm";
import { LoginGate } from "./LoginGate";

export const metadata: Metadata = { title: "Log in", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#0a120e" };
export const dynamic = "force-dynamic";

/**
 * The one gate for the JADEL team. The whole page is one moving picture — JADEL's own evening:
 * the academy playing under floodlights, parents in the stand, the shop beside the pitch with
 * shoppers leaving and the delivery bike and van on the road (see docs/scene/world.py).
 * The gate itself is one small "Log in" pill at the foot; the form only opens when it is pressed.
 */
export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/admin");
  return (
    <div className="site relative isolate min-h-dvh overflow-hidden text-white">
      <LoginFilm />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/70" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/60 to-transparent" />

      <div className="relative flex min-h-dvh flex-col pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]">
        <header className="flex items-center justify-between px-5 py-5 sm:px-10">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/images/brand/jfa-crest.png" alt="" width={36} height={40} />
            <span className="ac-display text-[1.75rem] leading-none">JADEL</span>
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-white/80 transition-colors hover:text-white"><ArrowLeft className="h-4 w-4" aria-hidden />Back to website</Link>
        </header>

        <main className="flex flex-1 items-end justify-center px-5 pb-4 sm:px-10">
          <LoginGate />
        </main>

        <p className="flex items-center justify-center gap-1.5 px-5 pb-5 text-xs text-white/60">
          <span>Matchday at JADEL</span><span className="text-white/35">by</span>
          <span className="font-semibold text-white/85">Nino</span>
        </p>
      </div>
    </div>
  );
}
