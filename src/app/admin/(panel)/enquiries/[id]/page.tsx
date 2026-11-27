import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { whatsappLink } from "@/lib/format";
import { Btn, Card, Field, Flash, inputCls, PageHeader } from "../../../ui";
import { ConfirmButton } from "../../../ConfirmButton";
import { deleteEnquiry, updateEnquiry } from "../actions";
import { STATUS_LABEL, TYPE_LABEL } from "../labels";

export default async function EnquiryDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; saved?: string }> }) {
  await requireUser("ADMIN");
  const e = await db.enquiry.findUnique({ where: { id: (await params).id } });
  if (!e) notFound();
  const sp = await searchParams;
  const rows: [string, string | number | null | undefined][] = [
    ["Type", TYPE_LABEL[e.type]], ["Received", e.createdAt.toLocaleString("en-GB", { dateStyle: "full", timeStyle: "short" })],
    ["Name", e.name], ["Organisation", e.organisation], ["Phone", e.phone], ["Email", e.email],
    ["Player", e.playerName], ["Player age", e.playerAge], ["Gender", e.playerGender], ["Branch", e.branch],
    ...(e.type === "ACADEMY_REGISTRATION" ? [["Guardian confirmation", e.guardianConsent ? "Confirmed" : "Not confirmed"] as [string, string]] : []),
    ["Product / subject", e.productRef], ["Quantity", e.quantity],
  ];
  const wa = whatsappLink(e.phone ?? undefined, `Hello ${e.name}, this is JADEL replying to your enquiry.`);
  return (
    <>
      <Link href="/admin/enquiries" className="text-sm text-muted hover:underline">← Enquiries</Link>
      <PageHeader title={e.name} text={TYPE_LABEL[e.type]} />
      <Flash sp={sp} />
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <dl className="grid gap-2 text-sm">
            {rows.filter(([, v]) => v != null && v !== "").map(([k, v]) => <div key={k} className="grid grid-cols-[140px_1fr] gap-2"><dt className="text-muted">{k}</dt><dd className="font-medium">{v}</dd></div>)}
          </dl>
          {e.message && <div className="mt-4 whitespace-pre-line rounded-md bg-paper p-4 text-sm">{e.message}</div>}
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            {e.email && <a className="font-semibold hover:underline" href={`mailto:${e.email}`}>Reply by email</a>}
            {e.phone && <a className="font-semibold hover:underline" href={`tel:${e.phone.replace(/\s/g, "")}`}>Call</a>}
            {wa && <a className="font-semibold text-emerald-700 hover:underline" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
          </div>
        </Card>
        <div className="grid content-start gap-5">
          <form action={updateEnquiry.bind(null, e.id)}>
            <Card className="grid gap-3">
              <Field label="Status"><select name="status" defaultValue={e.status} className={inputCls}>{Object.entries(STATUS_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
              <Field label="Internal notes"><textarea name="internalNotes" rows={4} defaultValue={e.internalNotes ?? ""} className={inputCls} /></Field>
              <Btn type="submit">Save</Btn>
            </Card>
          </form>
          <form action={deleteEnquiry.bind(null, e.id)}>
            <ConfirmButton message="Permanently delete this enquiry and all personal details in it? Use this for data-removal requests. This cannot be undone.">Delete enquiry (data removal)</ConfirmButton>
          </form>
        </div>
      </div>
    </>
  );
}
