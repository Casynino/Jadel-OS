"use client";
// A submit button that cannot be pressed twice while the change is being saved.
import { useFormStatus } from "react-dom";

export function Submit({ children, className }: { children: React.ReactNode; className: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className={`${className} disabled:opacity-50`}>{pending ? "Saving…" : children}</button>;
}
