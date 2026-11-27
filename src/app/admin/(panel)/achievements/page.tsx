import type { Achievement } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Badge, Btn, Card, Check, Field, Flash, inputCls, PageHeader } from "../../ui";
import { ImageInput } from "../../ImageInput";
import { ConfirmButton } from "../../ConfirmButton";
import { deleteAchievement, saveAchievement } from "./actions";

function Form({ a }: { a?: Achievement }) {
  return (
    <form action={saveAchievement.bind(null, a?.id ?? null)} className="grid gap-3 sm:grid-cols-2">
      <Field label="Year"><input name="year" type="number" required defaultValue={a?.year ?? new Date().getFullYear()} className={inputCls} /></Field>
      <Field label="Title"><input name="title" required defaultValue={a?.title} className={inputCls} /></Field>
      <Field label="Competition"><input name="competition" defaultValue={a?.competition ?? ""} className={inputCls} /></Field>
      <Field label="Age group"><input name="ageGroup" defaultValue={a?.ageGroup ?? ""} className={inputCls} /></Field>
      <Field label="Location"><input name="location" defaultValue={a?.location ?? ""} className={inputCls} /></Field>
      <Field label="Order within year" hint="Lower shows first"><input name="sortOrder" type="number" defaultValue={a?.sortOrder ?? 0} className={inputCls} /></Field>
      <Field label="Highlights" hint="One per line. Only verified facts." full><textarea name="highlights" rows={4} defaultValue={a?.highlights.join("\n")} className={inputCls} /></Field>
      <ImageInput name="image" label={a?.imageUrl ? "Replace photo" : "Photo (optional)"} />
      <Check name="published" label="Published" defaultChecked={a ? a.published : true} />
      <div className="sm:col-span-2"><Btn type="submit">{a ? "Save" : "Add achievement"}</Btn></div>
    </form>
  );
}

export default async function AchievementsAdmin({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const items = await db.achievement.findMany({ orderBy: [{ year: "desc" }, { sortOrder: "asc" }] });
  return (
    <>
      <PageHeader title="Achievements" text="Trophies and milestones. Every entry should have a year, competition and age group where possible." />
      <Flash sp={sp} />
      <Card className="mb-6"><p className="mb-3 font-semibold">Add achievement</p><Form /></Card>
      <div className="grid gap-3">
        {items.map((a) => (
          <details key={a.id} className="rounded-2xl bg-white ring-1 ring-line">
            <summary className="flex cursor-pointer items-center gap-3 px-4 py-3">
              <span className="font-bold">{a.year}</span><span className="flex-1">{a.title}{a.ageGroup && <span className="text-muted"> · {a.ageGroup}</span>}</span>
              {!a.published && <Badge tone="amber">Hidden</Badge>}
            </summary>
            <div className="border-t border-line p-4">
              <Form a={a} />
              <form action={deleteAchievement.bind(null, a.id)} className="mt-4"><ConfirmButton message="Delete this achievement?">Delete</ConfirmButton></form>
            </div>
          </details>
        ))}
      </div>
    </>
  );
}
