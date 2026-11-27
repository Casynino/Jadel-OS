import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { PitchScene } from "@/components/PitchScene";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Log in", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#050a18" };
export const dynamic = "force-dynamic";

/**
 * The one gate for the JADEL team. The same live stadium as the public site stands behind it,
 * with a single glass card for the form: nothing else competes with signing in.
 */
export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/admin");
  return (
    <div className="site relative isolate min-h-dvh overflow-hidden text-white">
      <PitchScene />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/25 to-black/65" />

      <div className="relative flex min-h-dvh flex-col pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]">
        <header className="flex items-center justify-between px-5 py-5 sm:px-10">
          <Link href="/" className="ac-display text-[1.75rem] leading-none">JADEL</Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-white/75 transition-colors hover:text-white"><ArrowLeft className="h-4 w-4" aria-hidden />Back to website</Link>
        </header>

        <main className="flex flex-1 items-center px-5 pb-16 sm:px-10">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1fr_460px] lg:gap-16">
            <div className="max-lg:text-center">
              <Image src="/images/brand/jfa-crest.png" alt="" width={72} height={80} className="rise max-lg:mx-auto" />
              <h1 className="poster rise rise-1 mt-6 text-[min(4.5rem,17vw)] sm:text-[6rem] xl:text-[7.5rem]">Welcome<br /><span className="text-ac-yellow">back.</span></h1>
              <p className="rise rise-2 mt-5 max-w-sm text-lg text-white/80 max-lg:mx-auto max-sm:hidden">One gate for the JADEL team — the Academy and the shop.</p>
            </div>

            <div className="rise rise-2 mx-auto w-full max-w-md rounded-[28px] bg-[#0b1220]/65 p-7 ring-1 ring-white/12 backdrop-blur-xl sm:p-10">
              <h2 className="text-2xl font-semibold">Log in</h2>
              <p className="mt-1.5 text-white/65">Use the email and password JADEL gave you.</p>
              <LoginForm />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
