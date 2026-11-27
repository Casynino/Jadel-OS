"use client";
import { useActionState } from "react";
import { login } from "../actions-auth";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  const input = "mt-1.5 w-full rounded-md border border-line px-3 py-2.5 focus:border-ink focus:outline-none";
  return (
    <form action={action} className="mt-6 grid gap-4">
      <label className="text-sm font-medium">Email<input name="email" type="email" autoComplete="username" required className={input} /></label>
      <label className="text-sm font-medium">Password<input name="password" type="password" autoComplete="current-password" required className={input} /></label>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button disabled={pending} className="min-h-11 rounded-md bg-ink font-semibold text-white disabled:opacity-60">{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
