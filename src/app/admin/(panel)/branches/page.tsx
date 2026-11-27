import type { Branch } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Badge, Btn, Card, Check, Field, Flash, inputCls, PageHeader } from "../../ui";
import { ImageInput } from "../../ImageInput";
import { saveBranch } from "./actions";

function Form({ b }: { b?: Branch }) {
  return (
    <form action={saveBranch.bind(null, b?.id ?? null)} className="grid gap-3 sm:grid-cols-2">
      <Field label="Branch name"><input name="name" required defaultValue={b?.name} className={inputCls} /></Field>
      <Field label="City"><input name="city" required defaultValue={b?.city} className={inputCls} /></Field>
      <Field label="Country"><input name="country" required defaultValue={b?.country} className={inputCls} /></Field>
      <Field label="Display order"><input name="sortOrder" type="number" defaultValue={b?.sortOrder ?? 0} className={inputCls} /></Field>
      <Field label="Summary" full><textarea name="summary" rows={2} defaultValue={b?.summary ?? ""} className={inputCls} /></Field>
      <Field label="Programmes / services offered" hint="Comma separated. Only confirmed programmes." full><input name="services" defaultValue={b?.services.join(", ")} className={inputCls} /></Field>
      <Field label="Training / operating address" full><input name="address" defaultValue={b?.address ?? ""} className={inputCls} /></Field>
      <Field label="Google Maps link"><input name="mapUrl" type="url" defaultValue={b?.mapUrl ?? ""} className={inputCls} /></Field>
      <Field label="Phone"><input name="phone" defaultValue={b?.phone ?? ""} className={inputCls} /></Field>
      <Field label="WhatsApp"><input name="whatsapp" defaultValue={b?.whatsapp ?? ""} className={inputCls} /></Field>
      <Field label="Email"><input name="email" type="email" defaultValue={b?.email ?? ""} className={inputCls} /></Field>
      <ImageInput name="image" label={b?.imageUrl ? "Replace photo" : "Photo"} />
      <Check name="published" label="Published" defaultChecked={b ? b.published : true} />
      <div className="sm:col-span-2"><Btn type="submit">{b ? "Save branch" : "Add branch"}</Btn></div>
    </form>
  );
}

export default async function BranchesAdmin({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const branches = await db.branch.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageHeader title="Branches" text="Academy locations. Add addresses and map links once confirmed." />
      <Flash sp={sp} />
      <div className="grid gap-3">
        {branches.map((b) => (
          <details key={b.id} className="rounded-2xl bg-white ring-1 ring-line">
            <summary className="flex cursor-pointer items-center gap-3 px-4 py-3">
              <span className="flex-1 font-medium">{b.name} <span className="text-muted">· {b.city}, {b.country}</span></span>
              {!b.address && <Badge tone="amber">No address</Badge>}{!b.published && <Badge tone="amber">Hidden</Badge>}
            </summary>
            <div className="border-t border-line p-4"><Form b={b} /></div>
          </details>
        ))}
      </div>
      <Card className="mt-6"><p className="mb-3 font-semibold">Add branch</p><Form /></Card>
    </>
  );
}
