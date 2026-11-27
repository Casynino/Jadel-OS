"use client";
// The scene is the page. The gate is one small "Log in" pill at the foot; pressing it opens a
// small, plain card with the form, floating at the foot on phone and computer alike.
import { useEffect, useState } from "react";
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
      <button aria-label="Close" className="fixed inset-0 z-10 bg-black/25" onClick={() => setOpen(false)} />
      <div className="login-card quick-in fixed inset-x-6 bottom-[calc(1.5rem+env(safe-area-inset-bottom))] z-20 mx-auto max-w-[18rem] rounded-2xl bg-[#0b1220]/90 p-4 shadow-[0_24px_50px_-20px_rgb(0_0_0/0.8)] ring-1 ring-white/10 backdrop-blur-xl sm:relative sm:inset-auto sm:mx-0 sm:w-full">
        <div className="flex items-center justify-between pl-0.5">
          <h1 className="text-sm font-semibold">Log in</h1>
          <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="-mr-1.5 -mt-1 grid h-8 w-8 place-items-center rounded-full text-white/45 transition-colors hover:bg-white/10 hover:text-white"><X className="h-4 w-4" /></button>
        </div>
        <LoginForm />
      </div>
    </>
  );
}
