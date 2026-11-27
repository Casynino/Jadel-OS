"use server";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import type { EnquiryType } from "@prisma/client";
import { db } from "@/lib/db";

export type EnquiryState = { ok: boolean; message: string; errors?: Record<string, string>; values?: Record<string, string> } | null;

const opt = (max: number) => z.string().trim().max(max).optional().transform((v) => (v ? v : undefined));

const base = z.object({
  type: z.enum(["ACADEMY_REGISTRATION", "SHOWROOM_PRODUCT", "CUSTOM_KIT", "BULK_ORDER", "GENERAL"]),
  name: z.string().trim().min(2, "Please enter your name").max(120),
  phone: opt(40),
  email: z.string().trim().max(160).optional().transform((v) => (v ? v : undefined)).pipe(z.string().email("Enter a valid email").optional()),
  message: opt(3000),
  playerName: opt(120),
  playerAge: z.string().optional().transform((v) => (v ? Number(v) : undefined)).pipe(z.number().int().min(2, "Check the age").max(19, "Check the age").optional()),
  playerGender: opt(20),
  branch: opt(60),
  guardianConsent: z.string().optional().transform((v) => v === "on"),
  organisation: opt(160),
  productRef: opt(200),
  quantity: opt(60),
});

const RATE_LIMIT = 5; // submissions per IP
const WINDOW_MIN = 10;

export async function submitEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  // Honeypot: real visitors never fill this hidden field.
  if (String(form.get("website") ?? "").length > 0) return { ok: true, message: "Thank you. We’ll be in touch." };

  const raw = Object.fromEntries([...form.entries()].filter(([k, v]) => typeof v === "string" && k !== "website" && !k.startsWith("$"))) as Record<string, string>;
  const fail = (message: string, errors?: Record<string, string>): EnquiryState => ({ ok: false, message, errors, values: raw });

  const parsed = base.safeParse(raw);
  const errors: Record<string, string> = {};
  if (!parsed.success) for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
  if (!raw.phone?.trim() && !raw.email?.trim()) errors.phone ??= "Phone or email required";
  if (raw.type === "ACADEMY_REGISTRATION") {
    if (!raw.playerName?.trim()) errors.playerName ??= "Enter the player’s name";
    if (!raw.playerAge?.trim()) errors.playerAge ??= "Enter the player’s age";
    if (raw.guardianConsent !== "on") errors.guardianConsent ??= "Parent or guardian confirmation is required";
  }
  if (!parsed.success || Object.keys(errors).length) return fail("Please check the highlighted fields.", errors);
  const d = parsed.data;

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  const ipHash = createHash("sha256").update(`${ip}:${process.env.SESSION_SECRET ?? ""}`).digest("hex").slice(0, 32);
  const recent = await db.enquiry.count({ where: { ipHash, createdAt: { gte: new Date(Date.now() - WINDOW_MIN * 60_000) } } });
  if (recent >= RATE_LIMIT) return fail("Too many enquiries in a short time. Please try again in a few minutes or contact us on WhatsApp.");

  await db.enquiry.create({
    data: {
      type: d.type as EnquiryType,
      name: d.name, phone: d.phone, email: d.email, message: d.message,
      playerName: d.type === "ACADEMY_REGISTRATION" ? d.playerName : undefined,
      playerAge: d.type === "ACADEMY_REGISTRATION" ? d.playerAge : undefined,
      playerGender: d.type === "ACADEMY_REGISTRATION" ? d.playerGender : undefined,
      guardianConsent: d.type === "ACADEMY_REGISTRATION" ? d.guardianConsent : false,
      branch: d.branch, organisation: d.organisation, productRef: d.productRef, quantity: d.quantity,
      ipHash,
    },
  });

  return { ok: true, message: "Thank you — your enquiry has been received. The JADEL team will contact you soon." };
}
