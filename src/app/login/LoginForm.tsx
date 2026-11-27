"use client";
import { useActionState, useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { login } from "../admin/actions-auth";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  const [show, setShow] = useState(false);
  const input = "mt-2 h-14 w-full rounded-2xl border px-4 text-base transition-colors focus:outline-none";
  return (
    <form action={action} className="mt-7 grid gap-5">
      <label className="text-sm font-medium text-white/85">Email
        <input name="email" type="email" autoComplete="username" inputMode="email" required className={input} />
      </label>
      <label className="text-sm font-medium text-white/85">Password
        <span className="relative block">
          <input name="password" type={show ? "text" : "password"} autoComplete="current-password" required className={`${input} pr-14`} />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-2 top-[calc(50%+4px)] grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl text-white/60 hover:bg-white/10 hover:text-white">
            {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </span>
      </label>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <button disabled={pending} className="btn btn-academy mt-1 !h-14 w-full !rounded-2xl !text-base disabled:opacity-60">
        {pending ? "Logging in…" : <>Log in <ArrowRight className="h-5 w-5" aria-hidden /></>}
      </button>
    </form>
  );
}
