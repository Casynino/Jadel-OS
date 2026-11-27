"use server";
// Your own name, email and password. Anyone signed in may change theirs, and only theirs.
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { errUrl } from "../../ui";

const PAGE = "/admin/profile";
const fail = (message: string) => redirect(errUrl(PAGE, message));

async function passwordIsRight(id: string, typed: string) {
  const row = await db.user.findUnique({ where: { id }, select: { passwordHash: true } });
  const ok = !!row && (await bcrypt.compare(typed, row.passwordHash));
  if (!ok) await new Promise((r) => setTimeout(r, 600));
  return ok;
}

export async function saveDetails(form: FormData) {
  const me = await requireUser();
  const p = z.object({
    name: z.string().trim().min(2, "Enter your name").max(100),
    email: z.string().trim().toLowerCase().email("Enter a valid email").max(160),
  }).safeParse(Object.fromEntries(form));
  if (!p.success) fail(p.error.issues[0].message);
  const d = p.data!;
  if (d.email !== me.email) {
    // the email is how you sign in, so changing it asks for the password
    if (!(await passwordIsRight(me.id, String(form.get("current") ?? "")))) fail("To change your email, type your current password correctly");
    if (await db.user.findFirst({ where: { email: d.email, NOT: { id: me.id } }, select: { id: true } })) fail("Someone already uses that email");
  }
  await db.user.update({ where: { id: me.id }, data: d });
  revalidatePath("/admin", "layout");
  redirect(`${PAGE}?saved=1`);
}

export async function changePassword(form: FormData) {
  const me = await requireUser();
  const next = String(form.get("next") ?? "");
  if (next.length < 12 || next.length > 200) fail("The new password needs 12 characters or more");
  if (next !== String(form.get("again") ?? "")) fail("The two new passwords don’t match");
  if (!(await passwordIsRight(me.id, String(form.get("current") ?? "")))) fail("Your current password is not correct");
  await db.user.update({ where: { id: me.id }, data: { passwordHash: await bcrypt.hash(next, 12) } });
  redirect(`${PAGE}?saved=1`);
}
