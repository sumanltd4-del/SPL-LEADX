# SPL LEADX

A production-oriented, mobile-first partner earning, campaign marketplace, lead management, referral, wallet-ledger, withdrawal, notification, and support platform built with React, Vite, Tailwind CSS, and Supabase.

> **Important:** This repository creates no fake users, balances, transactions, campaigns, or payment confirmations. Rewards are posted only by authorized database functions. Bank transfer/UPI fulfillment and external campaign verification are not automated unless you add and validate real provider integrations.

## What is included

### Partner application

- Premium dark fintech UI, splash animation, reduced-motion support, responsive desktop/tablet layouts, Android safe areas, and bottom navigation.
- Supabase registration, email verification, login, recovery, password update, secure session restore, generic auth errors, and restricted-account handling.
- Live dashboard metrics with wallet summary, lead status counts, featured offer, campaign marketplace, search, categories, and filters.
- Campaign detail, configurable actions, eligibility/terms confirmation, configurable lead fields, multi-step lead submission, duplicate rules, capacity, deadlines, and idempotency.
- Lead list, filters, masked customer details, status timeline, user-visible review reason, and reward state.
- Ledger-backed available/pending/earned wallet totals and transaction history.
- Atomic withdrawal reservation, bank/UPI selection, minimum/balance checks, status timeline, rejection reversal, and payment-reference display.
- Up to two encrypted payment accounts with masked normal display.
- Referral link/code sharing, qualifying-activity rules, admin review, and idempotent credit.
- RLS-filtered notifications with realtime inserts, read/unread state, and internal deep links.
- Profile editing, secure email/password flows, dynamic FAQ, legal documents, and realtime private support chat.

### Admin console

- Backend-authorized admin roles: `super_admin`, `operations`, `reviewer`, and `support`.
- Real aggregate dashboard metrics and charts for registrations, leads, rewards, and withdrawals.
- Nine-step campaign builder with image upload, preview, draft/publish/pause/archive, visibility, featured/new/live controls, reward, eligibility, terms, actions, lead fields, and verification rules.
- Lead search/review with controlled state changes, required rejection reasons, atomic reward credits, notifications, and audit logs.
- User activity overview and auditable account restriction/restoration.
- Referral qualification review with exactly-once ledger credit.
- Calculated wallet inspection and reason-required signed adjustment entries.
- Withdrawal review, approval, processing, paid/rejected transitions, required payment reference, and reversal protection.
- Confirmed notification batches with recipient counts and batch idempotency.
- Private support inbox and administrator-managed platform settings, FAQs, and legal policies.

### Backend and security

- Organized PostgreSQL migrations with enums, constraints, foreign keys, indexes, timestamps, storage, and Realtime publication.
- RLS on every application table and least-privilege table/column/function grants.
- Server-side authorization in `security definer` database functions; the UI is never the security boundary.
- Append-only wallet ledger, calculated balances, unique reward references, withdrawal reservations, reversals, transaction locks, and audit records.
- Browser roles cannot approve leads, credit wallets, change withdrawal status, assign admin roles, or select encrypted payment columns.
- Campaign media bucket with public reads and admin-only writes.
- No service-role key in the frontend.

## Technology

- React 18, React Router 7, Vite 7
- Tailwind CSS 3
- Supabase Auth, PostgreSQL, Storage, and Realtime
- Framer Motion, Lucide, Recharts, Zod
- `vite-plugin-pwa` / Workbox (static assets only)
- Vitest and ESLint

Node.js **20.19+** is required. GitHub Codespaces' current Node image works.

## Project layout

```text
spl-leadx/
├── public/                       # PWA icons, favicon, offline page
├── src/
│   ├── components/               # UI, layout, auth guard, campaign components
│   ├── contexts/                 # Auth and toast state
│   ├── data/                     # Status/category constants
│   ├── hooks/                    # Async, connectivity, notification/realtime hooks
│   ├── layouts/                  # Auth, partner, and admin shells
│   ├── lib/                      # Supabase browser client
│   ├── pages/
│   │   ├── auth/                 # Sign in, registration, recovery, verification
│   │   ├── user/                 # Partner application pages
│   │   └── admin/                # Admin console pages
│   ├── services/                 # Typed-by-convention Supabase query/RPC layer
│   └── utils/                    # Formatting and validation
├── supabase/
│   ├── migrations/               # Schema, secure functions, RLS/views, content, realtime
│   ├── bootstrap-admin.sql.example
│   └── config.toml
├── tests/                         # Unit tests and database security test plan
├── .env.example
├── SECURITY.md
└── package.json
```

## Quick start in GitHub Codespaces

```bash
npm install
cp .env.example .env.local
npm run dev
```

Vite listens on `0.0.0.0`. Set the forwarded port visibility as needed. Without Supabase variables, the app displays an honest **Backend setup required** state instead of simulated financial data.

## Supabase setup

### 1. Create a project

Create a Supabase project and copy the project URL and public anonymous key from **Project Settings → API**.

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
VITE_APP_URL=https://your-production-domain.example
VITE_SUPPORT_EMAIL=support@your-domain.example
```

The anonymous key is intended for browser use and is constrained by RLS. **Never** put the service-role key or the payment encryption key in a `VITE_*` variable.

### 2. Apply migrations

With the Supabase CLI linked to your project:

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```

For local Supabase (Docker required):

```bash
npx supabase start
npx supabase db reset
```

Migrations run in this order:

1. Core schema, constraints, indexes, and update triggers.
2. Secure user/admin/money/workflow functions.
3. RLS, grants, safe views, and Storage policies.
4. Non-financial FAQ/legal/settings content.
5. RLS-filtered Realtime tables.

### 3. Configure payment-account encryption

Generate a strong random value and set it as a **database-level server secret**, not a browser variable. One practical Supabase SQL-editor approach is:

```sql
alter database postgres
set "app.settings.bank_encryption_key" = 'REPLACE_WITH_AT_LEAST_32_RANDOM_BYTES';
```

Reconnect database sessions after changing it. For a larger production system, replace this setting with a reviewed KMS/Vault envelope-encryption integration and key-rotation process. Until the key exists, payment-account save attempts fail honestly.

### 4. Bootstrap the first administrator

1. Register the person normally so Auth and `profiles` contain the same UUID.
2. Copy `supabase/bootstrap-admin.sql.example` into the SQL editor.
3. Replace its placeholder UUID with that exact user ID.
4. Run it under controlled access and verify the audit row.

There is intentionally no hidden button, email-domain shortcut, or client-side admin promotion.

### 5. Configure Auth

In **Authentication → URL Configuration**, set your production Site URL and allow these redirects:

```text
https://your-domain.example/auth/verified
https://your-domain.example/auth/update-password
```

Enable email confirmation, an approved SMTP provider, CAPTCHA/rate limits, leaked-password protection, and MFA for administrators. The local values are already represented in `supabase/config.toml`.

### 6. Verify Storage and Realtime

The migration creates the public `campaign-assets` bucket with a 5 MB image limit and PNG/JPEG/WebP allowlist. Only campaign administrators may write. Notifications and support messages are added to the Supabase Realtime publication; RLS still limits delivered rows.

## Development commands

```bash
npm run dev       # Local development server
npm run lint      # ESLint, zero warnings
npm run test:run  # Unit tests once
npm test          # Unit tests in watch mode
npm run build     # Production build + generated service worker
npm run preview   # Preview production build
npm run check     # Lint, tests, and production build
npm audit         # Dependency vulnerability check
```

## Operational workflows

### Lead approval

`admin_approve_lead` locks the lead, validates the admin role and state, inserts one reward transaction under a unique reference, updates status/history, sends real notifications, checks referral qualification, and writes an audit record in one transaction. A repeat cannot credit the reward twice.

### Withdrawal

`request_withdrawal` serializes spending per user, recalculates the posted ledger balance, validates the saved account and minimum, creates the request, and posts a negative reservation. A rejection posts exactly one positive reversal. `paid` requires a real payment reference and is not an automated transfer claim.

### Referral

Registration stores a relationship but no reward. An approved qualifying lead creates a pending review reward. An authorized referral decision posts one ledger credit and then marks it credited. Self-referrals and duplicate referred-user relationships are constrained.

### Balance model

There is no mutable client-facing balance column. Available balance is the sum of posted ledger entries. Pending balance is derived from review-state leads and referral rewards. This makes every change inspectable and reconciliable.

## PWA and Android installation

The production build emits a web manifest, service worker, and maskable icons. In a supported Android browser:

1. Serve the app over HTTPS.
2. Open it in Chrome/Edge.
3. Use the in-app install prompt or **Add to Home screen**.

Only versioned static build assets are precached. Supabase API responses are not runtime-cached, so wallet, banking, authentication, notifications, and chat data are not made available from an insecure offline cache. Offline users see a connectivity state and sensitive actions remain paused.

## Deployment

### Vercel

Import the repository, select Vite, add the environment variables, and deploy. `vercel.json` provides SPA rewrites and security headers.

### Netlify

Use build command `npm run build` and publish directory `dist`. `netlify.toml` and `public/_redirects` provide SPA fallback and headers.

### Other static hosts

Build with `npm run build`, publish `dist/`, rewrite unknown non-asset routes to `/index.html`, use HTTPS, and configure the exact production Auth redirects in Supabase.

Database migrations must be deployed separately. Frontend deployment never needs the service-role key.

## Testing status and production readiness

The repository includes unit tests for registration, lead, bank, and withdrawal validation plus a manual two-user database security plan in `tests/database_security.sql`. Before handling real value, run the full local Supabase policy tests with at least two user JWTs and every admin role, verify concurrency behavior, test SMTP and redirects, test mobile devices, and obtain an independent security and legal review.

External provider completion, KYC verification, real bank/UPI payment execution, tax handling, and push notification delivery are **setup-required integrations**, not simulated features. The included platform uses honest manual-review states until those integrations are implemented.

See [SECURITY.md](SECURITY.md) for the security checklist.
