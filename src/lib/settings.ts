import "server-only";
import { cache } from "react";
import { db } from "./db";

export const SETTING_KEYS = [
  { key: "academy_phone", label: "Academy phone" },
  { key: "academy_whatsapp", label: "Academy WhatsApp (international format, e.g. 263771234567)" },
  { key: "academy_email", label: "Academy email" },
  { key: "showroom_phone", label: "Shop phone" },
  { key: "showroom_whatsapp", label: "Shop WhatsApp (international format)" },
  { key: "showroom_email", label: "Shop email" },
  { key: "showroom_address", label: "Shop physical address" },
  { key: "showroom_map_url", label: "Shop Google Maps link" },
  { key: "showroom_hours", label: "Shop opening hours" },
  { key: "delivery_fee_harare", label: "Harare delivery fee (number, same currency as products — leave empty if it varies)" },
  { key: "shop_currency", label: "Shop currency code (e.g. USD)" },
  { key: "facebook_url", label: "Academy Facebook page URL" },
  { key: "facebook_shop_url", label: "Shop Facebook page URL" },
  { key: "instagram_url", label: "Instagram URL" },
  { key: "tiktok_url", label: "TikTok URL" },
  { key: "youtube_url", label: "YouTube URL" },
] as const;

export type SettingKey = (typeof SETTING_KEYS)[number]["key"];
export type Settings = Partial<Record<SettingKey, string>>;

export const getSettings = cache(async (): Promise<Settings> => {
  try {
    const rows = await db.setting.findMany();
    return Object.fromEntries(rows.filter((r) => r.value.trim()).map((r) => [r.key, r.value.trim()]));
  } catch {
    return {};
  }
});
