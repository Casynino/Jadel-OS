export function whatsappLink(number: string | undefined, text: string) {
  const digits = (number ?? "").replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function formatPrice(cents: number | null, currency = "USD") {
  if (cents == null) return null;
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}

export function formatDate(d: Date | null | undefined) {
  if (!d) return "";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(d);
}

export function slugify(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").slice(0, 80);
}

export const STOCK_LABEL: Record<string, string | null> = {
  NOT_STATED: null,
  IN_STOCK: "In stock",
  LOW_STOCK: "Low stock",
  OUT_OF_STOCK: "Out of stock",
  MADE_TO_ORDER: "Made to order",
};

/** Percentage saved, only when a real "was" price is higher than the current price. */
export function discountPct(price: number | null, was: number | null) {
  if (price == null || was == null || was <= price) return null;
  return Math.round((1 - price / was) * 100);
}
export const optionLabel = (category: string) => (category === "JERSEYS_KITS" || category === "ACADEMY_MERCH" ? "Club / team" : "Colour");
