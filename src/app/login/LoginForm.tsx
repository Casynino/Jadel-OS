"use client";
import { useActionState, useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { login } from "../admin/actions-auth";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  const [show, setShow] = useState(false);
  const input = "mt-1.5 h-12 w-full rounded-xl border px-4 text-base transition-colors focus:outline-none";
  return (
    <form action={action} className="mt-5 grid gap-4">
      <label className="text-sm font-medium text-white/85">Email
        <input name="email" type="email" autoComplete="username" inputMode="email" autoFocus required className={input} />
      </label>
      <label className="text-sm font-medium text-white/85">Password
        <span className="relative block">
          <input name="password" type={show ? "text" : "password"} autoComplete="current-password" required className={`${input} pr-12`} />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-1.5 top-[calc(50%+3px)] grid h-9 w-9 -translate-y-1/2 place-items-center rounded-xl text-white/60 hover:bg-white/10 hover:text-white">
            {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </span>
      </label>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <button disabled={pending} className="btn btn-academy mt-1 !h-12 w-full !rounded-xl disabled:opacity-60">
        {pending ? "Logging in…" : <>Log in <ArrowRight className="h-5 w-5" aria-hidden /></>}
      </button>
    </form>
  );
}
