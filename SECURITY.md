# SPL LEADX security model

## Trust boundaries

The browser is untrusted. It receives only the Supabase anonymous key. Every reward credit, referral decision, withdrawal reservation or state change, wallet adjustment, campaign publication, restriction, and announcement runs in a PostgreSQL `security definer` function that repeats role and state checks.

## Core controls

- Supabase Auth with PKCE and persisted, automatically refreshed sessions.
- Row Level Security on every application table.
- Least-privilege table/column grants; encrypted payment columns are not granted to browser roles.
- Server-generated profile/referral initialization.
- Append-only ledger entries; no stored editable balance column.
- Unique reference indexes and idempotency keys for reward, referral, withdrawal, and announcement operations.
- Advisory transaction locks for concurrent wallet spending and payment-account limits.
- Explicit workflow transitions for leads and withdrawals.
- Permanent audit entries for sensitive admin actions.
- Realtime subscriptions remain RLS-filtered.
- The service worker caches only build assets, not Supabase API responses.

## Production checklist

1. Enable email confirmation, leaked-password protection, CAPTCHA, and MFA for administrators in Supabase.
2. Configure a long random `app.settings.bank_encryption_key` at the database level. Never prefix it with `VITE_` or expose it to browser code.
3. Keep the service-role key only in server/CI secret stores. This application does not need it in the frontend.
4. Bootstrap the first administrator manually, then use controlled operational procedures for future roles.
5. Review every RLS policy with two non-admin test users and each admin role.
6. Set an approved SMTP provider and verify redirect allowlists.
7. Configure backups, point-in-time recovery, log retention, dependency alerts, and incident response.
8. Add jurisdiction-specific KYC, tax, privacy, and payment controls before handling real rewards.
9. Perform an independent application and database security review before production launch.

## Reporting

Configure a monitored security contact in platform settings. Do not include vulnerabilities or credentials in ordinary support chat.
