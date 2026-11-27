"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { deleteImage, saveImage, validImage } from "@/lib/upload";
import { errUrl, toStr } from "../../ui";

const brand = z.enum(["ACADEMY", "SHOWROOM"]);

export async function uploadPhotos(form: FormData) {
  await requireUser();
  const b = brand.safeParse(form.get("brand"));
  if (!b.success) redirect(errUrl("/admin/gallery", "Choose Academy or Showroom"));
  const files = form.getAll("photos").filter(validImage);
  if (!files.length) redirect(errUrl("/admin/gallery", "Choose at least one photo"));
  const alt = toStr(form.get("alt"));
  if (!alt) redirect(errUrl("/admin/gallery", "Describe the photos (alt text) for accessibility and search"));
  try {
    for (const f of files) {
      const url = await saveImage(f, `gallery/${b.data.toLowerCase()}`);
      await db.galleryItem.create({ data: {
        brand: b.data, kind: "PHOTO", url, alt, caption: toStr(form.get("caption")), album: toStr(form.get("album")),
        consentConfirmed: b.data === "SHOWROOM" ? true : form.get("consent") === "on",
      } });
    }
  } catch (e) { redirect(errUrl("/admin/gallery", e)); }
  revalidatePath("/", "layout");
  redirect("/admin/gallery?saved=1");
}

export async function addVideo(form: FormData) {
  await requireUser();
  const b = brand.safeParse(form.get("brand"));
  const url = String(form.get("url") ?? "").trim();
  if (!b.success || !/^https:\/\/(www\.)?(youtube\.com|youtu\.be|vimeo\.com)\//.test(url)) redirect(errUrl("/admin/gallery", "Enter a YouTube or Vimeo link"));
  const yt = url.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/);
  await db.galleryItem.create({ data: {
    brand: b.data, kind: "VIDEO", url, thumbUrl: yt ? `https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg` : null,
    alt: toStr(form.get("alt")) ?? "Video", caption: toStr(form.get("caption")), album: toStr(form.get("album")),
    consentConfirmed: b.data === "SHOWROOM" ? true : form.get("consent") === "on",
  } });
  revalidatePath("/", "layout");
  redirect("/admin/gallery?saved=1");
}

export async function toggleGallery(id: string, field: "consentConfirmed" | "published", back: string) {
  await requireUser();
  const it = await db.galleryItem.findUnique({ where: { id } });
  if (it) await db.galleryItem.update({ where: { id }, data: { [field]: !it[field] } });
  revalidatePath("/", "layout");
  redirect(back);
}

export async function deleteGallery(id: string, back: string) {
  await requireUser();
  const it = await db.galleryItem.findUnique({ where: { id } });
  if (it) { await db.galleryItem.delete({ where: { id } }); if (it.kind === "PHOTO") await deleteImage(it.url); }
  revalidatePath("/", "layout");
  redirect(back);
}
