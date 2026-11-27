import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Badge, Btn, Card, Field, Flash, inputCls, PageHeader } from "../../ui";
import { createUser, updateUser } from "./actions";

export default async function UsersAdmin({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  const me = await requireUser("ADMIN");
  const sp = await searchParams;
  const users = await db.user.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true, email: true, role: true, active: true, lastLoginAt: true } });
  return (
    <>
      <PageHeader title="Staff accounts" text="Administrators manage everything, including enquiries and staff. Editors manage website content only." />
      <Flash sp={sp} />
      <div className="grid gap-3">
        {users.map((u) => (
          <details key={u.id} className="rounded-2xl bg-white ring-1 ring-line">
            <summary className="flex cursor-pointer flex-wrap items-center gap-2 px-4 py-3">
              <span className="flex-1"><span className="font-medium">{u.name}</span> <span className="text-sm text-muted">{u.email}</span>{u.id === me.id && <span className="text-xs text-muted"> (you)</span>}</span>
              <Badge tone={u.role === "ADMIN" ? "blue" : "neutral"}>{u.role === "ADMIN" ? "Administrator" : "Editor"}</Badge>
              {!u.active && <Badge tone="red">Disabled</Badge>}
            </summary>
            <form action={updateUser.bind(null, u.id)} className="grid gap-3 border-t border-line p-4 sm:grid-cols-3">
              <Field label="Role"><select name="role" defaultValue={u.role} className={inputCls}><option value="EDITOR">Editor</option><option value="ADMIN">Administrator</option></select></Field>
              <Field label="New password (optional)" hint="Min. 12 characters"><input name="password" type="password" autoComplete="new-password" className={inputCls} /></Field>
              <label className="flex items-center gap-2 text-sm sm:mt-7"><input type="checkbox" name="active" defaultChecked={u.active} className="h-4 w-4" /> Account active</label>
              <p className="text-xs text-muted sm:col-span-2">Last sign in: {u.lastLoginAt ? u.lastLoginAt.toLocaleString("en-GB") : "never"}</p>
              <div><Btn type="submit">Save</Btn></div>
            </form>
          </details>
        ))}
      </div>
      <form action={createUser}>
        <Card className="mt-6 grid gap-3 sm:grid-cols-2">
          <p className="font-semibold sm:col-span-2">Add staff member</p>
          <Field label="Name"><input name="name" required className={inputCls} /></Field>
          <Field label="Email"><input name="email" type="email" required className={inputCls} /></Field>
          <Field label="Role"><select name="role" className={inputCls}><option value="EDITOR">Editor</option><option value="ADMIN">Administrator</option></select></Field>
          <Field label="Temporary password" hint="Min. 12 characters. Share it privately."><input name="password" type="password" required autoComplete="new-password" className={inputCls} /></Field>
          <div className="sm:col-span-2"><Btn type="submit">Create account</Btn></div>
        </Card>
      </form>
    </>
  );
}
