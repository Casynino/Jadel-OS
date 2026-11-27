"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { slugify } from "@/lib/format";
import { deleteImage, saveImage, validImage } from "@/lib/upload";
import { errUrl, toList, toStr } from "../../ui";

const schema = z.object({
  name: z.string().trim().min(2, "Name is required").max(140),
  category: z.enum(["JERSEYS_KITS", "TRACKSUITS_TRAINING", "FOOTBALL_BOOTS", "SPORTS_SHOES", "SOCKS_SHIN_GUARDS", "EQUIPMENT_BALLS", "CUSTOM_UNIFORMS", "ACCESSORIES"]),
  stockStatus: z.enum(["NOT_STATED", "IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK", "MADE_TO_ORDER"]),
  currency: z.string().trim().regex(/^[A-Z]{3}$/, "Currency must be a 3-letter code like USD"),
  price: z.string().trim().regex(/^(\d{1,7}(\.\d{1,2})?)?$/, "Price must be a number like 25 or 25.50, or empty"),
  was: z.string().trim().regex(/^(\d{1,7}(\.\d{1,2})?)?$/, "Was price must be a number like 25 or 25.50, or empty"),
});

export async function saveProduct(id: string | null, form: FormData) {
  await requireUser();
  const back = id ? `/admin/products/${id}` : "/admin/products/new";
  const parsed = schema.safeParse({
    name: form.get("name"), category: form.get("category"), stockStatus: form.get("stockStatus"),
    currency: String(form.get("currency") ?? "USD").toUpperCase(), price: form.get("price") ?? "", was: form.get("was") ?? "",
  });
  if (!parsed.success) redirect(errUrl(back, parsed.error.issues[0].message));
  const d = parsed.data;
  const priceCents = d.price ? Math.round(Number(d.price) * 100) : null;
  const wasCents = d.was ? Math.round(Number(d.was) * 100) : null;
  if (wasCents != null && (priceCents == null || wasCents <= priceCents)) redirect(errUrl(back, "Was price must be higher than the current price"));
  const data = {
    name: d.name, category: d.category, stockStatus: d.stockStatus, currency: d.currency,
    // Store money as integer cents; empty means "price on request" (never 0).
    priceCents, compareAtCents: wasCents,
    description: toStr(form.get("description")),
    sizes: toList(form.get("sizes")), colours: toList(form.get("colours")), variations: toList(form.get("variations")),
    featured: form.get("featured") === "on", published: form.get("published") === "on",
  };

  let productId = id;
  try {
    if (id) {
      await db.product.update({ where: { id }, data });
    } else {
      const base = slugify(d.name) || "product";
      let slug = base;
      for (let i = 2; await db.product.findUnique({ where: { slug } }); i++) slug = `${base}-${i}`;
      productId = (await db.product.create({ data: { ...data, slug } })).id;
    }
    const files = form.getAll("images").filter(validImage);
    if (files.length) {
      const start = await db.productImage.count({ where: { productId: productId! } });
      for (const [i, f] of files.entries()) {
        const url = await saveImage(f, "products");
        await db.productImage.create({ data: { productId: productId!, url, alt: d.name, sortOrder: start + i } });
      }
    }
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") redirect(errUrl("/admin/products", "Product no longer exists"));
    redirect(errUrl(productId ? `/admin/products/${productId}` : back, e));
  }
  revalidatePath("/", "layout");
  redirect(`/admin/products/${productId}?saved=1`);
}

export async function deleteProductImage(imageId: string, productId: string) {
  await requireUser();
  const img = await db.productImage.findFirst({ where: { id: imageId, productId } });
  if (img) {
    await db.productImage.delete({ where: { id: img.id } });
    await deleteImage(img.url);
  }
  revalidatePath("/", "layout");
  redirect(`/admin/products/${productId}?saved=1`);
}

export async function deleteProduct(id: string) {
  await requireUser();
  const p = await db.product.findUnique({ where: { id }, include: { images: true } });
  if (p) {
    await db.product.delete({ where: { id } });
    await Promise.all(p.images.map((i) => deleteImage(i.url)));
  }
  revalidatePath("/", "layout");
  redirect("/admin/products?saved=1");
}

/** Removes every showcase product (stock photo, sample price). Real products are never touched. */
export async function removeSampleProducts() {
  await requireUser("ADMIN");
  await db.product.deleteMany({ where: { sample: true } });
  revalidatePath("/", "layout");
  redirect("/admin/products?saved=1");
}

/** Staff confirm a sample as real stock once its name, price and photo are right. */
export async function confirmSample(id: string) {
  await requireUser();
  await db.product.update({ where: { id }, data: { sample: false } });
  revalidatePath("/", "layout");
  redirect(`/admin/products/${id}?saved=1`);
}
