# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

LeoShift — a Next.js (App Router) marketing site + booking flow + internal admin dashboard for a packers-and-movers business. Package name is `porter-clone`.

## Commands

```bash
npm run dev      # start dev server (localhost:3000)
npm run build    # production build
npm run start    # run production build
npm run lint     # eslint (flat config, eslint-config-next)
```

There is no test suite configured in this repo.

## Environment

Copy `env.local.example` to `.env.local`. Required variables:
- `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` — Turso (libSQL) database, the only datastore.
- `GMAIL_USER`, `GMAIL_APP_PASSWORD` — Gmail SMTP (App Password auth, via `nodemailer`) for emailing quotation/invoice PDFs to customers. `GMAIL_APP_PASSWORD` is a Google Account "App Password" (requires 2-Step Verification), not the account's login password.
- `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, `ADMIN_WHATSAPP_NUMBER` — WhatsApp Cloud API for order notifications (currently only the admin-facing `admin_update` notification on new orders is active; customer-facing quotation/invoice delivery over WhatsApp is not yet configured — email is the active delivery channel for those).
- `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_BUCKET` — S3 bucket that hosts generated order-confirmation PDFs (bucket must allow public read, since the URL is sent directly to customers over WhatsApp).
- `NEXT_PUBLIC_APP_URL` — used when generating PDFs.

Note: `data/orders.db*` files are leftovers from a prior `better-sqlite3` setup (see commit `9f52d91`); the app now reads/writes exclusively through Turso via `lib/db.js`. Ignore these files.

## Architecture

**Route groups**: `app/(main)/` holds the public marketing site (home, about, blog, contact, faq, legal pages) sharing `app/(main)/layout.jsx` (Header + Footer). `app/admin/` is a separate, gated tree using `app/admin/layout.jsx` → `AdminAuthWrapper`.

**Booking flow** (`app/(main)/[city]/booking/page.jsx`): a client-only, 3-step form (`step` state, no routing) — basic details → itemized inventory (bedroom/kitchen/living/others sections, each independently toggleable) → review & submit. Price estimate is computed client-side as `total * 0.9` to `total * 1.2` from item quantity × unitPrice. `[city]` is resolved against `data/cityContent.js` via `getCityContent(cityKey)`, which supplies per-city SEO copy, "why us" cards, and hero text — adding a new city means adding an entry there, not new route files. On submit, POSTs to `/api/orders`; a `409` response means the customer already has a `pending` order (server-side phone-number dedup) and shows a blocking modal instead of a form error.

**Admin dashboard** (`app/admin/confirmorder/page.jsx`): single-page client component that lists orders from `GET /api/orders`, lets an executive edit pickup/drop/date/price/notes and the item list per order, then confirm it. Auth is a hardcoded 2-user email/password check in `AdminAuthWrapper.jsx` gated behind `sessionStorage` (not a real auth system — do not treat it as secure, and do not add real secrets to that file since credentials are in plaintext client-side JS).

**Order lifecycle** (`app/api/orders/`) — a real move goes `pending` → `confirmed` (quotation sent, repeatable) → `completed` (invoice sent, terminal):
1. `POST /api/orders` — creates an order with `status: "pending"`, computed `estimateLow`/`estimateHigh` (a rough customer-facing range from the itemized furniture list), and fires an admin-facing WhatsApp template notification (`admin_update`). Rejects with 409 if the same phone number already has a pending order.
2. `PUT /api/orders/[id]` — admin edits (adminPickup/adminDrop/adminDate/finalPrice/adminNotes/itemDetails/billingDetails/status). Admin-corrected fields are separate columns from the customer's original submission (`pickup` vs `adminPickup`, etc.) so the original request is preserved alongside admin overrides. `billingDetails` is merged shallowly per sub-object (`pickup`/`drop`/`charges`), not replaced wholesale.
3. `POST /api/orders/[id]/quotation` — the admin sends a **quotation** (a fixed-price offer): assigns `quotationNo` on first send only (subsequent sends reuse it and just regenerate the PDF with current data), generates the PDF via `generateQuotationPdf`, uploads to S3, moves `status` from `pending` to `confirmed` (a no-op if already `confirmed`), and emails + WhatsApps the PDF to the customer. Can be called repeatedly until the order is `completed`.
4. `POST /api/orders/[id]/invoice` — the admin marks the job **completed**: requires `status === "confirmed"` (a quotation must exist first), assigns `invoiceNo` once, generates the PDF via `generateInvoicePdf` (uses `finalPrice` as the authoritative total if set, otherwise the computed total), uploads to S3, sets `status: "completed"`, and emails + WhatsApps the invoice to the customer. This is a one-way transition — there's no route that re-opens a completed order.
5. `GET /api/orders` also auto-purges orders whose `adminDate`/`movingDate` is in the past and whose status is not `completed`, on every list fetch.

Both the quotation and invoice sends reuse the same approved WhatsApp template (`order_confirmation_with_document`, via `lib/whatsapp.js`) — only the attached PDF and filename differ, since the template's body only takes the customer's name. Email delivery (`lib/email.js`, via `nodemailer` + Gmail SMTP) attaches the same in-memory PDF buffer directly rather than re-fetching from S3, and both routes treat email/WhatsApp as best-effort — a delivery failure on either channel doesn't fail the request, and both results (`{ success, error }`) are returned alongside the updated order so the admin UI can report per-channel status. `lib/orderPricing.js` (`computeOrderTotals`) is the single source of truth for the total shown in both the PDF and the email — always compute the email's `totalAmount` from there instead of re-deriving it, so the two never drift.

**Data layer** (`lib/db.js`): single `orders` table in Turso. `getDb()` runs `CREATE TABLE IF NOT EXISTS` for the base schema, then self-heals any already-deployed database by diffing `PRAGMA table_info(orders)` against a `NEW_COLUMNS` manifest and running `ALTER TABLE ... ADD COLUMN` for whatever's missing — there's no separate migration step, so **adding a column means adding it to `NEW_COLUMNS`**, not just the `CREATE TABLE` string. `itemDetails` and `billingDetails` are stored as JSON string columns; `rowToOrder()` parses both back into objects (`billingDetails` is deep-merged over `DEFAULT_BILLING_DETAILS` so older rows without it don't break the admin UI). `getNextSequence(db, name)` hands out gapless, atomic sequence numbers (via a `counters` table + `UPDATE ... RETURNING`) for `quotationNo`/`invoiceNo`; format with `formatSequence()` (zero-padded to 4 digits) before storing/displaying. When adding order fields, update `NEW_COLUMNS` (or `DEFAULT_BILLING_DETAILS` for anything that belongs in the JSON blob), the `INSERT`/`UPDATE` SQL in the relevant route, and `rowToOrder` together — there's no ORM enforcing shape consistency.

**PDF generation** (`lib/generateOrderPdf.js`): exports `generateQuotationPdf(order)` and `generateInvoicePdf(order)`, both built from one shared internal `buildDocument()` — the two documents are ~95% identical (banner title, doc-number field, and whether `finalPrice` can override the computed total are the only differences). Drawn manually with `pdfkit` via absolute-positioned `doc.text()`/`doc.rect()` calls and a running `y` cursor, mirroring a real LeoShift quotation format: company/GST/PAN header, item-by-item furniture table (from `itemDetails`) *plus* a service-charge breakdown (freight/packing/loading/etc. + SGST/CGST, from `order.billingDetails.charges`) that both feed into one final total (computed via `lib/orderPricing.js`'s `computeOrderTotals`, shared with the delivery email), rendered in words via `lib/numberToWords.js`. Company contact info, bank details, the note, and the Terms & Conditions are hardcoded constants in this file, not customer data. When editing layout, watch the manual pagination checks (`ensureSpace(y, neededHeight)`) scattered through the function — they must stay ahead of whatever content follows, and `ensureSpace` itself must compare against `doc.page.height - doc.page.margins.bottom` (the real printable edge), not the raw page height, or pdfkit's own auto-pagination will silently fragment a row across pages.

## Path aliases

`@/*` maps to the project root (see `jsconfig.json`).
