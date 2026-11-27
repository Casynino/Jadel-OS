"use server";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { errUrl } from "../../ui";

const PAGE = "/admin/users";
const person = z.object({
  name: z.string().trim().min(2, "Enter the name").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(160),
  role: z.enum(["ADMIN", "EDITOR"], { message: "Choose a role" }),
});
const pw = z.string().min(12, "Password must be at least 12 characters").max(200);
const fail = (message: string) => redirect(errUrl(PAGE, message));

function done() {
  revalidatePath("/admin", "layout"); // the name shows in the sidebar and the greeting
  redirect(`${PAGE}?saved=1`);
}

const taken = async (email: string, except?: string) => !!(await db.user.findFirst({ where: { email, ...(except ? { NOT: { id: except } } : {}) }, select: { id: true } }));
const otherAdmins = (id: string) => db.user.count({ where: { role: "ADMIN", active: true, NOT: { id } } });

export async function createUser(form: FormData) {
  await requireUser("ADMIN");
  const p = person.extend({ password: pw }).safeParse(Object.fromEntries(form));
  if (!p.success) fail(p.error.issues[0].message);
  const d = p.data!;
  if (await taken(d.email)) fail("Someone already uses that email");
  await db.user.create({ data: { name: d.name, email: d.email, role: d.role, passwordHash: await bcrypt.hash(d.password, 12) } });
  done();
}

export async function updateUser(id: string, form: FormData) {
  const me = await requireUser("ADMIN");
  const self = id === me.id;
  // your own role is fixed here, so an administrator cannot lock themselves out
  const p = person.safeParse({ name: form.get("name"), email: form.get("email"), role: self ? "ADMIN" : form.get("role") });
  if (!p.success) fail(p.error.issues[0].message);
  const d = p.data!;
  const user = await db.user.findUnique({ where: { id } });
  if (!user) fail("That account no longer exists");
  if (await taken(d.email, id)) fail("Someone already uses that email");
  if (user!.role === "ADMIN" && user!.active && d.role !== "ADMIN" && (await otherAdmins(id)) === 0) fail("There must be at least one active administrator");
  const password = self ? "" : String(form.get("password") ?? ""); // your own password is changed on your profile
  if (password) { const ok = pw.safeParse(password); if (!ok.success) fail(ok.error.issues[0].message); }
  await db.user.update({ where: { id }, data: { name: d.name, email: d.email, role: d.role, ...(password ? { passwordHash: await bcrypt.hash(password, 12) } : {}) } });
  done();
}

/** Pause an account (they cannot sign in) or let them back in. */
export async function setUserActive(id: string, active: boolean) {
  const me = await requireUser("ADMIN");
  if (id === me.id) fail("You can’t pause your own account");
  const user = await db.user.findUnique({ where: { id } });
  if (!user) fail("That account no longer exists");
  if (!active && user!.role === "ADMIN" && (await otherAdmins(id)) === 0) fail("There must be at least one active administrator");
  await db.user.update({ where: { id }, data: { active } });
  done();
}

/** Remove an account for good. Order history keeps the names it recorded. */
export async function deleteUser(id: string, form: FormData) {
  const me = await requireUser("ADMIN");
  if (id === me.id) fail("You can’t delete your own account");
  if (form.get("sure") !== "on") fail("Tick the box to confirm the deletion");
  const user = await db.user.findUnique({ where: { id } });
  if (!user) fail("That account no longer exists");
  if (user!.role === "ADMIN" && user!.active && (await otherAdmins(id)) === 0) fail("There must be at least one active administrator");
  await db.user.delete({ where: { id } });
  done();
}
