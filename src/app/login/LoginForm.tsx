"use client";
import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { login } from "../admin/actions-auth";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  const [show, setShow] = useState(false);
  const input = "h-11 w-full rounded-lg border px-3.5 text-base transition-colors focus:outline-none sm:text-sm";
  return (
    <form action={action} className="mt-5 grid gap-2.5">
      <label><span className="sr-only">Email</span>
        <input placeholder="Email" name="email" type="email" autoComplete="username" inputMode="email" autoFocus required className={input} />
      </label>
      <label><span className="sr-only">Password</span>
        <span className="relative block">
          <input placeholder="Password" name="password" type={show ? "text" : "password"} autoComplete="current-password" required className={`${input} pr-11`} />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-md text-white/45 hover:bg-white/10 hover:text-white">
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </span>
      </label>
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-center text-[13px] text-red-700">{error}</p>}
      <button disabled={pending} className="btn btn-academy mt-1.5 !h-11 !min-h-0 w-full !rounded-lg !text-sm disabled:opacity-60">
        {pending ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
