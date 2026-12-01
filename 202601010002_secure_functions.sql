-- SPL LEADX security-definer operations.
-- Every money, review, admin, and sensitive-account mutation is authorized and atomic here.

create or replace function public.current_is_admin(allowed_roles public.admin_role[] default null)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_members a
    where a.user_id = auth.uid()
      and a.active
      and (allowed_roles is null or a.role = any(allowed_roles))
  );
$$;

create or replace function public.require_admin(allowed_roles public.admin_role[] default null)
returns public.admin_role
language plpgsql stable security definer
set search_path = ''
as $$
declare v_role public.admin_role;
begin
  select role into v_role from public.admin_members
  where user_id = auth.uid() and active and (allowed_roles is null or role = any(allowed_roles));
  if v_role is null then raise exception 'Administrator permission required' using errcode = '42501'; end if;
  return v_role;
end;
$$;

create or replace function public.write_audit(
  p_action text, p_entity_type text, p_entity_id text,
  p_old_data jsonb default null, p_new_data jsonb default null, p_metadata jsonb default '{}'::jsonb
) returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  insert into public.audit_logs(actor_id, action, entity_type, entity_id, old_data, new_data, metadata)
  values (auth.uid(), p_action, p_entity_type, p_entity_id, p_old_data, p_new_data, coalesce(p_metadata, '{}'::jsonb));
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  v_name text := trim(coalesce(new.raw_user_meta_data->>'full_name', ''));
  v_mobile text := regexp_replace(coalesce(new.raw_user_meta_data->>'mobile', ''), '[\s()-]', '', 'g');
  v_requested_code text := upper(trim(coalesce(new.raw_user_meta_data->>'referral_code', '')));
  v_referrer uuid;
  v_code text;
  v_allow boolean;
begin
  select allow_registrations into v_allow from public.admin_settings where id = 1;
  if coalesce(v_allow, true) is false then raise exception 'New registrations are temporarily unavailable'; end if;
  if char_length(v_name) < 2 then raise exception 'A valid full name is required'; end if;
  if v_mobile !~ '^\+?[1-9][0-9]{9,14}$' then raise exception 'A valid mobile number is required'; end if;

  loop
    v_code := 'SPL' || upper(substr(encode(extensions.gen_random_bytes(8), 'hex'), 1, 8));
    exit when not exists (select 1 from public.profiles where referral_code = v_code);
  end loop;

  insert into public.profiles(id, full_name, email, mobile, referral_code)
  values (new.id, v_name, lower(new.email), v_mobile, v_code);

  if v_requested_code <> '' then
    select id into v_referrer from public.profiles where referral_code = v_requested_code and status = 'active';
    if v_referrer is null then raise exception 'Referral code is invalid'; end if;
    if v_referrer = new.id then raise exception 'Self-referral is not allowed'; end if;
    insert into public.referrals(referrer_id, referred_id, referral_code, status)
    values (v_referrer, new.id, v_requested_code, 'registered');
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.sync_auth_user_email()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  if new.email is distinct from old.email and new.email is not null then
    update public.profiles set email=lower(new.email) where id=new.id;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_email_updated
after update of email on auth.users
for each row execute function public.sync_auth_user_email();

create or replace function public.update_own_profile(p_full_name text, p_mobile text)
returns public.profiles
language plpgsql security definer
set search_path = ''
as $$
declare v_profile public.profiles;
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  p_full_name := trim(p_full_name);
  p_mobile := regexp_replace(p_mobile, '[\s()-]', '', 'g');
  if char_length(p_full_name) not between 2 and 100 then raise exception 'Invalid full name'; end if;
  if p_mobile !~ '^\+?[1-9][0-9]{9,14}$' then raise exception 'Invalid mobile number'; end if;
  update public.profiles set full_name = p_full_name, mobile = p_mobile where id = auth.uid() returning * into v_profile;
  perform public.write_audit('profile.updated', 'profile', auth.uid()::text, null, jsonb_build_object('full_name', p_full_name, 'mobile_changed', true));
  return v_profile;
end;
$$;

create or replace function public.submit_lead(
  p_campaign_id uuid, p_customer_name text, p_customer_mobile text,
  p_customer_email text, p_idempotency_key uuid
) returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_campaign public.campaigns;
  v_lead public.leads;
  v_profile public.profiles;
  v_count integer;
  v_duplicate boolean := false;
begin
  if v_user is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  select * into v_lead from public.leads where user_id = v_user and idempotency_key = p_idempotency_key;
  if found then return jsonb_build_object('lead_id', v_lead.id, 'status', v_lead.status, 'idempotent', true); end if;

  select * into v_profile from public.profiles where id = v_user for update;
  if v_profile.status <> 'active' then raise exception 'Account is not eligible to submit leads'; end if;
  select * into v_campaign from public.campaigns where id = p_campaign_id for update;
  if not found or v_campaign.status <> 'active' or not v_campaign.is_live or not v_campaign.is_visible then raise exception 'Campaign is not accepting submissions'; end if;
  if v_campaign.starts_at is not null and v_campaign.starts_at > now() then raise exception 'Campaign has not started'; end if;
  if v_campaign.ends_at is not null and v_campaign.ends_at <= now() then raise exception 'Campaign deadline has passed'; end if;
  if v_campaign.capacity is not null and v_campaign.submission_count >= v_campaign.capacity then raise exception 'Campaign capacity has been reached'; end if;
  if coalesce((v_campaign.eligibility->>'required_verification')::boolean, false) and v_profile.kyc_status <> 'verified' then raise exception 'Verified account required'; end if;

  p_customer_name := nullif(trim(coalesce(p_customer_name,'')), '');
  p_customer_mobile := nullif(regexp_replace(coalesce(p_customer_mobile,''), '[\s()-]', '', 'g'), '');
  p_customer_email := nullif(lower(trim(coalesce(p_customer_email,''))), '');
  if coalesce((v_campaign.lead_fields->>'customer_name')::boolean,true) and p_customer_name is null then raise exception 'Customer name is required'; end if;
  if coalesce((v_campaign.lead_fields->>'customer_mobile')::boolean,true) and p_customer_mobile is null then raise exception 'Customer mobile is required'; end if;
  if coalesce((v_campaign.lead_fields->>'customer_email')::boolean,true) and p_customer_email is null then raise exception 'Customer email is required'; end if;
  if p_customer_name is not null and char_length(p_customer_name) not between 2 and 120 then raise exception 'Invalid customer name'; end if;
  if p_customer_mobile is not null and p_customer_mobile !~ '^\+?[1-9][0-9]{9,14}$' then raise exception 'Invalid customer mobile'; end if;
  if p_customer_email is not null and p_customer_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Invalid customer email'; end if;

  select count(*) into v_count from public.leads where user_id = v_user and campaign_id = p_campaign_id;
  if v_count >= v_campaign.submission_limit_per_user then raise exception 'Campaign submission limit reached'; end if;
  if v_campaign.duplicate_rule = 'mobile_or_email' then
    select exists(select 1 from public.leads where campaign_id=p_campaign_id and (customer_mobile=p_customer_mobile or lower(customer_email)=p_customer_email)) into v_duplicate;
  elsif v_campaign.duplicate_rule = 'mobile' then
    select exists(select 1 from public.leads where campaign_id=p_campaign_id and customer_mobile=p_customer_mobile) into v_duplicate;
  elsif v_campaign.duplicate_rule = 'email' then
    select exists(select 1 from public.leads where campaign_id=p_campaign_id and lower(customer_email)=p_customer_email) into v_duplicate;
  end if;
  if v_duplicate then raise exception 'A matching lead already exists for this campaign'; end if;

  insert into public.leads(user_id, campaign_id, customer_name, customer_mobile, customer_email, reward_amount, idempotency_key)
  values (v_user, p_campaign_id, p_customer_name, p_customer_mobile, p_customer_email, v_campaign.reward_amount, p_idempotency_key)
  returning * into v_lead;
  insert into public.lead_status_history(lead_id, status, actor_id, user_visible_note)
  values (v_lead.id, 'submitted', v_user, 'Lead submitted for review.');
  update public.campaigns set submission_count = submission_count + 1 where id = p_campaign_id;
  insert into public.notifications(user_id, type, title, body, action_url)
  values (v_user, 'lead_submitted', 'Lead submitted', 'Your lead for ' || v_campaign.title || ' was submitted for review.', '/app/leads/' || v_lead.id);
  perform public.write_audit('lead.submitted', 'lead', v_lead.id::text, null, jsonb_build_object('campaign_id', p_campaign_id));
  return jsonb_build_object('lead_id', v_lead.id, 'status', v_lead.status, 'idempotent', false);
end;
$$;

create or replace function public.admin_set_lead_status(p_lead_id uuid, p_status public.lead_status, p_note text default null)
returns public.leads
language plpgsql security definer
set search_path = ''
as $$
declare v_lead public.leads; v_old public.leads;
begin
  perform public.require_admin(array['super_admin','operations','reviewer']::public.admin_role[]);
  select * into v_lead from public.leads where id=p_lead_id for update;
  if not found then raise exception 'Lead not found'; end if;
  v_old := v_lead;
  if p_status in ('approved','rejected') then raise exception 'Use the dedicated review operation'; end if;
  if p_status = 'under_review' and v_lead.status not in ('submitted','pending') then raise exception 'Invalid status transition'; end if;
  if p_status = 'completed' and v_lead.status <> 'approved' then raise exception 'Only approved leads can be completed'; end if;
  update public.leads set status=p_status, internal_note=coalesce(p_note,internal_note), reviewed_by=auth.uid() where id=p_lead_id returning * into v_lead;
  insert into public.lead_status_history(lead_id,status,actor_id,internal_note) values(p_lead_id,p_status,auth.uid(),p_note);
  perform public.write_audit('lead.status_changed','lead',p_lead_id::text,to_jsonb(v_old),to_jsonb(v_lead));
  return v_lead;
end;
$$;

create or replace function public.admin_approve_lead(p_lead_id uuid, p_note text default null)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  v_lead public.leads; v_campaign public.campaigns; v_referral public.referrals; v_reward numeric(12,2); v_tx uuid;
begin
  perform public.require_admin(array['super_admin','operations','reviewer']::public.admin_role[]);
  select * into v_lead from public.leads where id=p_lead_id for update;
  if not found then raise exception 'Lead not found'; end if;
  if v_lead.status in ('approved','completed') and v_lead.reward_credited_at is not null then
    return jsonb_build_object('lead_id',v_lead.id,'status',v_lead.status,'idempotent',true);
  end if;
  if v_lead.status not in ('submitted','pending','under_review') then raise exception 'Lead cannot be approved from its current status'; end if;
  select * into v_campaign from public.campaigns where id=v_lead.campaign_id;
  insert into public.wallet_transactions(user_id,amount,transaction_type,title,reason,reference_type,reference_id,created_by)
  values(v_lead.user_id,v_lead.reward_amount,'reward_credit','Campaign reward: '||v_campaign.title,p_note,'lead',v_lead.id,auth.uid())
  on conflict (reference_type,reference_id,transaction_type) do nothing returning id into v_tx;
  if v_tx is null then raise exception 'Reward was already credited'; end if;
  update public.leads set status='approved',reward_credited_at=now(),reviewed_at=now(),reviewed_by=auth.uid(),internal_note=p_note,user_visible_note='Lead approved and reward credited.' where id=p_lead_id returning * into v_lead;
  insert into public.lead_status_history(lead_id,status,actor_id,internal_note,user_visible_note) values(p_lead_id,'approved',auth.uid(),p_note,'Lead approved and reward credited.');
  insert into public.notifications(user_id,type,title,body,action_url) values(v_lead.user_id,'lead_approved','Lead approved','Your lead for '||v_campaign.title||' was approved. The reward was credited to your wallet.','/app/leads/'||v_lead.id);
  insert into public.notifications(user_id,type,title,body,action_url) values(v_lead.user_id,'reward_credit','Reward credited','A reward of ₹'||trim(to_char(v_lead.reward_amount,'FM999999990.00'))||' was posted to your wallet.','/app/wallet');

  select * into v_referral from public.referrals where referred_id=v_lead.user_id for update;
  if found and v_referral.status in ('registered','activity_pending') then
    select referral_reward into v_reward from public.admin_settings where id=1;
    update public.referrals set status='eligible',qualifying_lead_id=v_lead.id,qualified_at=now() where id=v_referral.id;
    if coalesce(v_reward,0)>0 then
      insert into public.referral_rewards(referral_id,referrer_id,amount,status)
      values(v_referral.id,v_referral.referrer_id,v_reward,'pending_review') on conflict (referral_id) do nothing;
      update public.referrals set status='pending_review' where id=v_referral.id;
      insert into public.notifications(user_id,type,title,body,action_url)
      values(v_referral.referrer_id,'referral_reward','Referral is eligible','A referral completed qualifying activity and is pending administrator review.','/app/referrals');
    end if;
  end if;
  perform public.write_audit('lead.approved','lead',p_lead_id::text,null,jsonb_build_object('wallet_transaction_id',v_tx));
  return jsonb_build_object('lead_id',v_lead.id,'status','approved','wallet_transaction_id',v_tx,'idempotent',false);
end;
$$;

create or replace function public.admin_reject_lead(p_lead_id uuid, p_reason text)
returns public.leads
language plpgsql security definer
set search_path = ''
as $$
declare v_lead public.leads; v_campaign_title text;
begin
  perform public.require_admin(array['super_admin','operations','reviewer']::public.admin_role[]);
  if char_length(trim(p_reason)) < 3 then raise exception 'Rejection reason is required'; end if;
  select * into v_lead from public.leads where id=p_lead_id for update;
  if not found then raise exception 'Lead not found'; end if;
  if v_lead.status not in ('submitted','pending','under_review') or v_lead.reward_credited_at is not null then raise exception 'Lead cannot be rejected'; end if;
  select title into v_campaign_title from public.campaigns where id=v_lead.campaign_id;
  update public.leads set status='rejected',reviewed_at=now(),reviewed_by=auth.uid(),internal_note=trim(p_reason),user_visible_note=trim(p_reason) where id=p_lead_id returning * into v_lead;
  insert into public.lead_status_history(lead_id,status,actor_id,internal_note,user_visible_note) values(p_lead_id,'rejected',auth.uid(),trim(p_reason),trim(p_reason));
  insert into public.notifications(user_id,type,title,body,action_url) values(v_lead.user_id,'lead_rejected','Lead not approved','Your lead for '||v_campaign_title||' was not approved. Review the reason in lead details.','/app/leads/'||v_lead.id);
  perform public.write_audit('lead.rejected','lead',p_lead_id::text,null,jsonb_build_object('reason',trim(p_reason)));
  return v_lead;
end;
$$;

create or replace function public.save_payment_account(
  p_account_type public.payment_account_type, p_holder_name text, p_bank_name text default null,
  p_account_number text default null, p_ifsc text default null, p_branch_name text default null, p_upi_id text default null
) returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare v_user uuid:=auth.uid(); v_secret text; v_id uuid; v_count integer; v_upi_hint text;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if not exists(select 1 from public.profiles where id=v_user and status='active') then raise exception 'Account is not eligible'; end if;
  perform pg_advisory_xact_lock(hashtextextended(v_user::text, 731));
  select count(*) into v_count from public.payment_accounts where user_id=v_user and is_active;
  if v_count >= 2 then raise exception 'A maximum of two active payment accounts is allowed'; end if;
  v_secret := current_setting('app.settings.bank_encryption_key', true);
  if coalesce(v_secret,'') = '' then raise exception 'Bank encryption is not configured. Contact an administrator.'; end if;
  p_holder_name:=trim(p_holder_name);
  if char_length(p_holder_name) not between 2 and 120 then raise exception 'Invalid account holder name'; end if;
  if p_account_type='bank' then
    p_account_number:=regexp_replace(coalesce(p_account_number,''),'\s','','g'); p_ifsc:=upper(trim(p_ifsc));
    if p_account_number !~ '^[0-9]{6,20}$' then raise exception 'Invalid account number'; end if;
    if p_ifsc !~ '^[A-Z]{4}0[A-Z0-9]{6}$' then raise exception 'Invalid IFSC'; end if;
    insert into public.payment_accounts(user_id,account_type,account_holder_name,bank_name,encrypted_account_number,last4,ifsc,branch_name)
    values(v_user,'bank',p_holder_name,trim(p_bank_name),extensions.pgp_sym_encrypt(p_account_number,v_secret),right(p_account_number,4),p_ifsc,nullif(trim(p_branch_name),'')) returning id into v_id;
  else
    p_upi_id:=lower(trim(p_upi_id));
    if p_upi_id !~ '^[a-z0-9._-]{2,256}@[a-z]{2,64}$' then raise exception 'Invalid UPI ID'; end if;
    v_upi_hint:=left(split_part(p_upi_id,'@',1),2)||'•••@'||split_part(p_upi_id,'@',2);
    insert into public.payment_accounts(user_id,account_type,account_holder_name,encrypted_upi_id,upi_hint)
    values(v_user,'upi',p_holder_name,extensions.pgp_sym_encrypt(p_upi_id,v_secret),v_upi_hint) returning id into v_id;
  end if;
  perform public.write_audit('payment_account.created','payment_account',v_id::text,null,jsonb_build_object('account_type',p_account_type));
  return v_id;
end;
$$;

create or replace function public.deactivate_payment_account(p_account_id uuid)
returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.payment_accounts set is_active=false where id=p_account_id and user_id=auth.uid() and is_active;
  if not found then raise exception 'Payment account not found'; end if;
  perform public.write_audit('payment_account.deactivated','payment_account',p_account_id::text);
  return true;
end;
$$;

create or replace function public.request_withdrawal(
  p_amount numeric, p_method public.payment_account_type, p_payment_account_id uuid, p_idempotency_key uuid
) returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare v_user uuid:=auth.uid(); v_available numeric(12,2); v_min numeric(12,2); v_account public.payment_accounts; v_request public.withdrawal_requests;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  select * into v_request from public.withdrawal_requests where user_id=v_user and idempotency_key=p_idempotency_key;
  if found then return jsonb_build_object('withdrawal_id',v_request.id,'status',v_request.status,'idempotent',true); end if;
  perform pg_advisory_xact_lock(hashtextextended(v_user::text, 917));
  if not exists(select 1 from public.profiles where id=v_user and status='active') then raise exception 'Account is not eligible for withdrawals'; end if;
  select minimum_withdrawal into v_min from public.admin_settings where id=1;
  if p_amount < v_min then raise exception 'Amount is below the minimum withdrawal'; end if;
  select * into v_account from public.payment_accounts where id=p_payment_account_id and user_id=v_user and is_active for share;
  if not found or v_account.account_type<>p_method then raise exception 'Valid payment account required'; end if;
  select coalesce(sum(amount),0) into v_available from public.wallet_transactions where user_id=v_user and status='posted';
  if p_amount > v_available then raise exception 'Insufficient available balance'; end if;
  insert into public.withdrawal_requests(user_id,amount,method,payment_account_id,idempotency_key)
  values(v_user,p_amount,p_method,p_payment_account_id,p_idempotency_key) returning * into v_request;
  insert into public.wallet_transactions(user_id,amount,transaction_type,title,reason,reference_type,reference_id,created_by)
  values(v_user,-p_amount,'withdrawal_reserve','Withdrawal requested','Funds reserved for withdrawal','withdrawal',v_request.id,v_user);
  insert into public.withdrawal_status_history(withdrawal_id,status,actor_id,note) values(v_request.id,'pending',v_user,'Request submitted and funds reserved.');
  insert into public.notifications(user_id,type,title,body,action_url) values(v_user,'withdrawal_update','Withdrawal submitted','Your withdrawal request is pending review.','/app/withdraw');
  perform public.write_audit('withdrawal.requested','withdrawal',v_request.id::text,null,jsonb_build_object('amount',p_amount,'method',p_method));
  return jsonb_build_object('withdrawal_id',v_request.id,'status','pending','idempotent',false);
end;
$$;

create or replace function public.admin_update_withdrawal(
  p_withdrawal_id uuid, p_status public.withdrawal_status, p_reference_id text default null, p_note text default null
) returns public.withdrawal_requests
language plpgsql security definer
set search_path = ''
as $$
declare v_request public.withdrawal_requests; v_old public.withdrawal_requests; v_allowed boolean:=false;
begin
  perform public.require_admin(array['super_admin','operations']::public.admin_role[]);
  select * into v_request from public.withdrawal_requests where id=p_withdrawal_id for update;
  if not found then raise exception 'Withdrawal not found'; end if;
  v_old:=v_request;
  v_allowed := (v_request.status='pending' and p_status in ('approved','rejected'))
    or (v_request.status='approved' and p_status in ('processing','rejected'))
    or (v_request.status='processing' and p_status in ('paid','rejected'));
  if not v_allowed then raise exception 'Invalid withdrawal status transition'; end if;
  if p_status='paid' and char_length(trim(coalesce(p_reference_id,'')))<3 then raise exception 'Payment reference is required'; end if;
  if p_status='rejected' and char_length(trim(coalesce(p_note,'')))<3 then raise exception 'Rejection reason is required'; end if;
  if p_status='rejected' then
    insert into public.wallet_transactions(user_id,amount,transaction_type,title,reason,reference_type,reference_id,created_by)
    values(v_request.user_id,v_request.amount,'withdrawal_reversal','Withdrawal returned',trim(p_note),'withdrawal',v_request.id,auth.uid())
    on conflict (reference_type,reference_id,transaction_type) do nothing;
  end if;
  update public.withdrawal_requests set status=p_status,payment_reference=case when p_status='paid' then trim(p_reference_id) else payment_reference end,
    admin_note=case when p_status<>'rejected' then nullif(trim(p_note),'') else admin_note end,
    rejection_reason=case when p_status='rejected' then trim(p_note) else rejection_reason end,
    reviewed_by=auth.uid(),paid_at=case when p_status='paid' then now() else paid_at end
  where id=p_withdrawal_id returning * into v_request;
  insert into public.withdrawal_status_history(withdrawal_id,status,actor_id,note) values(p_withdrawal_id,p_status,auth.uid(),p_note);
  insert into public.notifications(user_id,type,title,body,action_url) values(v_request.user_id,'withdrawal_update','Withdrawal '||replace(p_status::text,'_',' '),'Your withdrawal status is now '||replace(p_status::text,'_',' ')||'.','/app/withdraw');
  perform public.write_audit('withdrawal.status_changed','withdrawal',p_withdrawal_id::text,to_jsonb(v_old),to_jsonb(v_request));
  return v_request;
end;
$$;

create or replace function public.admin_adjust_wallet(p_user_id uuid, p_amount numeric, p_reason text)
returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare v_available numeric(12,2); v_id uuid;
begin
  perform public.require_admin(array['super_admin','operations']::public.admin_role[]);
  if p_amount=0 or abs(p_amount)>1000000 then raise exception 'Invalid adjustment amount'; end if;
  if char_length(trim(p_reason))<8 then raise exception 'Detailed adjustment reason required'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 917));
  if not exists(select 1 from public.profiles where id=p_user_id) then raise exception 'User not found'; end if;
  select coalesce(sum(amount),0) into v_available from public.wallet_transactions where user_id=p_user_id and status='posted';
  if p_amount<0 and v_available+p_amount<0 then raise exception 'Adjustment would create a negative available balance'; end if;
  v_id:=gen_random_uuid();
  insert into public.wallet_transactions(id,user_id,amount,transaction_type,title,reason,reference_type,reference_id,created_by)
  values(v_id,p_user_id,p_amount,'adjustment','Authorized wallet adjustment',trim(p_reason),'adjustment',v_id,auth.uid());
  insert into public.notifications(user_id,type,title,body,action_url) values(p_user_id,'reward_credit','Wallet adjustment','An authorized wallet adjustment was posted. Review your ledger for details.','/app/wallet');
  perform public.write_audit('wallet.adjusted','wallet',p_user_id::text,null,jsonb_build_object('transaction_id',v_id,'amount',p_amount,'reason',trim(p_reason)));
  return v_id;
end;
$$;

create or replace function public.admin_approve_referral_reward(p_referral_id uuid)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare v_ref public.referrals; v_reward public.referral_rewards; v_tx uuid;
begin
  perform public.require_admin(array['super_admin','operations','reviewer']::public.admin_role[]);
  select * into v_ref from public.referrals where id=p_referral_id for update;
  if not found or v_ref.qualifying_lead_id is null then raise exception 'Referral is not eligible'; end if;
  select * into v_reward from public.referral_rewards where referral_id=p_referral_id for update;
  if not found then raise exception 'Referral reward not found'; end if;
  if v_reward.status='credited' then return jsonb_build_object('reward_id',v_reward.id,'idempotent',true); end if;
  if v_reward.status not in ('eligible','pending_review') then raise exception 'Reward cannot be approved'; end if;
  insert into public.wallet_transactions(user_id,amount,transaction_type,title,reason,reference_type,reference_id,created_by)
  values(v_reward.referrer_id,v_reward.amount,'referral_reward','Referral reward','Approved referral reward','referral_reward',v_reward.id,auth.uid())
  on conflict(reference_type,reference_id,transaction_type) do nothing returning id into v_tx;
  if v_tx is null then raise exception 'Referral reward was already credited'; end if;
  update public.referral_rewards set status='credited',reviewed_by=auth.uid(),reviewed_at=now(),credited_at=now() where id=v_reward.id;
  update public.referrals set status='credited' where id=p_referral_id;
  insert into public.notifications(user_id,type,title,body,action_url) values(v_reward.referrer_id,'referral_reward','Referral reward credited','Your approved referral reward was credited to your wallet.','/app/referrals');
  perform public.write_audit('referral_reward.credited','referral',p_referral_id::text,null,jsonb_build_object('transaction_id',v_tx,'amount',v_reward.amount));
  return jsonb_build_object('reward_id',v_reward.id,'transaction_id',v_tx,'idempotent',false);
end;
$$;

create or replace function public.admin_reject_referral_reward(p_referral_id uuid, p_reason text)
returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_reward public.referral_rewards;
begin
  perform public.require_admin(array['super_admin','operations','reviewer']::public.admin_role[]);
  if char_length(trim(p_reason))<3 then raise exception 'Rejection reason required'; end if;
  select * into v_reward from public.referral_rewards where referral_id=p_referral_id for update;
  if not found or v_reward.status not in ('eligible','pending_review') then raise exception 'Reward cannot be rejected'; end if;
  update public.referral_rewards set status='rejected',review_note=trim(p_reason),reviewed_by=auth.uid(),reviewed_at=now() where id=v_reward.id;
  update public.referrals set status='rejected' where id=p_referral_id;
  insert into public.notifications(user_id,type,title,body,action_url) values(v_reward.referrer_id,'referral_reward','Referral reward not approved','A referral reward was not approved. Contact support if you need clarification.','/app/referrals');
  perform public.write_audit('referral_reward.rejected','referral',p_referral_id::text,null,jsonb_build_object('reason',trim(p_reason)));
  return true;
end;
$$;

create or replace function public.mark_all_notifications_read()
returns integer language plpgsql security definer set search_path = '' as $$
declare v_count integer;
begin
  update public.notifications set read_at=now() where user_id=auth.uid() and read_at is null;
  get diagnostics v_count=row_count; return v_count;
end;
$$;

create or replace function public.open_support_conversation(p_subject text)
returns public.support_conversations
language plpgsql security definer set search_path = '' as $$
declare v_conversation public.support_conversations;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  select * into v_conversation from public.support_conversations where user_id=auth.uid() and status<>'closed' order by created_at desc limit 1;
  if found then return v_conversation; end if;
  p_subject:=trim(p_subject); if char_length(p_subject) not between 5 and 160 then raise exception 'Subject must be 5–160 characters'; end if;
  insert into public.support_conversations(user_id,subject,last_user_read_at) values(auth.uid(),p_subject,now()) returning * into v_conversation;
  return v_conversation;
end;
$$;

create or replace function public.send_support_message(p_conversation_id uuid, p_body text)
returns public.support_messages
language plpgsql security definer set search_path = '' as $$
declare v_message public.support_messages;
begin
  p_body:=trim(p_body); if char_length(p_body) not between 1 and 2000 then raise exception 'Message must be 1–2000 characters'; end if;
  if not exists(select 1 from public.support_conversations where id=p_conversation_id and user_id=auth.uid() and status<>'closed') then raise exception 'Conversation is unavailable'; end if;
  insert into public.support_messages(conversation_id,sender_id,sender_type,body) values(p_conversation_id,auth.uid(),'user',p_body) returning * into v_message;
  update public.support_conversations set status='open',last_user_read_at=now() where id=p_conversation_id;
  return v_message;
end;
$$;

create or replace function public.mark_support_messages_read(p_conversation_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update public.support_conversations set last_user_read_at=now() where id=p_conversation_id and user_id=auth.uid();
  if not found then raise exception 'Conversation not found'; end if; return true;
end;
$$;

create or replace function public.admin_send_support_message(p_conversation_id uuid,p_body text)
returns public.support_messages language plpgsql security definer set search_path = '' as $$
declare v_message public.support_messages; v_user uuid;
begin
  perform public.require_admin(array['super_admin','operations','support']::public.admin_role[]);
  p_body:=trim(p_body); if char_length(p_body) not between 1 and 2000 then raise exception 'Invalid message'; end if;
  select user_id into v_user from public.support_conversations where id=p_conversation_id and status<>'closed' for update;
  if v_user is null then raise exception 'Conversation unavailable'; end if;
  insert into public.support_messages(conversation_id,sender_id,sender_type,body) values(p_conversation_id,auth.uid(),'admin',p_body) returning * into v_message;
  update public.support_conversations set status='pending',last_admin_read_at=now(),assigned_to=coalesce(assigned_to,auth.uid()) where id=p_conversation_id;
  insert into public.notifications(user_id,type,title,body,action_url) values(v_user,'support','New support reply','Support replied to your conversation.','/app/support/chat');
  return v_message;
end;
$$;

create or replace function public.admin_mark_support_read(p_conversation_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_admin(array['super_admin','operations','support']::public.admin_role[]);
  update public.support_conversations set last_admin_read_at=now(),assigned_to=coalesce(assigned_to,auth.uid()) where id=p_conversation_id;
  if not found then raise exception 'Conversation not found'; end if; return true;
end;
$$;

create or replace function public.admin_update_support_status(p_conversation_id uuid,p_status public.support_status)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  perform public.require_admin(array['super_admin','operations','support']::public.admin_role[]);
  update public.support_conversations set status=p_status,last_admin_read_at=now(),assigned_to=coalesce(assigned_to,auth.uid()) where id=p_conversation_id;
  if not found then raise exception 'Conversation not found'; end if;
  perform public.write_audit('support.status_changed','support_conversation',p_conversation_id::text,null,jsonb_build_object('status',p_status)); return true;
end;
$$;

create or replace function public.admin_set_user_status(p_user_id uuid,p_status public.profile_status,p_reason text)
returns public.profiles language plpgsql security definer set search_path = '' as $$
declare v_profile public.profiles; v_old public.profiles;
begin
  perform public.require_admin(array['super_admin','operations']::public.admin_role[]);
  if p_user_id=auth.uid() then raise exception 'Administrators cannot change their own status here'; end if;
  if p_status not in ('active','restricted') then raise exception 'Unsupported account status'; end if;
  if char_length(trim(p_reason))<5 then raise exception 'Audit reason required'; end if;
  select * into v_old from public.profiles where id=p_user_id for update; if not found then raise exception 'User not found'; end if;
  update public.profiles set status=p_status where id=p_user_id returning * into v_profile;
  insert into public.notifications(user_id,type,title,body,action_url) values(p_user_id,'security','Account status updated','Your account status changed to '||p_status::text||'. Contact support for details.','/app/support');
  perform public.write_audit('user.status_changed','profile',p_user_id::text,to_jsonb(v_old),to_jsonb(v_profile),jsonb_build_object('reason',trim(p_reason))); return v_profile;
end;
$$;

create or replace function public.admin_save_campaign(p_campaign jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_old jsonb; v_status public.campaign_status; v_action text; v_external text;
begin
  perform public.require_admin(array['super_admin','operations']::public.admin_role[]);
  if char_length(trim(coalesce(p_campaign->>'title','')))<2 or char_length(trim(coalesce(p_campaign->>'campaign_code','')))<2 or char_length(trim(coalesce(p_campaign->>'brand','')))<2 then raise exception 'Title, campaign ID, and brand are required'; end if;
  v_status:=coalesce(nullif(p_campaign->>'status','')::public.campaign_status,'draft');
  v_action:=coalesce(nullif(p_campaign->>'action_type',''),'none');
  if v_action not in ('direct_open','share_link','both','none') then raise exception 'Invalid action type'; end if;
  v_external:=nullif(trim(p_campaign->>'external_url'),'');
  if v_external is not null and v_external !~ '^https?://' then raise exception 'External URL must use HTTP or HTTPS'; end if;
  if v_action in ('direct_open','share_link','both') and v_external is null then raise exception 'This action type requires an external URL'; end if;
  if v_status='active' and (coalesce((p_campaign->>'reward_amount')::numeric,0)<=0 or char_length(trim(coalesce(p_campaign->>'terms','')))<5) then raise exception 'Active campaigns require a positive reward and terms'; end if;
  if nullif(p_campaign->>'id','') is null then
    v_id:=gen_random_uuid();
    insert into public.campaigns(id,campaign_code,title,brand,category,logo_url,banner_url,short_description,description,provider_contact,external_url,instructions,reward_amount,reward_type,reward_conditions,reward_limits,eligibility,terms,rejection_rules,privacy_requirements,action_type,lead_fields,verification_method,duplicate_rule,submission_limit_per_user,manual_review,status,is_visible,is_live,is_featured,is_new,priority,starts_at,ends_at,capacity,created_by,updated_by)
    values(v_id,upper(trim(p_campaign->>'campaign_code')),trim(p_campaign->>'title'),trim(p_campaign->>'brand'),coalesce(p_campaign->>'category','Other'),nullif(p_campaign->>'logo_url',''),nullif(p_campaign->>'banner_url',''),coalesce(p_campaign->>'short_description',''),coalesce(p_campaign->>'description',''),nullif(p_campaign->>'provider_contact',''),v_external,coalesce(p_campaign->>'instructions',''),coalesce((p_campaign->>'reward_amount')::numeric,0),coalesce(p_campaign->>'reward_type','fixed'),coalesce(p_campaign->>'reward_conditions',''),coalesce(p_campaign->>'reward_limits',''),coalesce(p_campaign->'eligibility','{}'::jsonb),coalesce(p_campaign->>'terms',''),coalesce(p_campaign->>'rejection_rules',''),coalesce(p_campaign->>'privacy_requirements',''),v_action,coalesce(p_campaign->'lead_fields','{}'::jsonb),coalesce(p_campaign->>'verification_method','manual_review'),coalesce(p_campaign->>'duplicate_rule','mobile_or_email'),coalesce((p_campaign->>'submission_limit_per_user')::integer,1),coalesce((p_campaign->>'manual_review')::boolean,true),v_status,coalesce((p_campaign->>'is_visible')::boolean,true),coalesce((p_campaign->>'is_live')::boolean,false),coalesce((p_campaign->>'is_featured')::boolean,false),coalesce((p_campaign->>'is_new')::boolean,false),coalesce((p_campaign->>'priority')::integer,0),nullif(p_campaign->>'starts_at','')::timestamptz,nullif(p_campaign->>'ends_at','')::timestamptz,nullif(p_campaign->>'capacity','')::integer,auth.uid(),auth.uid());
  else
    v_id:=(p_campaign->>'id')::uuid; select to_jsonb(c) into v_old from public.campaigns c where id=v_id for update; if v_old is null then raise exception 'Campaign not found'; end if;
    update public.campaigns set campaign_code=upper(trim(p_campaign->>'campaign_code')),title=trim(p_campaign->>'title'),brand=trim(p_campaign->>'brand'),category=coalesce(p_campaign->>'category',category),logo_url=nullif(p_campaign->>'logo_url',''),banner_url=nullif(p_campaign->>'banner_url',''),short_description=coalesce(p_campaign->>'short_description',''),description=coalesce(p_campaign->>'description',''),provider_contact=nullif(p_campaign->>'provider_contact',''),external_url=v_external,instructions=coalesce(p_campaign->>'instructions',''),reward_amount=coalesce((p_campaign->>'reward_amount')::numeric,0),reward_type=coalesce(p_campaign->>'reward_type','fixed'),reward_conditions=coalesce(p_campaign->>'reward_conditions',''),reward_limits=coalesce(p_campaign->>'reward_limits',''),eligibility=coalesce(p_campaign->'eligibility','{}'::jsonb),terms=coalesce(p_campaign->>'terms',''),rejection_rules=coalesce(p_campaign->>'rejection_rules',''),privacy_requirements=coalesce(p_campaign->>'privacy_requirements',''),action_type=v_action,lead_fields=coalesce(p_campaign->'lead_fields',lead_fields),verification_method=coalesce(p_campaign->>'verification_method','manual_review'),duplicate_rule=coalesce(p_campaign->>'duplicate_rule','mobile_or_email'),submission_limit_per_user=coalesce((p_campaign->>'submission_limit_per_user')::integer,1),manual_review=coalesce((p_campaign->>'manual_review')::boolean,true),status=v_status,is_visible=coalesce((p_campaign->>'is_visible')::boolean,true),is_live=coalesce((p_campaign->>'is_live')::boolean,false),is_featured=coalesce((p_campaign->>'is_featured')::boolean,false),is_new=coalesce((p_campaign->>'is_new')::boolean,false),priority=coalesce((p_campaign->>'priority')::integer,0),starts_at=nullif(p_campaign->>'starts_at','')::timestamptz,ends_at=nullif(p_campaign->>'ends_at','')::timestamptz,capacity=nullif(p_campaign->>'capacity','')::integer,updated_by=auth.uid() where id=v_id;
  end if;
  insert into public.campaign_rules(campaign_id,eligibility_text,submission_limit,duplicate_rule,rules) values(v_id,coalesce(p_campaign->>'eligibility_summary',''),coalesce((p_campaign->>'submission_limit_per_user')::integer,1),coalesce(p_campaign->>'duplicate_rule','mobile_or_email'),coalesce(p_campaign->'eligibility','{}'::jsonb)) on conflict(campaign_id) do update set eligibility_text=excluded.eligibility_text,submission_limit=excluded.submission_limit,duplicate_rule=excluded.duplicate_rule,rules=excluded.rules;
  insert into public.campaign_actions(campaign_id,action_type,external_url) values(v_id,v_action,v_external) on conflict(campaign_id) do update set action_type=excluded.action_type,external_url=excluded.external_url;
  perform public.write_audit(case when v_old is null then 'campaign.created' else 'campaign.updated' end,'campaign',v_id::text,v_old,p_campaign); return v_id;
end;
$$;

create or replace function public.admin_set_campaign_state(p_campaign_id uuid,p_action text)
returns public.campaigns language plpgsql security definer set search_path = '' as $$
declare v_campaign public.campaigns; v_old public.campaigns;
begin
  perform public.require_admin(array['super_admin','operations']::public.admin_role[]);
  select * into v_old from public.campaigns where id=p_campaign_id for update; if not found then raise exception 'Campaign not found'; end if;
  if p_action='publish' then
    if v_old.reward_amount<=0 or char_length(trim(v_old.terms))<5 then raise exception 'Campaign requires a positive reward and terms before publishing'; end if;
    if v_old.action_type in ('direct_open','share_link','both') and v_old.external_url is null then raise exception 'Configured campaign action requires an external URL'; end if;
    update public.campaigns set status='active',is_live=true,is_visible=true,updated_by=auth.uid() where id=p_campaign_id;
  elsif p_action='pause' then update public.campaigns set status='paused',is_live=false,updated_by=auth.uid() where id=p_campaign_id;
  elsif p_action='archive' then update public.campaigns set status='archived',is_live=false,is_visible=false,updated_by=auth.uid() where id=p_campaign_id;
  else raise exception 'Unsupported campaign action'; end if;
  select * into v_campaign from public.campaigns where id=p_campaign_id;
  perform public.write_audit('campaign.'||p_action,'campaign',p_campaign_id::text,to_jsonb(v_old),to_jsonb(v_campaign)); return v_campaign;
end;
$$;

create or replace function public.admin_send_notification(p_title text,p_body text,p_type public.notification_type,p_target_user_ids uuid[] default null,p_action_url text default null,p_idempotency_key uuid default gen_random_uuid())
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_batch uuid; v_count integer; v_existing public.notification_batches;
begin
  perform public.require_admin(array['super_admin','operations']::public.admin_role[]);
  select * into v_existing from public.notification_batches where idempotency_key=p_idempotency_key;
  if found then return jsonb_build_object('batch_id',v_existing.id,'recipient_count',v_existing.recipient_count,'idempotent',true); end if;
  if char_length(trim(p_title)) not between 2 and 120 or char_length(trim(p_body)) not between 2 and 1000 then raise exception 'Invalid notification content'; end if;
  if p_action_url is not null and p_action_url !~ '^/' then raise exception 'Action URL must be an internal path'; end if;
  v_batch:=gen_random_uuid();
  insert into public.notification_batches(id,title,body,type,target_scope,idempotency_key,created_by) values(v_batch,trim(p_title),trim(p_body),p_type,case when p_target_user_ids is null then 'all' else 'selected' end,p_idempotency_key,auth.uid());
  insert into public.notifications(user_id,type,title,body,action_url,batch_id)
  select p.id,p_type,trim(p_title),trim(p_body),p_action_url,v_batch from public.profiles p where p.status='active' and (p_target_user_ids is null or p.id=any(p_target_user_ids));
  get diagnostics v_count=row_count;
  update public.notification_batches set recipient_count=v_count where id=v_batch;
  perform public.write_audit('notification_batch.sent','notification_batch',v_batch::text,null,jsonb_build_object('recipient_count',v_count));
  return jsonb_build_object('batch_id',v_batch,'recipient_count',v_count,'idempotent',false);
end;
$$;

create or replace function public.admin_update_settings(p_settings jsonb)
returns public.admin_settings language plpgsql security definer set search_path = '' as $$
declare v_settings public.admin_settings; v_old public.admin_settings;
begin
  perform public.require_admin(array['super_admin']::public.admin_role[]); select * into v_old from public.admin_settings where id=1 for update;
  update public.admin_settings set platform_name=coalesce(p_settings->>'platform_name',platform_name),logo_url=nullif(p_settings->>'logo_url',''),minimum_withdrawal=coalesce((p_settings->>'minimum_withdrawal')::numeric,minimum_withdrawal),withdrawal_processing_time=coalesce(p_settings->>'withdrawal_processing_time',withdrawal_processing_time),referral_reward=coalesce((p_settings->>'referral_reward')::numeric,referral_reward),referral_qualification=coalesce(p_settings->>'referral_qualification',referral_qualification),support_email=nullif(p_settings->>'support_email',''),support_processing_note=nullif(p_settings->>'support_processing_note',''),platform_status=coalesce(p_settings->>'platform_status',platform_status),allow_registrations=coalesce((p_settings->>'allow_registrations')::boolean,allow_registrations),updated_by=auth.uid() where id=1 returning * into v_settings;
  perform public.write_audit('settings.updated','admin_settings','1',to_jsonb(v_old),to_jsonb(v_settings)); return v_settings;
end;
$$;

create or replace function public.admin_save_faq(p_faq jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  perform public.require_admin(array['super_admin','operations','support']::public.admin_role[]);
  if char_length(trim(p_faq->>'question'))<5 or char_length(trim(p_faq->>'answer'))<5 then raise exception 'Question and answer are required'; end if;
  if nullif(p_faq->>'id','') is null then insert into public.faq_items(category,question,answer,sort_order,is_published,created_by) values(p_faq->>'category',trim(p_faq->>'question'),trim(p_faq->>'answer'),coalesce((p_faq->>'sort_order')::int,0),coalesce((p_faq->>'is_published')::boolean,false),auth.uid()) returning id into v_id;
  else v_id:=(p_faq->>'id')::uuid; update public.faq_items set category=p_faq->>'category',question=trim(p_faq->>'question'),answer=trim(p_faq->>'answer'),sort_order=coalesce((p_faq->>'sort_order')::int,0),is_published=coalesce((p_faq->>'is_published')::boolean,false) where id=v_id; if not found then raise exception 'FAQ not found'; end if; end if;
  perform public.write_audit('faq.saved','faq',v_id::text); return v_id;
end;
$$;

create or replace function public.admin_save_legal_document(p_document jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  perform public.require_admin(array['super_admin']::public.admin_role[]);
  v_id:=(p_document->>'id')::uuid;
  if char_length(trim(p_document->>'title'))<2 or char_length(trim(p_document->>'content'))<20 then raise exception 'Title and document content are required'; end if;
  update public.legal_documents set title=trim(p_document->>'title'),content=trim(p_document->>'content'),version=coalesce(p_document->>'version',version),is_published=coalesce((p_document->>'is_published')::boolean,false),effective_at=case when coalesce((p_document->>'is_published')::boolean,false) and not is_published then now() else effective_at end,updated_by=auth.uid() where id=v_id;
  if not found then raise exception 'Legal document not found'; end if;
  perform public.write_audit('legal_document.saved','legal_document',v_id::text); return v_id;
end;
$$;

create or replace function public.admin_dashboard_metrics()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_result jsonb;
begin
  perform public.require_admin();
  select jsonb_build_object(
    'metrics',jsonb_build_object(
      'total_users',(select count(*) from public.profiles),
      'new_users',(select count(*) from public.profiles where created_at>=now()-interval '30 days'),
      'active_users',(select count(*) from public.profiles where status='active'),
      'total_campaigns',(select count(*) from public.campaigns),
      'live_campaigns',(select count(*) from public.campaigns where status='active' and is_live),
      'total_leads',(select count(*) from public.leads),
      'pending_leads',(select count(*) from public.leads where status in ('submitted','pending','under_review')),
      'approved_leads',(select count(*) from public.leads where status in ('approved','completed')),
      'rejected_leads',(select count(*) from public.leads where status='rejected'),
      'pending_withdrawals',(select count(*) from public.withdrawal_requests where status in ('pending','approved','processing')),
      'paid_withdrawals',(select count(*) from public.withdrawal_requests where status='paid'),
      'referral_count',(select count(*) from public.referrals),
      'pending_referral_rewards',(select count(*) from public.referral_rewards where status in ('eligible','pending_review','approved')),
      'rewards_distributed',(select coalesce(sum(amount),0) from public.wallet_transactions where status='posted' and transaction_type in ('reward_credit','referral_reward'))
    ),
    'activity_series',(select coalesce(jsonb_agg(x order by x.full_day),'[]'::jsonb) from (select d::date full_day,to_char(d,'DD Mon') day,(select count(*) from public.profiles p where p.created_at>=d and p.created_at<d+interval '1 day') users,(select count(*) from public.leads l where l.submitted_at>=d and l.submitted_at<d+interval '1 day') leads from generate_series(current_date-29,current_date,interval '1 day') d) x),
    'lead_status_series',(select coalesce(jsonb_agg(jsonb_build_object('status',replace(status::text,'_',' '),'count',count)),'[]'::jsonb) from (select status,count(*) count from public.leads group by status order by status) s),
    'reward_series',(select coalesce(jsonb_agg(jsonb_build_object('type',replace(transaction_type::text,'_',' '),'amount',amount)),'[]'::jsonb) from (select transaction_type,sum(amount) amount from public.wallet_transactions where status='posted' and amount>0 group by transaction_type order by transaction_type) s),
    'withdrawal_series',(select coalesce(jsonb_agg(x order by x.full_day),'[]'::jsonb) from (select d::date full_day,to_char(d,'DD Mon') day,(select coalesce(sum(amount),0) from public.withdrawal_requests w where w.created_at>=d and w.created_at<d+interval '1 day') amount from generate_series(current_date-29,current_date,interval '1 day') d) x)
  ) into v_result;
  return v_result;
end;
$$;
