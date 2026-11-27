"use client";
import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { login } from "../admin/actions-auth";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  const [show, setShow] = useState(false);
  const input = "mt-1.5 h-12 w-full rounded-[10px] border border-ink/15 bg-white px-3.5 text-[15px] transition-colors focus:border-ink focus:outline-none";
  return (
    <form action={action} className="mt-6 grid gap-4">
      <label className="text-sm font-medium">Email
        <input name="email" type="email" autoComplete="username" inputMode="email" required className={input} />
      </label>
      <label className="text-sm font-medium">Password
        <span className="relative block">
          <input name="password" type={show ? "text" : "password"} autoComplete="current-password" required className={`${input} pr-12`} />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-1.5 top-[calc(50%+3px)] grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-muted hover:bg-paper hover:text-ink">
            {show ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
          </button>
        </span>
      </label>
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</p>}
      <button disabled={pending} className="btn btn-dark mt-2 w-full disabled:opacity-60">{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
