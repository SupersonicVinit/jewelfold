# Jewelfold

Jewelfold is a catalogue and sales tool for jewellery businesses. A jeweller keeps every piece in one place, shares a protected catalogue with buyers, and turns buyer interest into quotation requests and customer records.

## What it does

**For the jeweller (dashboard)**
- **Products:** add and edit pieces with images, files, gemstone details and certificates.
- **Collections:** group products into collections to share or present.
- **Customers:** a simple customer list and profile, with activity, product views and purchases.
- **Quotations:** see and manage quotation requests that buyers send from the catalogue.
- **Analytics:** see who viewed what in the shared catalogue.
- **Workspaces:** run more than one business or team from one account, with members and settings.

**For the buyer (shared portal)**
- A public catalogue of products and collections, with watermarked images.
- Private catalogues ask for access first, and the jeweller approves or rejects each request.
- Buyers can request a quotation on any piece.

## Why it exists

Jewellers often share designs over WhatsApp and PDFs, lose track of who saw what, and re-type the same product details again and again. Jewelfold gives them one catalogue they control, safe sharing, and a clear trail from "viewed" to "asked for a quote" to "customer".

## Built with

- React, TypeScript, Vite, Tailwind CSS and shadcn/ui
- Supabase for auth, Postgres, storage and row-level security
- Built with AI-assisted tools (Lovable)

## Run it locally

```sh
npm install
cp .env.example .env   # add your own Supabase URL and anon key
npm run dev
```
