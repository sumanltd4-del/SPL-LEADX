-- Non-financial platform defaults. This migration creates no users, campaigns,
-- leads, wallet entries, notifications, or other misleading operational data.

insert into public.admin_settings(
  id,platform_name,minimum_withdrawal,withdrawal_processing_time,referral_reward,
  referral_qualification,support_processing_note,platform_status,allow_registrations
) values (
  1,'SPL LEADX',500,'3–5 business days',50,
  'The referred user must register successfully and complete at least one lead that is approved as qualifying. The reward then requires administrator review.',
  'Support response times vary. Do not share passwords, OTPs, recovery links, or complete bank account numbers in chat.',
  'active',true
) on conflict(id) do nothing;

insert into public.faq_items(category,question,answer,sort_order,is_published) values
('general','What is SPL LEADX?','SPL LEADX is a partner campaign and lead management platform. Partners can review live campaigns, submit authorized lead details, track review decisions, and receive rewards only after approval.',10,true),
('general','Are campaign rewards guaranteed?','No. A displayed amount is a potential reward. Eligibility, accurate matching information, campaign completion, verification, and approval are required. Rejected or duplicate leads do not receive rewards.',20,true),
('leads','What happens after I submit a lead?','The lead is recorded with a Submitted status and immutable timestamp. An authorized reviewer may move it under review, approve it, or reject it with an appropriate user-visible reason.',10,true),
('leads','Can I edit an approved lead?','No. Users cannot edit submitted lead records or any review status. This protects verification history and prevents a reviewed record from changing after a decision.',20,true),
('withdrawals','When can I request a withdrawal?','You need enough available ledger balance, an active saved payment account, an eligible account status, and an amount at or above the configured minimum. Pending rewards are not available for withdrawal.',10,true),
('withdrawals','Does SPL LEADX automatically send bank payments?','Not by default. A withdrawal request reserves funds and enters an admin workflow. It must be marked paid only after an actual payment is completed and a reference is recorded.',20,true),
('referrals','When is a referral reward created?','Registration alone does not create a wallet reward. The referred user must complete configured qualifying activity. The reward is then reviewed and, if approved, credited once through the wallet ledger.',10,true),
('security','Will support ask for my password or OTP?','No. Never send a password, OTP, recovery link, or full bank account number in support chat. Authentication secrets are handled by the authentication provider and are not visible to administrators.',10,true)
on conflict do nothing;

insert into public.legal_documents(slug,title,content,version,is_published) values
('terms','Terms & Conditions',
'SPL LEADX provides a campaign marketplace, lead tracking, referral review, reward ledger, and withdrawal request workflow. By using the platform, you agree to provide accurate account information and to submit customer information only with appropriate authorization.\n\nCampaign availability, eligibility, reward conditions, deadlines, duplicate rules, and rejection criteria may differ by campaign. A displayed reward is not guaranteed. A reward is earned only when an authorized review process approves the applicable lead or referral and posts a corresponding ledger transaction.\n\nYou must not create duplicate, fabricated, self-referred, deceptive, or unauthorized submissions; attempt to alter wallet or status information; access another user’s data; or misuse campaign links. The platform may restrict an account when operationally or legally appropriate, with an auditable administrative record.\n\nWithdrawal requests are subject to available balance, configured minimums and limits, valid payment details, review, and actual payment processing. The application does not claim that a transfer is complete until an authorized operator records the real payment reference.\n\nThese starter terms must be reviewed by qualified counsel and adapted to the operator’s jurisdiction, business model, campaign agreements, tax obligations, and consumer-protection requirements before production use.',
'1.0',true),
('privacy','Privacy Policy',
'SPL LEADX stores account information, campaign submissions, review history, wallet ledger entries, withdrawal requests, payment-account references, referrals, notifications, support messages, and security audit records needed to operate the platform.\n\nLead information should be limited to the fields required by a campaign and submitted only with the customer’s knowledge and authorization. Sensitive payment identifiers are encrypted through a server-side function when the required encryption key is configured. Normal application responses return only masked account details.\n\nRow Level Security limits users to their own private records. Authorized administrators receive role-based access required for operations, review, support, and compliance. Service-role credentials and encryption secrets must never be included in browser code.\n\nStatic application assets may be cached for PWA operation. The service worker is configured not to cache API responses containing wallet, banking, authentication, or support data.\n\nRetention, deletion, lawful-basis, grievance, processor, and cross-border provisions must be completed by the platform operator with qualified legal advice before production deployment.',
'1.0',true),
('rewards','Rewards & Review Policy',
'Rewards originate only from authorized backend operations. Approving a qualifying lead or referral creates an idempotent, auditable ledger transaction. A frontend display or campaign submission does not itself create money or prove external completion.\n\nPending amounts represent submissions or referral rewards still in a configured review state. Available balance is calculated from posted ledger entries, including withdrawal reservations and reversals. Users and ordinary client requests cannot directly edit balances.\n\nManual wallet adjustments require an authorized administrator, a signed amount, and a permanent reason in both ledger and audit records. Adjustments must not be used to disguise operational errors or create unverified rewards.',
'1.0',true),
('security','Security Policy',
'SPL LEADX uses Supabase Authentication, PostgreSQL constraints, Row Level Security, role checks inside security-definer functions, idempotency keys, transaction locks, append-only wallet entries, and audit logs to protect important operations.\n\nUsers cannot approve their own leads, credit rewards, pay withdrawals, read another user’s support chat, or modify wallet balances through client permissions. Administrators receive only their assigned role and every sensitive operation verifies that role again in the database.\n\nOperators must protect Supabase project access, configure a strong bank-encryption key, enable appropriate email verification and MFA, rotate secrets, review audit logs, back up the database, test policies, and promptly apply dependency and platform security updates.',
'1.0',true)
on conflict(slug) do nothing;
