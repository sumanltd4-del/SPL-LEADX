-- SPL LEADX core schema
-- Apply with `supabase db push` or through the Supabase SQL editor.

create extension if not exists pgcrypto with schema extensions;

create type public.profile_status as enum ('active', 'restricted', 'closed');
create type public.kyc_status as enum ('not_started', 'pending', 'verified', 'rejected');
create type public.admin_role as enum ('super_admin', 'operations', 'reviewer', 'support');
create type public.campaign_status as enum ('draft', 'active', 'paused', 'archived');
create type public.lead_status as enum ('submitted', 'pending', 'under_review', 'approved', 'rejected', 'completed');
create type public.ledger_status as enum ('posted', 'void');
create type public.wallet_transaction_type as enum ('reward_credit', 'referral_reward', 'withdrawal_reserve', 'withdrawal_reversal', 'adjustment');
create type public.withdrawal_status as enum ('pending', 'approved', 'processing', 'paid', 'rejected');
create type public.payment_account_type as enum ('bank', 'upi');
create type public.referral_status as enum ('registered', 'activity_pending', 'eligible', 'pending_review', 'approved', 'rejected', 'credited');
create type public.notification_type as enum ('lead_submitted', 'lead_approved', 'lead_rejected', 'reward_credit', 'referral_reward', 'withdrawal_update', 'campaign', 'security', 'announcement', 'support');
create type public.support_status as enum ('open', 'pending', 'closed');
create type public.support_sender_type as enum ('user', 'admin');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) between 2 and 100),
  email text not null,
  mobile text not null check (mobile ~ '^\+?[1-9][0-9]{9,14}$'),
  avatar_url text,
  referral_code text not null unique check (referral_code ~ '^[A-Z0-9]{6,20}$'),
  status public.profile_status not null default 'active',
  kyc_status public.kyc_status not null default 'not_started',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index profiles_email_lower_idx on public.profiles (lower(email));
create unique index profiles_mobile_idx on public.profiles (mobile);

create table public.admin_members (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  role public.admin_role not null,
  active boolean not null default true,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  campaign_code text not null unique check (char_length(campaign_code) between 2 and 40),
  title text not null check (char_length(title) between 2 and 160),
  brand text not null check (char_length(brand) between 2 and 120),
  category text not null default 'Other',
  logo_url text,
  banner_url text,
  short_description text not null default '' check (char_length(short_description) <= 240),
  description text not null default '',
  provider_contact text,
  external_url text,
  instructions text not null default '',
  reward_amount numeric(12,2) not null default 0 check (reward_amount >= 0),
  reward_type text not null default 'fixed' check (reward_type in ('fixed', 'up_to')),
  reward_conditions text not null default '',
  reward_limits text not null default '',
  eligibility jsonb not null default '{}'::jsonb check (jsonb_typeof(eligibility) = 'object'),
  terms text not null default '',
  rejection_rules text not null default '',
  privacy_requirements text not null default '',
  action_type text not null default 'none' check (action_type in ('direct_open', 'share_link', 'both', 'none')),
  lead_fields jsonb not null default '{"customer_name":true,"customer_mobile":true,"customer_email":true}'::jsonb check (jsonb_typeof(lead_fields) = 'object'),
  verification_method text not null default 'manual_review' check (verification_method in ('manual_review', 'external_import')),
  duplicate_rule text not null default 'mobile_or_email' check (duplicate_rule in ('mobile_or_email', 'mobile', 'email', 'none')),
  submission_limit_per_user integer not null default 1 check (submission_limit_per_user between 1 and 1000),
  manual_review boolean not null default true,
  status public.campaign_status not null default 'draft',
  is_visible boolean not null default true,
  is_live boolean not null default false,
  is_featured boolean not null default false,
  is_new boolean not null default false,
  priority integer not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  capacity integer check (capacity is null or capacity > 0),
  submission_count integer not null default 0 check (submission_count >= 0),
  created_by uuid references public.profiles(id),
  updated_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint campaign_dates_valid check (ends_at is null or starts_at is null or ends_at > starts_at),
  constraint campaign_external_url_valid check (external_url is null or external_url ~ '^https?://')
);
create index campaigns_marketplace_idx on public.campaigns (status, is_live, is_visible, priority desc);
create index campaigns_category_idx on public.campaigns (category);

create table public.campaign_rules (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null unique references public.campaigns(id) on delete cascade,
  eligibility_text text not null default '',
  submission_limit integer not null default 1 check (submission_limit > 0),
  duplicate_rule text not null default 'mobile_or_email',
  rules jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.campaign_actions (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null unique references public.campaigns(id) on delete cascade,
  action_type text not null default 'none' check (action_type in ('direct_open', 'share_link', 'both', 'none')),
  external_url text,
  share_text text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint action_url_valid check (external_url is null or external_url ~ '^https?://')
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  campaign_id uuid not null references public.campaigns(id),
  customer_name text check (customer_name is null or char_length(trim(customer_name)) between 2 and 120),
  customer_mobile text check (customer_mobile is null or customer_mobile ~ '^\+?[1-9][0-9]{9,14}$'),
  customer_email text check (customer_email is null or customer_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  status public.lead_status not null default 'submitted',
  reward_amount numeric(12,2) not null check (reward_amount >= 0),
  reward_credited_at timestamptz,
  internal_note text,
  user_visible_note text,
  idempotency_key uuid not null,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles(id),
  updated_at timestamptz not null default now(),
  unique(user_id, idempotency_key)
);
create index leads_user_submitted_idx on public.leads (user_id, submitted_at desc);
create index leads_campaign_status_idx on public.leads (campaign_id, status);
create index leads_status_submitted_idx on public.leads (status, submitted_at);
create index leads_customer_mobile_idx on public.leads (campaign_id, customer_mobile);
create index leads_customer_email_lower_idx on public.leads (campaign_id, lower(customer_email));

create table public.lead_status_history (
  id bigint generated always as identity primary key,
  lead_id uuid not null references public.leads(id) on delete cascade,
  status public.lead_status not null,
  actor_id uuid references public.profiles(id),
  internal_note text,
  user_visible_note text,
  created_at timestamptz not null default now()
);
create index lead_history_lead_idx on public.lead_status_history (lead_id, created_at);

create table public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  amount numeric(12,2) not null check (amount <> 0),
  transaction_type public.wallet_transaction_type not null,
  status public.ledger_status not null default 'posted',
  title text not null,
  reason text,
  reference_type text not null,
  reference_id uuid not null,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);
create unique index wallet_transaction_idempotency_idx on public.wallet_transactions (reference_type, reference_id, transaction_type);
create index wallet_transactions_user_idx on public.wallet_transactions (user_id, created_at desc);

create table public.payment_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  account_type public.payment_account_type not null,
  account_holder_name text not null,
  bank_name text,
  encrypted_account_number bytea,
  last4 text,
  ifsc text,
  branch_name text,
  encrypted_upi_id bytea,
  upi_hint text,
  is_verified boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bank_details_valid check (
    (account_type = 'bank' and encrypted_account_number is not null and last4 ~ '^[0-9]{4}$' and ifsc ~ '^[A-Z]{4}0[A-Z0-9]{6}$' and encrypted_upi_id is null)
    or (account_type = 'upi' and encrypted_upi_id is not null and upi_hint is not null and encrypted_account_number is null)
  )
);
create index payment_accounts_user_idx on public.payment_accounts (user_id, is_active);

create table public.bank_change_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  payment_account_id uuid references public.payment_accounts(id),
  requested_changes jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles(id),
  review_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table public.withdrawal_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  amount numeric(12,2) not null check (amount > 0),
  method public.payment_account_type not null,
  payment_account_id uuid not null references public.payment_accounts(id),
  status public.withdrawal_status not null default 'pending',
  idempotency_key uuid not null,
  payment_reference text,
  admin_note text,
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz,
  reviewed_by uuid references public.profiles(id),
  unique(user_id, idempotency_key)
);
create index withdrawals_user_idx on public.withdrawal_requests (user_id, created_at desc);
create index withdrawals_status_idx on public.withdrawal_requests (status, created_at);

create table public.withdrawal_status_history (
  id bigint generated always as identity primary key,
  withdrawal_id uuid not null references public.withdrawal_requests(id) on delete cascade,
  status public.withdrawal_status not null,
  actor_id uuid references public.profiles(id),
  note text,
  created_at timestamptz not null default now()
);
create index withdrawal_history_idx on public.withdrawal_status_history (withdrawal_id, created_at);

create table public.referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references public.profiles(id),
  referred_id uuid not null unique references public.profiles(id),
  referral_code text not null,
  status public.referral_status not null default 'registered',
  qualifying_lead_id uuid references public.leads(id),
  created_at timestamptz not null default now(),
  qualified_at timestamptz,
  updated_at timestamptz not null default now(),
  check (referrer_id <> referred_id)
);
create index referrals_referrer_idx on public.referrals (referrer_id, created_at desc);

create table public.referral_rewards (
  id uuid primary key default gen_random_uuid(),
  referral_id uuid not null unique references public.referrals(id),
  referrer_id uuid not null references public.profiles(id),
  amount numeric(12,2) not null check (amount > 0),
  status public.referral_status not null default 'pending_review',
  review_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  credited_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index referral_rewards_referrer_idx on public.referral_rewards (referrer_id, status);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type public.notification_type not null,
  title text not null check (char_length(title) between 2 and 120),
  body text not null check (char_length(body) between 2 and 1000),
  action_url text,
  read_at timestamptz,
  batch_id uuid,
  created_at timestamptz not null default now(),
  constraint notification_action_internal check (action_url is null or action_url ~ '^/')
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);
create index notifications_unread_idx on public.notifications (user_id, read_at) where read_at is null;

create table public.notification_batches (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  type public.notification_type not null,
  target_scope text not null check (target_scope in ('all', 'selected')),
  recipient_count integer not null default 0,
  idempotency_key uuid not null unique,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);
alter table public.notifications add constraint notifications_batch_fkey foreign key (batch_id) references public.notification_batches(id) on delete set null;

create table public.support_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  subject text not null check (char_length(subject) between 5 and 160),
  status public.support_status not null default 'open',
  last_user_read_at timestamptz,
  last_admin_read_at timestamptz,
  assigned_to uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index support_one_open_per_user_idx on public.support_conversations (user_id) where status <> 'closed';
create index support_status_idx on public.support_conversations (status, updated_at desc);

create table public.support_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.support_conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id),
  sender_type public.support_sender_type not null,
  body text not null check (char_length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index support_messages_conversation_idx on public.support_messages (conversation_id, created_at);

create table public.admin_settings (
  id smallint primary key default 1 check (id = 1),
  platform_name text not null default 'SPL LEADX',
  logo_url text,
  minimum_withdrawal numeric(12,2) not null default 500 check (minimum_withdrawal > 0),
  withdrawal_processing_time text not null default '3–5 business days',
  referral_reward numeric(12,2) not null default 50 check (referral_reward >= 0),
  referral_qualification text not null default 'The referred user must complete at least one approved qualifying campaign.',
  support_email text,
  support_processing_note text,
  platform_status text not null default 'active' check (platform_status in ('active', 'maintenance')),
  allow_registrations boolean not null default true,
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);

create table public.faq_items (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('general', 'withdrawals', 'leads', 'referrals', 'security')),
  question text not null check (char_length(question) between 5 and 240),
  answer text not null check (char_length(answer) between 5 and 4000),
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.legal_documents (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title text not null,
  content text not null,
  version text not null default '1.0',
  effective_at timestamptz not null default now(),
  is_published boolean not null default false,
  updated_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id),
  action text not null,
  entity_type text not null,
  entity_id text not null,
  old_data jsonb,
  new_data jsonb,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_entity_idx on public.audit_logs (entity_type, entity_id, created_at desc);
create index audit_logs_actor_idx on public.audit_logs (actor_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger admin_members_updated_at before update on public.admin_members for each row execute function public.set_updated_at();
create trigger campaigns_updated_at before update on public.campaigns for each row execute function public.set_updated_at();
create trigger campaign_rules_updated_at before update on public.campaign_rules for each row execute function public.set_updated_at();
create trigger campaign_actions_updated_at before update on public.campaign_actions for each row execute function public.set_updated_at();
create trigger leads_updated_at before update on public.leads for each row execute function public.set_updated_at();
create trigger payment_accounts_updated_at before update on public.payment_accounts for each row execute function public.set_updated_at();
create trigger withdrawals_updated_at before update on public.withdrawal_requests for each row execute function public.set_updated_at();
create trigger referrals_updated_at before update on public.referrals for each row execute function public.set_updated_at();
create trigger referral_rewards_updated_at before update on public.referral_rewards for each row execute function public.set_updated_at();
create trigger support_conversations_updated_at before update on public.support_conversations for each row execute function public.set_updated_at();
create trigger admin_settings_updated_at before update on public.admin_settings for each row execute function public.set_updated_at();
create trigger faq_items_updated_at before update on public.faq_items for each row execute function public.set_updated_at();
create trigger legal_documents_updated_at before update on public.legal_documents for each row execute function public.set_updated_at();
