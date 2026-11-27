import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Btn, Card, Check, Field, Flash, inputCls, PageHeader } from "../../../ui";
import { ImageInput } from "../../../ImageInput";
import { ConfirmButton } from "../../../ConfirmButton";
import { deleteNews, saveNews } from "../actions";

export default async function NewsEdit({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; saved?: string }> }) {
  await requireUser();
  const { id } = await params;
  const sp = await searchParams;
  const p = id === "new" ? null : await db.newsPost.findUnique({ where: { id } });
  if (id !== "new" && !p) notFound();
  const dateVal = p?.publishedAt ? p.publishedAt.toISOString().slice(0, 10) : "";
  return (
    <>
      <Link href="/admin/news" className="text-sm text-muted hover:underline">← News</Link>
      <PageHeader title={p ? "Edit article" : "Write article"} />
      <Flash sp={sp} />
      <form action={saveNews.bind(null, p?.id ?? null)}>
        <Card className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" full><input name="title" required defaultValue={p?.title} className={inputCls} /></Field>
          <Field label="Section">
            <select name="brand" defaultValue={p?.brand ?? "ACADEMY"} className={inputCls}><option value="ACADEMY">Football Academy</option><option value="SHOWROOM">Showroom</option><option value="JADEL">JADEL (general)</option></select>
          </Field>
          <Field label="Publish date" hint="Leave empty to use today when published"><input type="date" name="publishedAt" defaultValue={dateVal} className={inputCls} /></Field>
          <Field label="Short summary" full><textarea name="excerpt" rows={2} defaultValue={p?.excerpt ?? ""} className={inputCls} /></Field>
          <Field label="Article" hint="Leave a blank line between paragraphs." full><textarea name="body" rows={12} required defaultValue={p?.body} className={inputCls} /></Field>
          <Field label="Video link (optional)" hint="YouTube or Vimeo link" full><input name="videoUrl" type="url" defaultValue={p?.videoUrl ?? ""} className={inputCls} /></Field>
          {p?.coverUrl && <div className="relative aspect-[16/9] w-64 overflow-hidden rounded sm:col-span-2"><Image src={p.coverUrl} alt="" fill sizes="256px" className="object-cover" /></div>}
          <ImageInput name="cover" label={p?.coverUrl ? "Replace cover photo" : "Cover photo"} />
          <Field label="Cover photo description (alt text)" full><input name="coverAlt" defaultValue={p?.coverAlt ?? ""} className={inputCls} /></Field>
          <Check name="published" label="Published" hint="Only publish identifiable photos of children with guardian consent." defaultChecked={p?.published} />
          <div className="sm:col-span-2"><Btn type="submit">Save article</Btn></div>
        </Card>
      </form>
      {p && <form action={deleteNews.bind(null, p.id)} className="mt-8"><ConfirmButton message="Delete this article permanently?">Delete article</ConfirmButton></form>}
    </>
  );
}
