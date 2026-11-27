"use client";
// The scene is the page. The gate is one small "Log in" pill at the foot; pressing it opens a
// small card with the form (a sheet on a phone, a compact card in the middle of the foot on a computer).
import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowRight, X } from "lucide-react";
import { LoginForm } from "./LoginForm";

export function LoginGate() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)}
        className="rise inline-flex h-11 items-center gap-2 rounded-full bg-[#0b1220]/70 px-6 text-sm font-semibold text-white ring-1 ring-white/15 backdrop-blur-md transition-colors hover:bg-[#0b1220]/90">
        Log in <ArrowRight className="h-4 w-4 text-ac-yellow" aria-hidden />
      </button>
    );

  return (
    <>
      <button aria-label="Close" className="fixed inset-0 z-10 bg-black/40" onClick={() => setOpen(false)} />
      <div className="login-card quick-in fixed inset-x-0 bottom-0 z-20 w-full rounded-t-2xl bg-[#0b1220]/95 px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-6 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.8)] ring-1 ring-white/10 backdrop-blur-xl sm:relative sm:inset-auto sm:max-w-[20rem] sm:rounded-2xl sm:pb-6">
        <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white"><X className="h-4 w-4" /></button>
        <div className="flex flex-col items-center text-center">
          <Image src="/images/brand/jfa-crest.png" alt="" width={36} height={40} />
          <h1 className="mt-3 text-[17px] font-semibold leading-tight">Log in to JADEL</h1>
          <p className="mt-1 text-[13px] text-white/55">For the JADEL team</p>
        </div>
        <LoginForm />
      </div>
    </>
  );
}
