# Proof

Proof lets businesses, agencies, creators, coaches, freelancers, and SaaS companies collect, manage, and showcase
customer testimonials through shareable collection links, then repurpose approved testimonials as a public wall and
embeddable widgets, with lightweight AI-generated insights.

## Stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS + shadcn/ui primitives · PostgreSQL via Supabase · Prisma ORM ·
Supabase Auth · Stripe · Anthropic (Claude) · Supabase Storage · Framer Motion · Zod

Pinned to Next.js 15 rather than 14.x or 16.x: several disclosed CVEs in the Next 14 line are only patched from 15
onward, and Next 16 changes enough App Router/Server Components behavior that it's a separate, deliberate upgrade
rather than something to take on mid-build. `npm audit` still reports a few high-severity advisories nested inside
Next's own vendored `sharp`/`postcss` (image optimization and CSS tooling, not app runtime code); those are fixed
only by moving to Next 16, which is out of scope here — track it separately when you're ready for that upgrade.

## Getting started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Create a Supabase project** at [supabase.com](https://supabase.com). Under Project Settings, grab:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` secret key → `SUPABASE_SERVICE_ROLE_KEY` (server-only, never expose to the client)
   - Database connection strings (pooled + direct) → `DATABASE_URL` / `DIRECT_URL`

   In Authentication → Email, enable Email/Password and Magic Link sign-in. Email confirmation should be **required**.

3. **Create a Stripe account** (test mode) at [stripe.com](https://stripe.com). Create two recurring Prices (Pro,
   Business) and grab the secret key, publishable key, and each Price ID. Set up a webhook endpoint pointing at
   `/api/webhooks/stripe` listening for `checkout.session.completed`, `customer.subscription.created`,
   `customer.subscription.updated`, `customer.subscription.deleted`, and `invoice.payment_failed`, then copy its
   signing secret.

4. **Get an Anthropic API key** at [console.anthropic.com](https://console.anthropic.com).

5. **Copy the env file and fill in real values**

   ```bash
   cp .env.example .env
   ```

6. **Run migrations and enable Row-Level Security**

   ```bash
   npm run db:migrate   # creates tables from prisma/schema.prisma
   npm run db:rls        # applies prisma/rls.sql (defense-in-depth policies)
   ```

7. **(Optional) Seed demo data** — requires your Supabase env vars to already be set, since it creates a real demo
   login via the Supabase Admin API:

   ```bash
   npm run db:seed
   # Log in with demo@proof.app / ProofDemo123!
   ```

8. **Run the dev server**

   ```bash
   npm run dev
   ```

## Environment variables

See `.env.example` for the full list. All required vars are validated at first use via `lib/env.ts`, which fails
fast with a clear error naming exactly what's missing — nothing falls back to a mocked value.

## Project structure

```
app/
  (marketing)/          # landing page, privacy, terms
  (auth)/                # login, signup, forgot/reset password
  (dashboard)/dashboard/  # authenticated app shell + pages
  c/[slug]/               # public testimonial collection page
  w/[workspaceSlug]/      # public testimonial wall
  embed/[widgetId].js/    # embeddable widget script (Route Handler)
  api/public/             # unauthenticated JSON APIs (campaign, wall, widget)
  api/webhooks/stripe/     # Stripe webhook handler
components/
  ui/          # shadcn primitives
  dashboard/   # sidebar, header, stat cards
  campaigns/   # wizard steps, campaign cards
  testimonials/# table, filters, detail drawer
  widgets/     # generator, live preview
  public/      # collection form, wall, success screens
  marketing/   # landing page sections
lib/
  actions/     # server actions per domain — the single source of truth for
               # both server components and client forms
  auth/        # Supabase clients + workspace-membership authorization
  ai/          # Claude client + insight prompt/schema
  stripe/      # Stripe client, plan config, webhook handlers
  storage/     # Supabase Storage signed-upload helpers
  validation/  # Zod schemas per domain
prisma/
  schema.prisma
  rls.sql      # Postgres Row-Level Security policies
  seed.ts
```

## Security notes

- Every server action/route re-derives the authenticated user from the Supabase session and verifies workspace
  membership before touching workspace-scoped data (`lib/auth/session.ts`) — a `workspaceId` from the client is
  never trusted on its own.
- Row-Level Security (`prisma/rls.sql`) is a second layer beneath that application check, in case a future code
  path ever queries Postgres through Supabase's `anon`/`authenticated` roles instead of the server-only Prisma
  client.
- Public testimonial submission, upload URL requests, and auth endpoints are rate-limited (`lib/utils/rate-limit.ts`,
  Postgres-backed so limits hold across serverless instances).
- File uploads go through short-lived signed URLs; MIME type and size are validated server-side before a token is
  ever issued (`lib/storage/upload.ts`).
- Stripe webhooks verify the signature against the raw request body before processing any event.
- Plan limits (testimonials, campaigns, video testimonials, AI insights) are enforced server-side at the point of
  creation, not just hidden in the UI.

## Testing checklist

The flows in Section 22/23 of the product spec — signup → campaign → public submission → approval → public wall →
AI insights → widget embed → Stripe checkout → webhook → unlocked limits — require a real Supabase project, Stripe
test-mode account, and Anthropic key to exercise end-to-end; there is no mocked path. With those configured:

1. `npm run dev`, sign up, verify email, create a workspace.
2. Create a campaign through the 4-step wizard and publish it.
3. Open the generated `/c/[slug]` link in a private window and submit a testimonial.
4. Approve it from `/dashboard/testimonials` — confirm it appears on `/w/[workspaceSlug]`.
5. Generate AI insights (after upgrading to Pro/Business, or seed enough approved testimonials).
6. Create a widget, copy the embed snippet, and paste it into a plain `.html` file to confirm it renders.
7. Upgrade via Stripe Checkout (test card `4242 4242 4242 4242`) and confirm the webhook updates
   `/dashboard/billing` and raises plan limits.
8. Create a second account/workspace and confirm it cannot read or mutate the first workspace's data by any route,
   including by guessing IDs.
