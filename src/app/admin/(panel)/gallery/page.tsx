import Image from "next/image";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Badge, Btn, Card, Field, Flash, inputCls, PageHeader } from "../../ui";
import { ImageInput } from "../../ImageInput";
import { ConfirmButton } from "../../ConfirmButton";
import { addVideo, deleteGallery, toggleGallery, uploadPhotos } from "./actions";

export default async function GalleryAdmin({ searchParams }: { searchParams: Promise<{ b?: string; consent?: string; error?: string; saved?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const brand = sp.b === "SHOWROOM" ? "SHOWROOM" : sp.b === "ACADEMY" ? "ACADEMY" : undefined;
  const pending = sp.consent === "pending";
  const items = await db.galleryItem.findMany({
    where: { ...(brand ? { brand } : {}), ...(pending ? { brand: "ACADEMY", consentConfirmed: false } : {}) },
    orderBy: [{ brand: "asc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
  });
  const qs = new URLSearchParams({ ...(sp.b ? { b: sp.b } : {}), ...(pending ? { consent: "pending" } : {}) }).toString();
  const back = `/admin/gallery${qs ? `?${qs}` : ""}`;
  const tab = (href: string, label: string, on: boolean) => <Link href={href} className={`rounded-full px-3 py-1 ${on ? "bg-ink text-white" : "bg-white ring-1 ring-line"}`}>{label}</Link>;

  return (
    <>
      <PageHeader title="Gallery" text="Separate Academy and Showroom galleries. Academy photos need guardian consent confirmed before they appear publicly." />
      <Flash sp={sp} />
      <div className="grid gap-5 lg:grid-cols-2">
        <form action={uploadPhotos}>
          <Card className="grid gap-3 sm:grid-cols-2">
            <p className="font-semibold sm:col-span-2">Upload photos</p>
            <Field label="Gallery"><select name="brand" className={inputCls}><option value="ACADEMY">Academy</option><option value="SHOWROOM">Showroom</option></select></Field>
            <Field label="Album" hint="e.g. Training, Tournaments, New arrivals"><input name="album" className={inputCls} /></Field>
            <Field label="Description (alt text)" full><input name="alt" required className={inputCls} placeholder="e.g. Under-11 team celebrating with the trophy" /></Field>
            <Field label="Caption (optional)" full><input name="caption" className={inputCls} /></Field>
            <ImageInput name="photos" multiple label="Photos" />
            <label className="flex items-start gap-2.5 text-sm sm:col-span-2"><input type="checkbox" name="consent" className="mt-0.5 h-4 w-4" /><span>Academy photos: I confirm parents/guardians of identifiable children have given consent to publish.</span></label>
            <div className="sm:col-span-2"><Btn type="submit">Upload</Btn></div>
          </Card>
        </form>
        <form action={addVideo}>
          <Card className="grid gap-3 sm:grid-cols-2">
            <p className="font-semibold sm:col-span-2">Add a video</p>
            <Field label="Gallery"><select name="brand" className={inputCls}><option value="ACADEMY">Academy</option><option value="SHOWROOM">Showroom</option></select></Field>
            <Field label="Album"><input name="album" className={inputCls} /></Field>
            <Field label="YouTube or Vimeo link" full><input name="url" type="url" required className={inputCls} /></Field>
            <Field label="Title" full><input name="alt" required className={inputCls} /></Field>
            <label className="flex items-start gap-2.5 text-sm sm:col-span-2"><input type="checkbox" name="consent" className="mt-0.5 h-4 w-4" /><span>Academy videos: guardian consent confirmed.</span></label>
            <div className="sm:col-span-2"><Btn type="submit">Add video</Btn></div>
          </Card>
        </form>
      </div>

      <div className="mb-4 mt-8 flex flex-wrap gap-1.5 text-sm">
        {tab("/admin/gallery", "All", !brand && !pending)}{tab("/admin/gallery?b=ACADEMY", "Academy", brand === "ACADEMY" && !pending)}
        {tab("/admin/gallery?b=SHOWROOM", "Showroom", brand === "SHOWROOM")}{tab("/admin/gallery?consent=pending", "Consent pending", pending)}
      </div>
      {items.length === 0 ? <p className="rounded-lg bg-white p-8 text-center text-sm text-muted ring-1 ring-line">Nothing here.</p> : (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
          {items.map((it) => (
            <li key={it.id} className="overflow-hidden rounded-lg bg-white ring-1 ring-line">
              <div className="relative aspect-square bg-paper">
                {(it.kind === "PHOTO" || it.thumbUrl) && <Image src={it.kind === "PHOTO" ? it.url : it.thumbUrl!} alt={it.alt} fill sizes="200px" className="object-cover" />}
              </div>
              <div className="grid gap-2 p-3 text-xs">
                <p className="line-clamp-2 font-medium">{it.alt}</p>
                <div className="flex flex-wrap gap-1">
                  <Badge tone={it.brand === "ACADEMY" ? "blue" : "red"}>{it.brand === "ACADEMY" ? "Academy" : "Showroom"}</Badge>
                  {it.kind === "VIDEO" && <Badge>Video</Badge>}
                  {it.brand === "ACADEMY" && (it.consentConfirmed ? <Badge tone="green">Consent ✓</Badge> : <Badge tone="amber">No consent</Badge>)}
                  {!it.published && <Badge tone="amber">Hidden</Badge>}
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1">
                  {it.brand === "ACADEMY" && <form action={toggleGallery.bind(null, it.id, "consentConfirmed", back)}><button className="font-semibold hover:underline">{it.consentConfirmed ? "Unconfirm consent" : "Confirm consent"}</button></form>}
                  <form action={toggleGallery.bind(null, it.id, "published", back)}><button className="font-semibold hover:underline">{it.published ? "Hide" : "Show"}</button></form>
                  <form action={deleteGallery.bind(null, it.id, back)}><ConfirmButton message="Delete this item?" className="font-semibold text-red-700 hover:underline">Delete</ConfirmButton></form>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
