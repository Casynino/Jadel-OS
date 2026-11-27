"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { toStr } from "../../ui";

export async function updateEnquiry(id: string, form: FormData) {
  await requireUser("ADMIN");
  const status = z.enum(["NEW", "IN_PROGRESS", "CLOSED"]).safeParse(form.get("status"));
  if (!status.success) redirect(`/admin/enquiries/${id}?error=Invalid+status`);
  await db.enquiry.update({ where: { id }, data: { status: status.data, internalNotes: toStr(form.get("internalNotes")) } });
  revalidatePath("/admin/enquiries");
  redirect(`/admin/enquiries/${id}?saved=1`);
}

/** For data-removal requests (e.g. a parent asks for their child's details to be deleted). */
export async function deleteEnquiry(id: string) {
  await requireUser("ADMIN");
  await db.enquiry.deleteMany({ where: { id } });
  revalidatePath("/admin/enquiries");
  redirect("/admin/enquiries?saved=1");
}
