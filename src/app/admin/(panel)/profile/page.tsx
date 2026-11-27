import { Submit } from "@/components/admin/Submit";
import { CARD } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { Field, Flash, inputCls, PageHeader } from "../../ui";
import { changePassword, saveDetails } from "./actions";

const solid = "inline-flex min-h-11 w-fit items-center justify-center rounded-xl bg-[#fff] px-5 text-sm font-semibold text-[#0b1220]";

export default async function Profile({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  const me = await requireUser();
  const sp = await searchParams;
  return (
    <>
      <PageHeader title="My profile" text="Your name, email and password." />
      <Flash sp={sp} />

      <div className={`${CARD} mb-4 flex items-center gap-4 bg-[radial-gradient(30rem_12rem_at_85%_0%,rgb(30_79_216/0.35),transparent_70%)] p-5 sm:p-6`}>
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-ac-yellow text-xl font-bold text-ac-deep">{me.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("")}</span>
        <div className="min-w-0"><p className="truncate text-2xl font-semibold">{me.name}</p><p className="truncate text-sm text-white/60">{me.email} · {me.role === "ADMIN" ? "Administrator" : "Editor"}</p></div>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <form action={saveDetails} className={`${CARD} grid gap-3 p-4 sm:p-5`}>
          <h2 className="text-base font-semibold">Details</h2>
          <Field label="Name"><input name="name" required minLength={2} maxLength={100} defaultValue={me.name} autoComplete="name" className={inputCls} /></Field>
          <Field label="Email"><input name="email" type="email" required maxLength={160} defaultValue={me.email} autoComplete="email" className={inputCls} /></Field>
          <Field label="Current password" hint="Only needed if you change your email."><input name="current" type="password" autoComplete="current-password" className={inputCls} /></Field>
          <Submit className={solid}>Save details</Submit>
        </form>
        <form action={changePassword} className={`${CARD} grid gap-3 p-4 sm:p-5`}>
          <h2 className="text-base font-semibold">Password</h2>
          <Field label="Current password"><input name="current" type="password" required autoComplete="current-password" className={inputCls} /></Field>
          <Field label="New password" hint="12 characters or more."><input name="next" type="password" required minLength={12} autoComplete="new-password" className={inputCls} /></Field>
          <Field label="New password again"><input name="again" type="password" required minLength={12} autoComplete="new-password" className={inputCls} /></Field>
          <Submit className={solid}>Change password</Submit>
        </form>
      </div>
    </>
  );
}
