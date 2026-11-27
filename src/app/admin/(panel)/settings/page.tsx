import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSettings, SETTING_KEYS } from "@/lib/settings";
import { Btn, Card, Field, Flash, inputCls, PageHeader } from "../../ui";

async function save(form: FormData) {
  "use server";
  await requireUser("ADMIN");
  for (const { key } of SETTING_KEYS) {
    let value = String(form.get(key) ?? "").trim().slice(0, 500);
    if (key.endsWith("_url") && value && !/^https:\/\//.test(value)) redirect(`/admin/settings?error=${encodeURIComponent(`${key.replace(/_/g, " ")} must start with https://`)}`);
    if (key.endsWith("_whatsapp")) value = value.replace(/[^\d+]/g, "");
    await db.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }
  revalidatePath("/", "layout");
  redirect("/admin/settings?saved=1");
}

export default async function SettingsAdmin({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  await requireUser("ADMIN");
  const [s, sp] = await Promise.all([getSettings(), searchParams]);
  return (
    <>
      <PageHeader title="Contacts & social" text="Official details supplied by JADEL. Empty fields are hidden on the website (WhatsApp buttons appear once a number is added)." />
      <Flash sp={sp} />
      <form action={save}>
        <Card className="grid gap-4 sm:grid-cols-2">
          {SETTING_KEYS.map(({ key, label }) => (
            <Field key={key} label={label}><input name={key} defaultValue={s[key] ?? ""} className={inputCls} /></Field>
          ))}
          <div className="sm:col-span-2"><Btn type="submit">Save</Btn></div>
        </Card>
      </form>
    </>
  );
}
