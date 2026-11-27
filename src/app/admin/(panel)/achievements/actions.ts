"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { saveImage, validImage, deleteImage } from "@/lib/upload";
import { errUrl, toStr } from "../../ui";

export async function saveAchievement(id: string | null, form: FormData) {
  await requireUser();
  const year = Number(form.get("year"));
  const title = toStr(form.get("title"));
  if (!title || !Number.isInteger(year) || year < 2000 || year > 2100) redirect(errUrl("/admin/achievements", "Year and title are required"));
  const data = {
    year, title, competition: toStr(form.get("competition")), ageGroup: toStr(form.get("ageGroup")), location: toStr(form.get("location")),
    highlights: String(form.get("highlights") ?? "").split("\n").map((s) => s.trim()).filter(Boolean),
    published: form.get("published") === "on", sortOrder: Number(form.get("sortOrder")) || 0,
  };
  try {
    const img = form.get("image");
    const imageUrl = validImage(img) ? await saveImage(img, "achievements") : undefined;
    if (id) {
      const old = await db.achievement.findUnique({ where: { id }, select: { imageUrl: true } });
      await db.achievement.update({ where: { id }, data: { ...data, ...(imageUrl ? { imageUrl } : {}) } });
      if (imageUrl) await deleteImage(old?.imageUrl);
    } else await db.achievement.create({ data: { ...data, imageUrl } });
  } catch (e) { redirect(errUrl("/admin/achievements", e)); }
  revalidatePath("/", "layout");
  redirect("/admin/achievements?saved=1");
}

export async function deleteAchievement(id: string) {
  await requireUser();
  const a = await db.achievement.findUnique({ where: { id } });
  if (a) { await db.achievement.delete({ where: { id } }); await deleteImage(a.imageUrl); }
  revalidatePath("/", "layout");
  redirect("/admin/achievements?saved=1");
}
