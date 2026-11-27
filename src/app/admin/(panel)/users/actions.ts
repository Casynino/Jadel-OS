"use server";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { errUrl } from "../../ui";

const pw = z.string().min(12, "Password must be at least 12 characters").max(200);

export async function createUser(form: FormData) {
  await requireUser("ADMIN");
  const p = z.object({
    name: z.string().trim().min(2, "Name is required").max(100),
    email: z.string().trim().toLowerCase().email("Enter a valid email"),
    role: z.enum(["ADMIN", "EDITOR"]),
    password: pw,
  }).safeParse(Object.fromEntries(form));
  if (!p.success) redirect(errUrl("/admin/users", p.error.issues[0].message));
  if (await db.user.findUnique({ where: { email: p.data.email } })) redirect(errUrl("/admin/users", "A user with that email already exists"));
  await db.user.create({ data: { name: p.data.name, email: p.data.email, role: p.data.role, passwordHash: await bcrypt.hash(p.data.password, 12) } });
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}

async function activeAdminsExcluding(id: string) {
  return db.user.count({ where: { role: "ADMIN", active: true, NOT: { id } } });
}

export async function updateUser(id: string, form: FormData) {
  const me = await requireUser("ADMIN");
  const role = z.enum(["ADMIN", "EDITOR"]).safeParse(form.get("role"));
  if (!role.success) redirect(errUrl("/admin/users", "Invalid role"));
  const active = form.get("active") === "on";
  if (id === me.id && (role.data !== "ADMIN" || !active)) redirect(errUrl("/admin/users", "You can’t remove your own admin access"));
  if ((role.data !== "ADMIN" || !active) && (await activeAdminsExcluding(id)) === 0) redirect(errUrl("/admin/users", "There must be at least one active administrator"));
  const newPw = String(form.get("password") ?? "");
  if (newPw) {
    const ok = pw.safeParse(newPw);
    if (!ok.success) redirect(errUrl("/admin/users", ok.error.issues[0].message));
  }
  await db.user.update({ where: { id }, data: { role: role.data, active, ...(newPw ? { passwordHash: await bcrypt.hash(newPw, 12) } : {}) } });
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}
