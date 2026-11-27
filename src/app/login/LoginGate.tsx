"use client";
// The scene is the page. The gate is one small "Log in" pill at the foot; pressing it opens a
// small card with the form (a sheet on a phone, a compact card on a computer).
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
      <button aria-label="Close" className="fixed inset-0 z-10 bg-black/40" onClick={() => setOpen(false)} />
      <div className="quick-in fixed inset-x-0 bottom-0 z-20 w-full rounded-t-3xl bg-[#0b1220]/85 p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] ring-1 ring-white/12 backdrop-blur-xl sm:static sm:max-w-[22rem] sm:rounded-3xl sm:pb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold">Log in</h1>
            <p className="mt-0.5 text-sm text-white/60">The JADEL team gate</p>
          </div>
          <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"><X className="h-4 w-4" /></button>
        </div>
        <LoginForm />
      </div>
    </>
  );
}
