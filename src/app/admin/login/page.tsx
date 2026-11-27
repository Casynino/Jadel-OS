import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Staff sign in", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-paper px-4">
      <div className="w-full max-w-sm rounded-lg bg-white p-8 ring-1 ring-line">
        <p className="text-2xl font-extrabold tracking-[-0.045em]">JADEL</p>
        <h1 className="mt-1 text-sm text-muted">Staff sign in</h1>
        <LoginForm />
      </div>
    </main>
  );
}
