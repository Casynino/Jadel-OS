// Shared admin UI primitives (server-safe).
import Link from "next/link";

export const inputCls = "mt-2 h-12 w-full rounded-xl border border-line bg-white px-3.5 text-[15px] focus:outline-none [&:is(textarea)]:h-auto [&:is(textarea)]:py-2";

export function PageHeader({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {text && <p className="mt-2 text-base text-muted">{text}</p>}
      </div>
      {action}
    </div>
  );
}

export function Field({ label, hint, children, full }: { label: string; hint?: string; children: React.ReactNode; full?: boolean }) {
  return (
    <label className={`block text-sm font-medium ${full ? "sm:col-span-2" : ""}`}>
      {label}
      {children}
      {hint && <span className="mt-1 block text-xs font-normal text-muted">{hint}</span>}
    </label>
  );
}

export function Check({ name, label, defaultChecked, hint }: { name: string; label: string; defaultChecked?: boolean; hint?: string }) {
  return (
    <label className="flex items-start gap-2.5 text-sm sm:col-span-2">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 h-4 w-4" />
      <span><span className="font-medium">{label}</span>{hint && <span className="block text-xs text-muted">{hint}</span>}</span>
    </label>
  );
}

export function Btn({ children, variant = "primary", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" }) {
  const v = variant === "primary" ? "bg-[#fff] text-[#0b1220] hover:bg-white/90" : variant === "danger" ? "bg-white text-red-700 ring-1 ring-red-200 hover:bg-red-50" : "bg-white ring-1 ring-line hover:ring-ink/30";
  return <button {...rest} className={`inline-flex min-h-12 items-center justify-center rounded-xl px-5 text-[15px] font-semibold ${v} ${rest.className ?? ""}`}>{children}</button>;
}

export function LinkBtn({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="inline-flex min-h-10 items-center rounded-xl bg-white px-4 text-sm font-semibold text-ink hover:bg-white/90">{children}</Link>;
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-[22px] bg-white p-6 ring-1 ring-line sm:p-7 ${className}`}>{children}</div>;
}

export function Flash({ sp }: { sp: { error?: string; saved?: string; denied?: string } }) {
  if (sp.error) return <p role="alert" className="mb-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">{sp.error}</p>;
  if (sp.saved) return <p role="status" className="mb-5 rounded-md bg-emerald-50 px-4 py-3 text-sm text-emerald-900 ring-1 ring-emerald-200">Saved.</p>;
  if (sp.denied) return <p role="alert" className="mb-5 rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">That section is only available to administrators.</p>;
  return null;
}

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "green" | "amber" | "red" | "blue" }) {
  const t = { neutral: "bg-paper text-ink", green: "bg-emerald-50 text-emerald-800", amber: "bg-amber-50 text-amber-900", red: "bg-red-50 text-red-800", blue: "bg-blue-50 text-blue-800" }[tone];
  return <span className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold ${t}`}>{children}</span>;
}

export const toList = (v: FormDataEntryValue | null) => String(v ?? "").split(",").map((s) => s.trim()).filter(Boolean);
export const toStr = (v: FormDataEntryValue | null) => { const s = String(v ?? "").trim(); return s || null; };
export const errUrl = (path: string, e: unknown) => `${path}${path.includes("?") ? "&" : "?"}error=${encodeURIComponent(e instanceof Error ? e.message : String(e))}`;
