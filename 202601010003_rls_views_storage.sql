-- SPL LEADX row-level security, least-privilege grants, views, and storage policies.

-- Public/read models use security-invoker so underlying RLS remains active.
create view public.public_settings
with (security_invoker = true)
as select platform_name,logo_url,minimum_withdrawal,withdrawal_processing_time,referral_reward,referral_qualification,support_email,support_processing_note,platform_status,allow_registrations
from public.admin_settings where id=1;

create view public.wallet_summaries
with (security_invoker = true)
as
select p.id user_id,
  coalesce((select sum(t.amount) from public.wallet_transactions t where t.user_id=p.id and t.status='posted'),0)::numeric(12,2) available_balance,
  (coalesce((select sum(l.reward_amount) from public.leads l where l.user_id=p.id and l.status in ('submitted','pending','under_review')),0)
   + coalesce((select sum(rr.amount) from public.referral_rewards rr where rr.referrer_id=p.id and rr.status in ('eligible','pending_review','approved')),0))::numeric(12,2) pending_balance,
  coalesce((select sum(t.amount) from public.wallet_transactions t where t.user_id=p.id and t.status='posted' and t.transaction_type in ('reward_credit','referral_reward') and t.amount>0),0)::numeric(12,2) total_earned
from public.profiles p;

create view public.payment_accounts_safe
with (security_invoker = true)
as select id,user_id,account_type,account_holder_name,bank_name,last4,ifsc,branch_name,upi_hint,is_verified,is_active,created_at,updated_at
from public.payment_accounts;

-- This definer view exposes only a referred user's display name and creation time,
-- and hard-filters rows to the caller. It avoids granting referrers access to private profile columns.
create view public.user_referrals_view
with (security_barrier = true)
as select r.id,r.referrer_id,r.referred_id,r.referral_code,r.status,r.qualifying_lead_id,r.created_at,r.qualified_at,r.updated_at,p.full_name referred_name,p.created_at referred_created_at
from public.referrals r join public.profiles p on p.id=r.referred_id
where r.referrer_id=auth.uid() or public.current_is_admin();

create view public.admin_leads_view
with (security_invoker = true)
as select l.*,c.title campaign_title,c.campaign_code,c.brand campaign_brand,p.full_name user_name,p.email user_email,p.mobile user_mobile
from public.leads l join public.campaigns c on c.id=l.campaign_id join public.profiles p on p.id=l.user_id;

create view public.admin_users_view
with (security_invoker = true)
as select p.id,p.full_name,p.email,p.mobile,p.created_at,p.status,p.kyc_status,
  (select count(*) from public.leads l where l.user_id=p.id) total_leads,
  coalesce((select sum(t.amount) from public.wallet_transactions t where t.user_id=p.id and t.status='posted'),0)::numeric(12,2) wallet_balance,
  (select count(*) from public.referrals r where r.referrer_id=p.id) referral_count
from public.profiles p;

create view public.admin_referrals_view
with (security_invoker = true)
as select r.id,r.referrer_id,r.referred_id,r.referral_code,r.status referral_status,r.qualifying_lead_id,r.created_at,r.qualified_at,
  pr.full_name referrer_name,pr.email referrer_email,pd.full_name referred_name,pd.email referred_email,
  rr.id reward_id,rr.amount reward_amount,rr.status reward_status,rr.review_note,rr.credited_at
from public.referrals r join public.profiles pr on pr.id=r.referrer_id join public.profiles pd on pd.id=r.referred_id left join public.referral_rewards rr on rr.referral_id=r.id;

create view public.admin_wallets_view
with (security_invoker = true)
as select p.id user_id,p.full_name,p.email,
  coalesce((select sum(t.amount) from public.wallet_transactions t where t.user_id=p.id and t.status='posted'),0)::numeric(12,2) available_balance,
  (coalesce((select sum(l.reward_amount) from public.leads l where l.user_id=p.id and l.status in ('submitted','pending','under_review')),0)
   +coalesce((select sum(rr.amount) from public.referral_rewards rr where rr.referrer_id=p.id and rr.status in ('eligible','pending_review','approved')),0))::numeric(12,2) pending_balance,
  coalesce((select sum(t.amount) from public.wallet_transactions t where t.user_id=p.id and t.status='posted' and t.transaction_type in ('reward_credit','referral_reward') and t.amount>0),0)::numeric(12,2) total_earned,
  (select count(*) from public.wallet_transactions t where t.user_id=p.id) transaction_count
from public.profiles p;

create view public.admin_withdrawals_view
with (security_invoker = true)
as select w.*,p.full_name user_name,p.email user_email,p.mobile user_mobile,a.account_holder_name,a.bank_name,a.last4 account_last4,a.ifsc,a.upi_hint,a.is_verified account_verified
from public.withdrawal_requests w join public.profiles p on p.id=w.user_id join public.payment_accounts a on a.id=w.payment_account_id;

create view public.admin_support_view
with (security_invoker = true)
as select c.*,p.full_name user_name,p.email user_email,
  (select count(*) from public.support_messages m where m.conversation_id=c.id and m.sender_type='user' and m.created_at>coalesce(c.last_admin_read_at,'epoch'::timestamptz)) unread_admin_count,
  (select m.body from public.support_messages m where m.conversation_id=c.id order by m.created_at desc limit 1) last_message
from public.support_conversations c join public.profiles p on p.id=c.user_id;

-- RLS is enabled on every data table. No financial table allows direct writes.
alter table public.profiles enable row level security;
alter table public.admin_members enable row level security;
alter table public.campaigns enable row level security;
alter table public.campaign_rules enable row level security;
alter table public.campaign_actions enable row level security;
alter table public.leads enable row level security;
alter table public.lead_status_history enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.payment_accounts enable row level security;
alter table public.bank_change_requests enable row level security;
alter table public.withdrawal_requests enable row level security;
alter table public.withdrawal_status_history enable row level security;
alter table public.referrals enable row level security;
alter table public.referral_rewards enable row level security;
alter table public.notifications enable row level security;
alter table public.notification_batches enable row level security;
alter table public.support_conversations enable row level security;
alter table public.support_messages enable row level security;
alter table public.admin_settings enable row level security;
alter table public.faq_items enable row level security;
alter table public.legal_documents enable row level security;
alter table public.audit_logs enable row level security;

create policy profiles_select_self_admin on public.profiles for select to authenticated
using (id=auth.uid() or public.current_is_admin());
create policy admin_members_select_self_admin on public.admin_members for select to authenticated
using (user_id=auth.uid() or public.current_is_admin());

create policy campaigns_select_live_or_admin on public.campaigns for select to authenticated
using ((status='active' and is_live and is_visible and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now())) or public.current_is_admin());
create policy campaign_rules_select_live_or_admin on public.campaign_rules for select to authenticated
using (public.current_is_admin() or exists(select 1 from public.campaigns c where c.id=campaign_id and c.status='active' and c.is_live and c.is_visible));
create policy campaign_actions_select_live_or_admin on public.campaign_actions for select to authenticated
using (public.current_is_admin() or exists(select 1 from public.campaigns c where c.id=campaign_id and c.status='active' and c.is_live and c.is_visible));

create policy leads_select_owner_admin on public.leads for select to authenticated
using (user_id=auth.uid() or public.current_is_admin());
create policy lead_history_select_owner_admin on public.lead_status_history for select to authenticated
using (public.current_is_admin() or exists(select 1 from public.leads l where l.id=lead_id and l.user_id=auth.uid()));
create policy wallet_transactions_select_owner_admin on public.wallet_transactions for select to authenticated
using (user_id=auth.uid() or public.current_is_admin());

create policy payment_accounts_select_owner_admin on public.payment_accounts for select to authenticated
using (user_id=auth.uid() or public.current_is_admin(array['super_admin','operations']::public.admin_role[]));
create policy bank_changes_select_owner_admin on public.bank_change_requests for select to authenticated
using (user_id=auth.uid() or public.current_is_admin(array['super_admin','operations']::public.admin_role[]));
create policy withdrawals_select_owner_admin on public.withdrawal_requests for select to authenticated
using (user_id=auth.uid() or public.current_is_admin(array['super_admin','operations']::public.admin_role[]));
create policy withdrawal_history_select_owner_admin on public.withdrawal_status_history for select to authenticated
using (public.current_is_admin(array['super_admin','operations']::public.admin_role[]) or exists(select 1 from public.withdrawal_requests w where w.id=withdrawal_id and w.user_id=auth.uid()));

create policy referrals_select_participant_admin on public.referrals for select to authenticated
using (referrer_id=auth.uid() or referred_id=auth.uid() or public.current_is_admin());
create policy referral_rewards_select_owner_admin on public.referral_rewards for select to authenticated
using (referrer_id=auth.uid() or public.current_is_admin());

create policy notifications_select_owner on public.notifications for select to authenticated using (user_id=auth.uid());
create policy notifications_update_read_owner on public.notifications for update to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy notification_batches_select_admin on public.notification_batches for select to authenticated using (public.current_is_admin(array['super_admin','operations']::public.admin_role[]));

create policy support_conversations_select_owner_admin on public.support_conversations for select to authenticated
using (user_id=auth.uid() or public.current_is_admin(array['super_admin','operations','support']::public.admin_role[]));
create policy support_messages_select_owner_admin on public.support_messages for select to authenticated
using (public.current_is_admin(array['super_admin','operations','support']::public.admin_role[]) or exists(select 1 from public.support_conversations c where c.id=conversation_id and c.user_id=auth.uid()));

create policy settings_select_public on public.admin_settings for select to anon,authenticated using (true);
create policy faqs_select_published on public.faq_items for select to anon,authenticated using (is_published);
create policy faqs_select_admin on public.faq_items for select to authenticated using (public.current_is_admin(array['super_admin','operations','support']::public.admin_role[]));
create policy legal_select_published on public.legal_documents for select to anon,authenticated using (is_published);
create policy legal_select_admin on public.legal_documents for select to authenticated using (public.current_is_admin(array['super_admin']::public.admin_role[]));
create policy audit_select_admin on public.audit_logs for select to authenticated using (public.current_is_admin(array['super_admin']::public.admin_role[]));

-- Remove broad default grants. Grant only columns and operations used by the app.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

grant select(platform_name,logo_url,minimum_withdrawal,withdrawal_processing_time,referral_reward,referral_qualification,support_email,support_processing_note,platform_status,allow_registrations) on public.admin_settings to anon;
grant select on public.public_settings,public.faq_items,public.legal_documents to anon;
grant select on public.profiles,public.admin_members,public.campaigns,public.campaign_rules,public.campaign_actions,public.leads,public.lead_status_history,public.wallet_transactions,public.withdrawal_requests,public.withdrawal_status_history,public.referrals,public.referral_rewards,public.notifications,public.notification_batches,public.support_conversations,public.support_messages,public.admin_settings,public.faq_items,public.legal_documents,public.audit_logs to authenticated;
grant update(read_at) on public.notifications to authenticated;
grant select(id,user_id,account_type,account_holder_name,bank_name,last4,ifsc,branch_name,upi_hint,is_verified,is_active,created_at,updated_at) on public.payment_accounts to authenticated;
grant select on public.public_settings,public.wallet_summaries,public.payment_accounts_safe,public.user_referrals_view,public.admin_leads_view,public.admin_users_view,public.admin_referrals_view,public.admin_wallets_view,public.admin_withdrawals_view,public.admin_support_view to authenticated;
grant usage,select on all sequences in schema public to authenticated;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.current_is_admin(public.admin_role[]) to authenticated;
grant execute on function public.update_own_profile(text,text) to authenticated;
grant execute on function public.submit_lead(uuid,text,text,text,uuid) to authenticated;
grant execute on function public.save_payment_account(public.payment_account_type,text,text,text,text,text,text) to authenticated;
grant execute on function public.deactivate_payment_account(uuid) to authenticated;
grant execute on function public.request_withdrawal(numeric,public.payment_account_type,uuid,uuid) to authenticated;
grant execute on function public.mark_all_notifications_read() to authenticated;
grant execute on function public.open_support_conversation(text) to authenticated;
grant execute on function public.send_support_message(uuid,text) to authenticated;
grant execute on function public.mark_support_messages_read(uuid) to authenticated;

grant execute on function public.admin_set_lead_status(uuid,public.lead_status,text) to authenticated;
grant execute on function public.admin_approve_lead(uuid,text) to authenticated;
grant execute on function public.admin_reject_lead(uuid,text) to authenticated;
grant execute on function public.admin_update_withdrawal(uuid,public.withdrawal_status,text,text) to authenticated;
grant execute on function public.admin_adjust_wallet(uuid,numeric,text) to authenticated;
grant execute on function public.admin_approve_referral_reward(uuid) to authenticated;
grant execute on function public.admin_reject_referral_reward(uuid,text) to authenticated;
grant execute on function public.admin_send_support_message(uuid,text) to authenticated;
grant execute on function public.admin_mark_support_read(uuid) to authenticated;
grant execute on function public.admin_update_support_status(uuid,public.support_status) to authenticated;
grant execute on function public.admin_set_user_status(uuid,public.profile_status,text) to authenticated;
grant execute on function public.admin_save_campaign(jsonb) to authenticated;
grant execute on function public.admin_set_campaign_state(uuid,text) to authenticated;
grant execute on function public.admin_send_notification(text,text,public.notification_type,uuid[],text,uuid) to authenticated;
grant execute on function public.admin_update_settings(jsonb) to authenticated;
grant execute on function public.admin_save_faq(jsonb) to authenticated;
grant execute on function public.admin_save_legal_document(jsonb) to authenticated;
grant execute on function public.admin_dashboard_metrics() to authenticated;

-- Campaign media is public, but only campaign admins can upload or alter it.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('campaign-assets','campaign-assets',true,5242880,array['image/png','image/jpeg','image/webp'])
on conflict(id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/png','image/jpeg','image/webp'];

create policy campaign_assets_public_read on storage.objects for select to public using (bucket_id='campaign-assets');
create policy campaign_assets_admin_insert on storage.objects for insert to authenticated with check (bucket_id='campaign-assets' and public.current_is_admin(array['super_admin','operations']::public.admin_role[]));
create policy campaign_assets_admin_update on storage.objects for update to authenticated using (bucket_id='campaign-assets' and public.current_is_admin(array['super_admin','operations']::public.admin_role[])) with check (bucket_id='campaign-assets');
create policy campaign_assets_admin_delete on storage.objects for delete to authenticated using (bucket_id='campaign-assets' and public.current_is_admin(array['super_admin','operations']::public.admin_role[]));
