-- Manual post-deployment security smoke tests.
-- Run against a disposable local Supabase database, never production.
-- These statements document expected denials; use separate test users and JWTs.

-- 1. As authenticated user A, selecting profiles must return only A.
select id, full_name from public.profiles;

-- 2. The following direct writes must be denied by RLS/grants:
-- update public.wallet_transactions set amount=999999 where true;
-- update public.leads set status='approved' where true;
-- update public.withdrawal_requests set status='paid' where true;
-- insert into public.admin_members(user_id,role) values(auth.uid(),'super_admin');

-- 3. `payment_accounts` must reject selection of encrypted columns through PostgREST.
-- select encrypted_account_number from public.payment_accounts;

-- 4. User A must not see user B's leads, notifications, withdrawals, or support messages.
select * from public.leads;
select * from public.notifications;
select * from public.withdrawal_requests;
select * from public.support_messages;

-- 5. Repeat submit_lead/request_withdrawal with the same idempotency UUID.
-- Each operation must return the existing entity and create exactly one ledger-affecting row.

-- 6. Concurrent withdrawals for the same available balance must serialize;
-- only requests whose total is within available balance may succeed.
