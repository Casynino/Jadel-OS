# JADEL website (jadelfa.com)

One site, two separate brand identities: **JADEL Football Academy** and **JADEL Showroom**. Source brief: client's website development brief (in conversation history; key rules below).

## Stack
Next.js 15 (App Router) · TypeScript · Tailwind v4 · Prisma 6 · PostgreSQL (Neon in production, local `jadel_dev` for development) · Vercel Blob for admin uploads.

## Design rules (decided with Nino, 2026-11-27)
- Every public page sits on one live scene: `PitchScene` (WebGL night pitch under floodlights, fixed behind the page, moves with scroll), like Target Express's sky. Public pages are dark; `.bg-white/.bg-paper/.bg-sr-mist` become dark glass via `:is(.site,.admin)` rules in globals.css. For a solid white surface use `bg-[#fff]`, never `bg-white`.
- Admin uses Nino's Zelab style: dark atmosphere (`.admin-sky`), floating rounded sidebar with search and grouped icon nav (`AdminSidebar`), greeting banner, stat cards with icon chips.
- The shop opens straight to products (`ShopBrowser`: chips, filters, sort, quick add). No big empty banners — pages without a photo get a slim title. No decorative shapes: no diagonal stripes, ball line-art, giant faded numbers, glows, hover zooms, uppercase tracked micro-labels.
- Section labels use `<Label>` (short coloured rule = signature: yellow Academy, red Shop). Buttons use `.btn` + variant classes (in `@layer components` so Tailwind utilities like `hidden` still win).
- Phones must feel like an app: bottom `TabBar`, installable (`app/manifest.ts`).
- Check every change at 390, 820, 1349 and 1519 px wide: no sideways scroll, no overlapping text.
- The shop's real name is **JADEL FA Sports** (from its Facebook page). Some URLs/keys still say `showroom` (kept on purpose).

## Brand rules (do not mix)
- Academy: navy `ac-navy`/`ac-deep` + yellow `ac-yellow`, condensed uppercase type (`.ac-display`, Barlow Condensed). Official JFA crest kept in its own colours.
- Showroom: red `sr-red`, blue `sr-blue`, navy `sr-navy`, clean retail type (`.sr-display`, Archivo). Current Showroom logo is an interim wordmark (`ShowroomLogo`) until the official logo is supplied.
- JADEL group pages (about, locations, news, contact) use the neutral ink/paper shell.
- Tokens live in `src/app/globals.css`.

## Content rules (from the brief)
- Never invent prices, stock, specs, schedules, fees, staff names/titles, partners, phone numbers, emails or addresses. Empty = hidden or "to be confirmed"; price empty = "Price on request".
- 2034 World Cup Project is an ambition, never a guarantee for any player.
- Do not imply the Showroom operates at Academy branches.
- Child privacy: Academy gallery items only show publicly when `consentConfirmed = true`. Enquiries (contain children's data) are ADMIN-only.

## Shop and orders
- Cart lives in the browser; `placeOrder` (src/app/actions/order.ts) re-reads every price from the DB — never trust client prices. Prices stored as integer cents.
- No online payment. After placing, the customer is sent to WhatsApp (`showroom_whatsapp` setting) with the order summary.
- Delivery: Harare only. `deliveryFeeCents` null = "to be confirmed" (never assume 0); pickup = 0. Optional flat fee in settings `delivery_fee_harare`.
- `status` and `paymentStatus` are separate. Payment is only marked PAID by staff after money is received. Every staff change writes an `OrderEvent` (audit). Order items snapshot name and price.
- Orders are ADMIN-only in the admin panel (they hold customer addresses).

## Roles
- ADMIN: everything, incl. enquiries, contact settings, staff accounts.
- EDITOR: products, news, gallery, achievements, branches.
- Enforced server-side with `requireUser("ADMIN")` in every admin page/action; `src/middleware.ts` is only a first check.

## Commands
- `npm run dev` · `npm run build` · `npm run lint`
- `npm run db:migrate` (local) · `npm run db:deploy` (production) · `npm run db:seed` (idempotent; seeds only brief-confirmed facts)

## Never push without Nino saying "push" (Vercel build credit).
