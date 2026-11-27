# JADEL website (jadelfa.com)

One site, two separate brand identities: **JADEL Football Academy** and **JADEL Showroom**. Source brief: client's website development brief (in conversation history; key rules below).

## Stack
Next.js 15 (App Router) · TypeScript · Tailwind v4 · Prisma 6 · PostgreSQL (Neon in production, local `jadel_dev` for development) · Vercel Blob for admin uploads.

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

## Roles
- ADMIN: everything, incl. enquiries, contact settings, staff accounts.
- EDITOR: products, news, gallery, achievements, branches.
- Enforced server-side with `requireUser("ADMIN")` in every admin page/action; `src/middleware.ts` is only a first check.

## Commands
- `npm run dev` · `npm run build` · `npm run lint`
- `npm run db:migrate` (local) · `npm run db:deploy` (production) · `npm run db:seed` (idempotent; seeds only brief-confirmed facts)

## Never push without Nino saying "push" (Vercel build credit).
