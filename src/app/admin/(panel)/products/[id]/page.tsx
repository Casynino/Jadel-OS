import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { CATEGORIES } from "@/lib/content";
import { Btn, Card, Check, Field, Flash, inputCls, PageHeader } from "../../../ui";
import { ImageInput } from "../../../ImageInput";
import { ConfirmButton } from "../../../ConfirmButton";
import { confirmSample, deleteProduct, deleteProductImage, saveProduct } from "../actions";

const STOCK = [["NOT_STATED", "Don’t show"], ["IN_STOCK", "In stock"], ["LOW_STOCK", "Low stock"], ["OUT_OF_STOCK", "Out of stock"], ["MADE_TO_ORDER", "Made to order"]];

export default async function ProductEdit({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; saved?: string }> }) {
  await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const isNew = id === "new";
  const p = isNew ? null : await db.product.findUnique({ where: { id }, include: { images: { orderBy: { sortOrder: "asc" } } } });
  if (!isNew && !p) notFound();

  return (
    <>
      <Link href="/admin/products" className="text-sm text-muted hover:underline">← Products</Link>
      <PageHeader title={isNew ? "Add product" : p!.name} action={p?.published ? <Link className="text-sm font-semibold hover:underline" href={`/shop/product/${p.slug}`} target="_blank">View on site ↗</Link> : undefined} />
      <Flash sp={sp} />
      {p?.sample && (
        <form action={confirmSample.bind(null, p.id)} className="mb-5 flex flex-col justify-between gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200 sm:flex-row sm:items-center">
          <p><strong>Sample product.</strong> Stock photo and sample price. Set the real name, price and photo, save, then confirm it.</p>
          <Btn type="submit">Confirm as real product</Btn>
        </form>
      )}
      <form action={saveProduct.bind(null, p?.id ?? null)}>
        <Card className="grid gap-4 sm:grid-cols-2">
          <Field label="Product name" full><input name="name" required defaultValue={p?.name} className={inputCls} /></Field>
          <Field label="Category">
            <select name="category" defaultValue={p?.category ?? "JERSEYS_KITS"} className={inputCls}>{CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}</select>
          </Field>
          <Field label="Stock status"><select name="stockStatus" defaultValue={p?.stockStatus ?? "NOT_STATED"} className={inputCls}>{STOCK.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
          <Field label="Price" hint="Leave empty for “Price on request”. Only enter prices supplied by JADEL.">
            <input name="price" inputMode="decimal" defaultValue={p?.priceCents != null ? (p.priceCents / 100).toFixed(2) : ""} className={inputCls} placeholder="e.g. 25.00" />
          </Field>
          <Field label="Was price (optional)" hint="For a sale: the old price. Shown crossed out with the % saved.">
            <input name="was" inputMode="decimal" defaultValue={p?.compareAtCents != null ? (p.compareAtCents / 100).toFixed(2) : ""} className={inputCls} placeholder="e.g. 25.00" />
          </Field>
          <Field label="Currency"><input name="currency" defaultValue={p?.currency ?? "USD"} maxLength={3} className={inputCls} /></Field>
          <Field label="Description" full><textarea name="description" rows={5} defaultValue={p?.description ?? ""} className={inputCls} /></Field>
          <Field label="Sizes" hint="Separate with commas, e.g. S, M, L, XL"><input name="sizes" defaultValue={p?.sizes.join(", ")} className={inputCls} /></Field>
          <Field label="Colours or clubs" hint="Separate with commas. For jerseys, list the clubs/teams."><input name="colours" defaultValue={p?.colours.join(", ")} className={inputCls} /></Field>
          <Field label="Variations / options" hint="e.g. Long sleeve, Short sleeve" full><input name="variations" defaultValue={p?.variations.join(", ")} className={inputCls} /></Field>
          <ImageInput name="images" multiple label="Add photos" />
          <Check name="featured" label="Featured" hint="Shown on the Shop overview page" defaultChecked={p?.featured} />
          <Check name="published" label="Published" hint="Visible on the public website" defaultChecked={p?.published} />
          <div className="sm:col-span-2"><Btn type="submit">Save product</Btn></div>
        </Card>
      </form>

      {p && p.images.length > 0 && (
        <Card className="mt-5">
          <p className="mb-3 font-semibold">Photos</p>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {p.images.map((im) => (
              <li key={im.id} className="grid gap-1.5">
                <span className="relative aspect-square overflow-hidden rounded bg-paper"><Image src={im.url} alt={im.alt} fill sizes="120px" className="object-cover" /></span>
                <form action={deleteProductImage.bind(null, im.id, p.id)}><ConfirmButton message="Remove this photo?" className="text-xs font-semibold text-red-700 hover:underline">Remove</ConfirmButton></form>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {p && (
        <form action={deleteProduct.bind(null, p.id)} className="mt-8">
          <ConfirmButton message="Delete this product and its photos permanently? This cannot be undone.">Delete product permanently</ConfirmButton>
        </form>
      )}
    </>
  );
}
