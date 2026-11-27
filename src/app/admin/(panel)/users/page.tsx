import Link from "next/link";
import { Pencil, Plus, Power, Trash2 } from "lucide-react";
import { Submit } from "@/components/admin/Submit";
import { CARD } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { whenFull } from "@/lib/time";
import { Field, Flash, inputCls, PageHeader } from "../../ui";
import { createUser, deleteUser, setUserActive, updateUser } from "./actions";

const solid = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#fff] px-5 text-sm font-semibold text-[#0b1220]";
const quiet = "inline-flex min-h-10 cursor-pointer list-none items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold ring-1 ring-white/15 hover:bg-white/10";
const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

export default async function UsersAdmin({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  const me = await requireUser("ADMIN");
  const sp = await searchParams;
  const users = await db.user.findMany({ orderBy: [{ active: "desc" }, { createdAt: "asc" }], select: { id: true, name: true, email: true, role: true, active: true, lastLoginAt: true } });
  return (
    <>
      <PageHeader title="Staff" text="Admins see everything. Editors manage the website." />
      <Flash sp={sp} />

      <details className={`${CARD} mb-4`}>
        <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 text-sm font-semibold sm:px-5"><span className="grid h-9 w-9 place-items-center rounded-full bg-ac-yellow text-ac-deep"><Plus className="h-4 w-4" aria-hidden /></span>Add a person</summary>
        <form action={createUser} className="grid gap-3 border-t border-white/10 p-4 sm:grid-cols-2 sm:p-5">
          <Field label="Name"><input name="name" required minLength={2} maxLength={100} className={inputCls} /></Field>
          <Field label="Email"><input name="email" type="email" required maxLength={160} autoComplete="off" className={inputCls} /></Field>
          <Field label="Role"><select name="role" defaultValue="EDITOR" className={inputCls}><option value="EDITOR">Editor</option><option value="ADMIN">Administrator</option></select></Field>
          <Field label="First password" hint="12 characters or more. Share it privately."><input name="password" type="password" required minLength={12} autoComplete="new-password" className={inputCls} /></Field>
          <div className="sm:col-span-2"><Submit className={solid}>Create account</Submit></div>
        </form>
      </details>

      <div className="grid items-start gap-3 lg:grid-cols-2 2xl:grid-cols-3">
        {users.map((u) => {
          const self = u.id === me.id;
          return (
            <article key={u.id} className={`${CARD} min-w-0 p-4 sm:p-5`}>
              <div className="flex items-center gap-3">
                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full text-sm font-bold ${u.role === "ADMIN" ? "bg-sky-400/15 text-sky-300" : "bg-white/10 text-white/80"}`}>{initials(u.name)}</span>
                <div className="min-w-0 flex-1"><h2 className="truncate text-base font-semibold">{u.name}{self && <span className="ml-2 text-xs font-normal text-white/45">You</span>}</h2><p className="truncate text-sm text-white/55">{u.email}</p></div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <span className={`rounded-full px-2.5 py-1 font-semibold ${u.role === "ADMIN" ? "bg-sky-400/15 text-sky-300" : "bg-white/10 text-white/75"}`}>{u.role === "ADMIN" ? "Administrator" : "Editor"}</span>
                <span className={`rounded-full px-2.5 py-1 font-semibold ${u.active ? "bg-emerald-400/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"}`}>{u.active ? "Active" : "Paused"}</span>
                <span className="text-white/40">Last sign in {u.lastLoginAt ? whenFull(u.lastLoginAt) : "never"}</span>
              </div>

              <div className="mt-4 flex flex-wrap items-start gap-2 border-t border-white/10 pt-4">
                <details className="open:w-full">
                  <summary className={`${quiet} w-fit`}><Pencil className="h-4 w-4" aria-hidden />Edit</summary>
                  <form action={updateUser.bind(null, u.id)} className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Field label="Name"><input name="name" required minLength={2} maxLength={100} defaultValue={u.name} className={inputCls} /></Field>
                    <Field label="Email"><input name="email" type="email" required maxLength={160} defaultValue={u.email} className={inputCls} /></Field>
                    {!self && <Field label="Role"><select name="role" defaultValue={u.role} className={inputCls}><option value="EDITOR">Editor</option><option value="ADMIN">Administrator</option></select></Field>}
                    {!self && <Field label="New password" hint="Leave empty to keep it."><input name="password" type="password" minLength={12} autoComplete="new-password" className={inputCls} /></Field>}
                    <div className="flex flex-wrap items-center gap-3 sm:col-span-2"><Submit className={solid}>Save</Submit>{self && <Link href="/admin/profile" className="text-sm font-semibold text-ac-yellow">Change my password</Link>}</div>
                  </form>
                </details>
                {!self && (
                  <>
                    <form action={setUserActive.bind(null, u.id, !u.active)}><Submit className={quiet}><span className="inline-flex items-center gap-2"><Power className="h-4 w-4" aria-hidden />{u.active ? "Pause" : "Let back in"}</span></Submit></form>
                    <details className="open:w-full">
                      <summary className={`${quiet} w-fit text-rose-300`}><Trash2 className="h-4 w-4" aria-hidden />Delete</summary>
                      <form action={deleteUser.bind(null, u.id)} className="mt-3 grid gap-3">
                        <label className="flex items-start gap-2 text-sm text-white/80"><input type="checkbox" name="sure" required className="mt-0.5 h-4 w-4" />Delete {u.name}’s account for good</label>
                        <Submit className="inline-flex min-h-11 w-fit items-center justify-center rounded-xl bg-rose-600 px-5 text-sm font-semibold text-white">Delete account</Submit>
                      </form>
                    </details>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
