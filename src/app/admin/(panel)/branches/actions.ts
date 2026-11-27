"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { slugify } from "@/lib/format";
import { deleteImage, saveImage, validImage } from "@/lib/upload";
import { errUrl, toList, toStr } from "../../ui";

export async function saveBranch(id: string | null, form: FormData) {
  await requireUser();
  const name = toStr(form.get("name")), city = toStr(form.get("city")), country = toStr(form.get("country"));
  if (!name || !city || !country) redirect(errUrl("/admin/branches", "Name, city and country are required"));
  const mapUrl = toStr(form.get("mapUrl"));
  if (mapUrl && !/^https:\/\//.test(mapUrl)) redirect(errUrl("/admin/branches", "Map link must start with https://"));
  const data = {
    name, city, country, mapUrl, summary: toStr(form.get("summary")), address: toStr(form.get("address")),
    phone: toStr(form.get("phone")), whatsapp: toStr(form.get("whatsapp")), email: toStr(form.get("email")),
    services: toList(form.get("services")), sortOrder: Number(form.get("sortOrder")) || 0, published: form.get("published") === "on",
  };
  try {
    const img = form.get("image");
    const imageUrl = validImage(img) ? await saveImage(img, "branches") : undefined;
    if (id) {
      const old = await db.branch.findUnique({ where: { id }, select: { imageUrl: true } });
      await db.branch.update({ where: { id }, data: { ...data, ...(imageUrl ? { imageUrl } : {}) } });
      if (imageUrl) await deleteImage(old?.imageUrl);
    } else {
      let slug = slugify(city), i = 2;
      while (await db.branch.findUnique({ where: { slug } })) slug = `${slugify(city)}-${i++}`;
      await db.branch.create({ data: { ...data, slug, imageUrl } });
    }
  } catch (e) { redirect(errUrl("/admin/branches", e)); }
  revalidatePath("/", "layout");
  redirect("/admin/branches?saved=1");
}
