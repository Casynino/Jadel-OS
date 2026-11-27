"use client";
import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { submitEnquiry, type EnquiryState } from "@/app/actions/enquiry";

type Field = {
  name: string; label: string; type?: "text" | "email" | "tel" | "number" | "textarea" | "select" | "checkbox";
  required?: boolean; options?: string[]; placeholder?: string; full?: boolean; defaultValue?: string; hint?: string;
};

export function EnquiryForm({
  type, fields, submitLabel, tone, privacyNote,
}: {
  type: "ACADEMY_REGISTRATION" | "SHOWROOM_PRODUCT" | "CUSTOM_KIT" | "BULK_ORDER" | "GENERAL";
  fields: Field[]; submitLabel: string; tone: "academy" | "showroom" | "jadel"; privacyNote?: string;
}) {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(submitEnquiry, null);

  if (state?.ok) {
    return (
      <div role="status" className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <p>{state.message}</p>
      </div>
    );
  }

  const btn = tone === "academy" ? "bg-ac-yellow text-ac-deep hover:bg-[#ffd23f]" : tone === "showroom" ? "bg-sr-red text-white hover:bg-sr-red-dark" : "bg-[#fff] text-[#0b1220] hover:bg-[#e9edf3]";
  const input = "w-full rounded-md border border-line bg-white px-3 py-2.5 text-[0.95rem] text-ink placeholder:text-muted/70 focus:border-ink focus:outline-none aria-[invalid=true]:border-red-500";

  return (
    <form key={state?.values ? JSON.stringify(state.values) : "init"} action={action} className="relative grid gap-4 sm:grid-cols-2" noValidate>
      <input type="hidden" name="type" value={type} />
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {fields.map((f) => {
        const err = state?.errors?.[f.name];
        const id = `f-${f.name}`;
        const val = state?.values?.[f.name] ?? f.defaultValue;
        if (f.type === "checkbox") {
          return (
            <div key={f.name} className="sm:col-span-2">
              <label className="flex items-start gap-3 text-sm text-ink">
                <input id={id} name={f.name} type="checkbox" defaultChecked={state?.values?.[f.name] === "on"} className="mt-0.5 h-4 w-4 shrink-0 accent-current" aria-invalid={!!err} />
                <span>{f.label}</span>
              </label>
              {err && <p className="mt-1 text-sm text-red-600">{err}</p>}
            </div>
          );
        }
        return (
          <div key={f.name} className={f.full || f.type === "textarea" ? "sm:col-span-2" : ""}>
            <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
              {f.label}{f.required && <span className="text-red-600"> *</span>}
            </label>
            {f.type === "textarea" ? (
              <textarea id={id} name={f.name} rows={4} placeholder={f.placeholder} defaultValue={val} className={input} aria-invalid={!!err} />
            ) : f.type === "select" ? (
              <select id={id} name={f.name} className={input} defaultValue={val ?? ""} aria-invalid={!!err}>
                <option value="">Select…</option>
                {f.options?.map((o) => <option key={o}>{o}</option>)}
              </select>
            ) : (
              <input id={id} name={f.name} type={f.type ?? "text"} placeholder={f.placeholder} defaultValue={val} className={input} aria-invalid={!!err}
                {...(f.type === "number" ? { min: 2, max: 19, inputMode: "numeric" as const } : {})}
                autoComplete={f.name === "email" ? "email" : f.name === "phone" ? "tel" : f.name === "name" ? "name" : "off"} />
            )}
            {f.hint && !err && <p className="mt-1 text-xs text-muted">{f.hint}</p>}
            {err && <p className="mt-1 text-sm text-red-600">{err}</p>}
          </div>
        );
      })}
      {state && !state.ok && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{state.message}</p>}
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        {privacyNote && <p className="text-xs text-muted sm:max-w-md">{privacyNote}</p>}
        <button type="submit" disabled={pending} className={`inline-flex min-h-11 items-center justify-center rounded-md px-6 text-sm font-semibold transition disabled:opacity-60 ${btn}`}>
          {pending ? "Sending…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
