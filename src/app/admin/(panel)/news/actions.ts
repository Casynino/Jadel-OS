"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { slugify } from "@/lib/format";
import { deleteImage, saveImage, validImage } from "@/lib/upload";
import { errUrl, toStr } from "../../ui";

const schema = z.object({
  title: z.string().trim().min(3, "Title is required").max(180),
  brand: z.enum(["JADEL", "ACADEMY", "SHOWROOM"]),
  body: z.string().trim().min(10, "Write the article text"),
  videoUrl: z.string().trim().url("Video link must be a full URL").or(z.literal("")),
  publishedAt: z.string().trim(),
});

export async function saveNews(id: string | null, form: FormData) {
  await requireUser();
  const back = id ? `/admin/news/${id}` : "/admin/news/new";
  const parsed = schema.safeParse({ title: form.get("title"), brand: form.get("brand"), body: form.get("body"), videoUrl: form.get("videoUrl") ?? "", publishedAt: form.get("publishedAt") ?? "" });
  if (!parsed.success) redirect(errUrl(back, parsed.error.issues[0].message));
  const d = parsed.data;
  const published = form.get("published") === "on";
  const date = d.publishedAt ? new Date(d.publishedAt) : null;
  const data = {
    title: d.title, brand: d.brand, body: d.body, excerpt: toStr(form.get("excerpt")), videoUrl: d.videoUrl || null,
    coverAlt: toStr(form.get("coverAlt")), published,
    publishedAt: published ? (date && !isNaN(+date) ? date : new Date()) : date && !isNaN(+date) ? date : null,
  };
  let postId = id;
  try {
    const cover = form.get("cover");
    let coverUrl: string | undefined;
    if (validImage(cover)) coverUrl = await saveImage(cover, "news");
    if (id) {
      const old = await db.newsPost.findUnique({ where: { id }, select: { coverUrl: true } });
      await db.newsPost.update({ where: { id }, data: { ...data, ...(coverUrl ? { coverUrl } : {}) } });
      if (coverUrl && old?.coverUrl) await deleteImage(old.coverUrl);
    } else {
      const base = slugify(d.title) || "news";
      let slug = base;
      for (let i = 2; await db.newsPost.findUnique({ where: { slug } }); i++) slug = `${base}-${i}`;
      postId = (await db.newsPost.create({ data: { ...data, slug, coverUrl } })).id;
    }
  } catch (e) {
    redirect(errUrl(back, e));
  }
  revalidatePath("/", "layout");
  redirect(`/admin/news/${postId}?saved=1`);
}

export async function deleteNews(id: string) {
  await requireUser();
  const p = await db.newsPost.findUnique({ where: { id } });
  if (p) { await db.newsPost.delete({ where: { id } }); await deleteImage(p.coverUrl); }
  revalidatePath("/", "layout");
  redirect("/admin/news?saved=1");
}
