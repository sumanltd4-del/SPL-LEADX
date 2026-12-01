# Build verification

Verification date: 2026-12-01

## Completed in the delivery environment

- `npm run lint` — passed with zero warnings.
- `npm run test:run` — 1 test file and 5 validation tests passed.
- `npm run build` — passed; Vite emitted production chunks, manifest, service worker, and Workbox bundle.
- `npm audit` — 0 known vulnerabilities at the time of verification.
- Development server — started successfully on `0.0.0.0:5173`.
- HTTP smoke check — root document and source entry returned successfully.
- PWA icons — verified at 192×192, 512×512, and 512×512 maskable.

## Not executed in this environment

No Supabase credentials, local PostgreSQL binaries, or Docker runtime were available. Therefore the migrations, Auth email delivery, live RLS behavior, Storage uploads, Realtime delivery, concurrent wallet operations, and external deployment were not executed against a real Supabase project here.

The SQL is organized for Supabase CLI deployment, includes a two-user security test plan in `tests/database_security.sql`, and was reviewed for authorization, idempotency, constraints, grants, and transaction behavior. Run that plan against a disposable local project before production.

## Configuration-dependent features

- Email verification and recovery require Supabase Auth URL/SMTP configuration.
- Payment-account saves require the database encryption setting described in `README.md`.
- The first administrator requires controlled manual bootstrap.
- Actual bank/UPI payout execution is intentionally not connected.
- External campaign completion and KYC verification are intentionally not simulated.
- In-app notifications and support chat use Supabase Realtime; push delivery is not configured.
