
# SPL LEADX
### Premium Partner Earning & Lead Management Platform

SPL LEADX is a mobile-first partner earning and campaign marketplace platform designed to manage campaigns, partners, leads, referrals, wallet transactions, withdrawals, notifications, and customer support.

Built with React, Vite, Tailwind CSS, Supabase, and PostgreSQL, the platform follows a security-first architecture with backend-authorized financial operations.

**Platform Name:** SPL LEADX  
**Platform Type:** Partner Earning & Lead Management  
**Frontend:** React 18 + Vite 7  
**UI Framework:** Tailwind CSS 3  
**Backend:** Supabase  
**Database:** PostgreSQL  
**Deployment:** Vercel  
**Application:** Progressive Web App (PWA)  
**Node.js:** 20.19+

---

## 1. IMPORTANT PLATFORM PRINCIPLES

SPL LEADX must operate using real backend data and secure database operations.

The platform must never create:
- Fake users or registrations.
- Fake wallet balances.
- Fake payment confirmations.
- Fake lead approvals.
- Fake campaign submissions.
- Fake referral rewards.
- Fake withdrawal completion records.

All financial operations must be authorized and recorded by secure backend functions.

External payment execution, KYC verification, campaign-provider verification, and push notifications require real integrations and must not be presented as completed when they are not configured.

---

# 2. PARTNER APPLICATION

## 2.1 Premium User Interface

- Premium dark fintech design.
- Professional SPL LEADX branding.
- Gold/yellow primary accents with blue highlights.
- Smooth splash screen animation.
- Responsive mobile, tablet, and desktop layouts.
- Android safe-area support.
- Professional typography and icons.
- Smooth page transitions.
- Loading skeletons and empty states.
- Error handling and success notifications.
- Accessible controls and reduced-motion support.
- Mobile-friendly bottom navigation.

The interface must remain consistent across all partner pages.

## 2.2 Registration & Authentication

Implement a complete Supabase authentication system.

Features:
- User registration.
- Full name, email, and mobile number.
- Email verification.
- Secure login.
- Forgot password.
- Password recovery through email.
- Secure password update.
- Session restoration.
- Logout.
- Account restriction handling.
- Protected application routes.

Registration must validate all required fields.

Email verification must use the configured Supabase authentication method. Never display a successful verification message without backend confirmation.

## 2.3 Partner Dashboard

The dashboard should display:

- Available wallet balance.
- Total earnings.
- Pending rewards.
- Successful leads.
- Rejected leads.
- Leads under review.
- Featured campaigns.
- New campaigns.
- Live campaigns.
- Recent transactions.
- Recent notifications.

All dashboard figures must come from actual authorized backend queries.

## 2.4 Campaign Marketplace

Campaign categories:

- Bank Account Opening.
- Credit Cards.
- Demat Accounts.
- Loan Applications.
- Financial Products.
- App Installations.
- Other approved campaigns.

Campaign cards must display:

- Campaign logo.
- Campaign title.
- Provider name.
- Reward amount.
- Campaign status.
- Featured badge.
- New badge.
- Live badge.
- Availability information.

Campaign cards must have a premium, responsive design.

Users must be able to:
- Search campaigns.
- Filter by category.
- View campaign details.
- View eligibility requirements.
- Read terms and conditions.
- Start eligible campaigns.

## 2.5 Campaign Details & Lead Submission

Each campaign must support configurable actions:

- Direct Open.
- Share Link.
- Both Direct Open and Share Link.

Before submitting a lead, users must see:

1. Campaign information.
2. Eligibility requirements.
3. Terms and conditions.
4. Rejection rules.
5. Reward conditions.
6. Required customer information.

The lead form must support configurable fields such as:

- Customer name.
- Mobile number.
- Email address.
- Additional campaign-specific fields.

Submission requirements:

- Validate required information.
- Prevent duplicate submissions.
- Check campaign availability.
- Check campaign deadlines.
- Enforce submission limits.
- Use idempotent submission operations.
- Record submission timestamps.
- Display submission confirmation only after backend success.

## 2.6 Lead Management

Lead statuses:

- Submitted.
- In Progress.
- Under Review.
- Approved.
- Rejected.
- Reward Credited.

Partners must be able to:

- View their submitted leads.
- Search and filter leads.
- Check lead status.
- View status timelines.
- View rejection reasons.
- Check reward status.

Sensitive customer information must be masked where appropriate.

---

# 3. WALLET & FINANCIAL SYSTEM

## 3.1 Wallet Dashboard

Display:

- Available Balance.
- Pending Rewards.
- Total Earnings.
- Total Withdrawals.
- Transaction History.

Wallet balances must be calculated from the backend ledger.

Never allow frontend JavaScript to directly modify financial balances.

## 3.2 Transaction History

Transaction categories:

- Reward Received.
- Referral Reward.
- Withdrawal.
- Withdrawal Reversal.
- Admin Adjustment.

Transaction records must include:

- Transaction reference.
- Amount.
- Transaction type.
- Status.
- Date and time.
- Related campaign or withdrawal reference.

Display received amounts in green and withdrawals in red.

## 3.3 Withdrawal System

Supported withdrawal methods:

- UPI.
- Bank Transfer.

Withdrawal features:

- Minimum withdrawal limit.
- Available balance validation.
- Saved payment account selection.
- Withdrawal request confirmation.
- Withdrawal history.
- Processing status.
- Payment reference.
- Rejection reason.
- Reversal protection.

Withdrawal statuses:

- Requested.
- Under Review.
- Approved.
- Processing.
- Paid.
- Rejected.

A withdrawal request must reserve the required balance atomically.

Rejected withdrawals must create exactly one reversal entry.

A withdrawal must never be marked Paid without an authorized administrator action and a real payment reference.

The platform does not automatically transfer money unless a verified payment provider integration is implemented.

## 3.4 Payment Account Management

Users can save up to two payment accounts.

Supported account information:

- Account holder name.
- Bank name.
- Account number.
- IFSC code.
- UPI ID.

Security requirements:

- Encrypt sensitive payment information on the backend.
- Never expose encryption keys in frontend code.
- Mask account information during normal display.
- Restrict access to encrypted payment columns.
- Validate account ownership according to configured KYC rules.
- Maintain an audit trail for account changes.

---

# 4. REFERRAL SYSTEM

Implement a complete referral system.

Features:

- Unique referral code.
- Referral link.
- Referral sharing.
- Referral registration tracking.
- Referred-user activity tracking.
- Qualification rules.
- Admin referral review.
- Referral reward history.

Example qualification workflow:

1. A new user registers using a valid referral code.
2. The referral relationship is recorded.
3. The referred user completes the configured qualifying activity.
4. The system creates a pending referral reward.
5. An authorized administrator reviews the qualification.
6. The reward is credited through a secure database function.
7. The transaction is recorded in the wallet ledger.

Referral rewards must be credited only once.

Prevent:
- Self-referrals.
- Duplicate referral relationships.
- Duplicate reward credits.
- Unauthorized referral approvals.

---

# 5. NOTIFICATIONS & SUPPORT

## 5.1 Notification Center

Notification types:

- New Campaign.
- Lead Submitted.
- Lead Approved.
- Lead Rejected.
- Reward Credited.
- Withdrawal Update.
- Referral Reward.
- Account Update.
- Support Reply.

Features:

- Read and unread notifications.
- Notification timestamps.
- Realtime updates.
- Internal navigation links.
- Secure user-specific notification access.

## 5.2 Private Support Chat

Implement a private partner-to-admin support system.

Features:

- Realtime messaging.
- Message timestamps.
- Conversation history.
- Read status.
- Admin reply.
- User-specific conversations.
- Secure access through database policies.

Only the authorized user and permitted support administrators may access a conversation.

---

# 6. ADMIN CONSOLE

## 6.1 Admin Roles

Support the following backend-authorized roles:

- super_admin
- operations
- reviewer
- support

Permissions must be enforced by the backend, not merely hidden in the user interface.

## 6.2 Admin Dashboard

Display real aggregate metrics:

- Total registered partners.
- Active partners.
- Total campaigns.
- Active campaigns.
- Total submitted leads.
- Approved leads.
- Rejected leads.
- Pending leads.
- Total rewards.
- Pending withdrawals.
- Paid withdrawals.

Include charts for registrations, leads, rewards, and withdrawals.

## 6.3 Campaign Management

Provide complete campaign management:

- Create campaign.
- Edit campaign.
- Duplicate campaign.
- Publish campaign.
- Pause campaign.
- Archive campaign.
- Search campaigns.
- Filter campaigns.
- Set campaign priority.
- Set campaign visibility.

### Nine-Step Campaign Builder

**Step 1: Basics**
- Campaign title.
- Internal campaign ID.
- Provider name.
- Provider logo.
- Campaign banner.

**Step 2: Details**
- Short description.
- Full description.
- Provider information.
- External campaign link.

**Step 3: Reward**
- Partner reward.
- Reward conditions.
- Reward eligibility.
- Reward limits.

**Step 4: Eligibility**
- User eligibility.
- Age requirements.
- Location restrictions.
- Account requirements.

**Step 5: Terms**
- Terms and conditions.
- Rejection rules.
- Important warnings.

**Step 6: Offer Actions**
- Direct Open.
- Share Link.
- Both options.
- Custom action labels.

**Step 7: Lead Form**
- Required fields.
- Optional fields.
- Validation rules.
- Duplicate rules.

**Step 8: Verification**
- Manual verification.
- Provider verification integration.
- Review requirements.
- Approval conditions.

**Step 9: Preview**
- Full campaign preview.
- Mobile preview.
- Final validation.
- Save Draft.
- Publish Campaign.

Additional campaign controls:

- Featured Campaign.
- Top Offer.
- New Badge.
- Live Toggle.
- Maximum Total Submissions.
- Maximum Partner Submissions.
- Campaign Start Date.
- Campaign End Date.
- Campaign Status.

All campaign settings must be saved to the database.

## 6.4 Lead Review Management

Administrators must be able to:

- Search leads.
- Filter leads.
- View permitted lead details.
- Review submissions.
- Approve eligible leads.
- Reject invalid leads.
- Enter mandatory rejection reasons.
- View submission history.
- Review reward status.

Lead approval and reward credit must occur through one secure transactional backend operation.

## 6.5 User Management

Features:

- Search partners.
- View account information.
- View permitted activity history.
- Review account status.
- Restrict accounts.
- Restore accounts.
- Record administrator actions.

All sensitive actions must generate audit records.

## 6.6 Wallet Administration

Administrators can:

- Inspect calculated wallet balances.
- View transaction history.
- Review reward records.
- Create authorized adjustment entries.
- Provide mandatory adjustment reasons.
- Review financial audit records.

Never edit historical ledger entries directly.

## 6.7 Withdrawal Administration

Administrators can:

- View withdrawal requests.
- Review payment details according to permissions.
- Approve requests.
- Mark requests as processing.
- Confirm paid status with payment reference.
- Reject requests with a reason.
- Review withdrawal history.

Prevent duplicate approvals, duplicate reversals, and unauthorized payment status changes.

## 6.8 Referral Administration

- View referral relationships.
- Track referred users.
- Review qualification status.
- Approve eligible rewards.
- Prevent duplicate credits.
- Maintain referral audit history.

## 6.9 Admin Notifications & Settings

Features:

- Create notification batches.
- Preview recipient counts.
- Confirm notification delivery.
- Track batch status.
- Manage FAQs.
- Manage legal documents.
- Manage platform settings.
- Manage support conversations.

---

# 7. DATABASE & BACKEND ARCHITECTURE

Technology:

- Supabase Authentication.
- PostgreSQL.
- Supabase Storage.
- Supabase Realtime.
- PostgreSQL Functions.
- Row Level Security.

Organize database migrations into logical groups.

Suggested database modules:

1. profiles
2. admin_roles
3. campaigns
4. campaign_actions
5. campaign_submissions
6. leads
7. lead_status_history
8. wallet_ledger
9. withdrawal_requests
10. payment_accounts
11. referrals
12. referral_rewards
13. notifications
14. support_conversations
15. support_messages
16. platform_settings
17. faq_items
18. legal_documents
19. audit_logs

Use appropriate foreign keys, unique constraints, indexes, timestamps, and validation constraints.

Actual table definitions must be implemented in migration files before any feature is considered operational.

---

# 8. SECURITY REQUIREMENTS

Security is a mandatory part of SPL LEADX.

Implement:

- Row Level Security on every application table.
- Least-privilege database permissions.
- Server-side authorization.
- Secure database functions.
- Input validation.
- Rate limiting where supported.
- Session validation.
- Secure authentication.
- Audit logging.
- Sensitive-data masking.
- Payment information encryption.
- Duplicate transaction protection.

Use SECURITY DEFINER functions only with carefully reviewed authorization checks, fixed search paths, and restricted execution grants.

The browser must never receive:

- Supabase service-role keys.
- Payment encryption keys.
- Private administrative secrets.
- Unmasked sensitive information without authorization.

Users must never be allowed to:

- Approve their own leads.
- Credit their own wallets.
- Change their withdrawal status.
- Assign themselves administrator roles.
- Modify another user's records.
- Access another user's private support conversations.

Financial operations must be atomic and protected against concurrent requests.

---

# 9. TECHNOLOGY STACK

Frontend:
- React 18.
- React Router 7.
- Vite 7.
- Tailwind CSS 3.

Backend:
- Supabase.
- PostgreSQL.
- Supabase Auth.
- Supabase Storage.
- Supabase Realtime.

Libraries:
- Framer Motion.
- Lucide React.
- Recharts.
- Zod.

Testing:
- Vitest.
- ESLint.
- Database security tests.

PWA:
- vite-plugin-pwa.
- Workbox.

Runtime:
- Node.js 20.19 or later.

All dependencies must be declared in package.json and verified before deployment.

---

# 10. PROJECT STRUCTURE

```text
SPL-LEADX/
│
├── public/
│   ├── icons/
│   ├── favicon.svg
│   └── offline.html
│
├── src/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── campaigns/
│   │   ├── wallet/
│   │   └── support/
│   │
│   ├── contexts/
│   ├── data/
│   ├── hooks/
│   ├── layouts/
│   ├── lib/
│   ├── pages/
│   │   ├── auth/
│   │   ├── user/
│   │   └── admin/
│   │
│   ├── services/
│   ├── utils/
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── supabase/
│   ├── migrations/
│   ├── bootstrap-admin.sql.example
│   └── config.toml
│
├── tests/
│
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
├── vercel.json
├── netlify.toml
├── SECURITY.md
└── README.md
```

Every referenced source file must exist at the exact path used by its imports.

Do not create placeholder imports pointing to missing components.

Do not remove existing working features when upgrading the application.

---

# 11. ENVIRONMENT VARIABLES

Create a `.env.example` file containing:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_APP_URL=
VITE_SUPPORT_EMAIL=
```

For local development, create `.env.local` using actual project values.

Important:

- Never commit `.env.local`.
- Never expose service-role keys.
- Never expose encryption secrets.
- Never place private backend secrets in VITE-prefixed variables.

---

# 12. SUPABASE CONFIGURATION

## Step 1: Create Supabase Project

Create a Supabase project.

Get the following values:

- Project URL.
- Public anonymous key.

Add them to the deployment environment variables.

## Step 2: Database Migrations

Apply migrations in the correct dependency order.

Suggested commands:

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```

Verify every migration before deploying.

## Step 3: Administrator Setup

1. Register the first administrator through normal authentication.
2. Obtain the exact Auth user UUID.
3. Use the reviewed bootstrap SQL example.
4. Assign the initial super_admin role through controlled database access.
5. Verify the role and audit record.

Never create a public administrator registration option.

## Step 4: Authentication

Configure:

- Email confirmation.
- Password recovery.
- Production Site URL.
- Allowed redirect URLs.
- Approved SMTP provider.
- Authentication rate limits.
- CAPTCHA where appropriate.
- Administrator MFA.

## Step 5: Storage

Create the campaign-assets storage bucket.

Requirements:

- PNG, JPEG, and WebP image support.
- Maximum 5 MB image size.
- Public read access only for intended campaign assets.
- Administrator-only upload and modification.

## Step 6: Realtime

Configure secure Realtime publication for:

- Notifications.
- Support messages.
- Other approved realtime updates.

RLS must remain active.

---

# 13. WALLET LEDGER OPERATIONS

The wallet must use an append-only transaction ledger.

Example operations:

- Reward credit.
- Referral credit.
- Withdrawal reservation.
- Withdrawal reversal.
- Authorized adjustment.

Available balance must be calculated from posted ledger entries.

Pending rewards must be calculated separately from eligible review-state records.

Important database functions:

```text
admin_approve_lead
request_withdrawal
admin_review_withdrawal
admin_review_referral
admin_adjust_wallet
```

These are required application operations, not assumed existing functions. Their SQL implementations, authorization checks, and tests must be completed before the corresponding UI is enabled.

Each financial operation must have:

- Unique reference.
- Authorization validation.
- Transaction locking where necessary.
- Atomic database changes.
- Duplicate protection.
- Audit history.

---

# 14. PWA & ANDROID INSTALLATION

SPL LEADX should support installation as a Progressive Web App.

Requirements:

- Valid web manifest.
- Application icons.
- Maskable icon.
- HTTPS.
- Service worker.
- Offline fallback.
- Install prompt where supported.
- Android safe-area layout.

Cache only approved versioned static assets.

Never cache private authentication, wallet, bank, or payment API responses in an insecure offline cache.

Sensitive actions must require a valid connection.

---

# 15. VERCEL DEPLOYMENT

Recommended deployment configuration:

Framework Preset: Vite

Build Command:

```bash
npm run build
```

Output Directory:

```text
dist
```

Install Command:

```bash
npm install
```

Required deployment environment variables:

```text
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
VITE_APP_URL
VITE_SUPPORT_EMAIL
```

Before deployment, verify:

1. package.json is valid.
2. vite.config.js is valid.
3. index.html exists.
4. src/main.jsx exists.
5. Every imported component exists.
6. All dependencies are installed.
7. Tailwind configuration is valid.
8. Supabase client configuration is valid.
9. Production build completes successfully.
10. SPA routing works correctly.

Never repeatedly redeploy an unchanged failed commit.

Fix the actual build error first.

---

# 16. DEVELOPMENT COMMANDS

Install dependencies:

```bash
npm install
```

Start development:

```bash
npm run dev
```

Run lint:

```bash
npm run lint
```

Run tests:

```bash
npm run test:run
```

Build production:

```bash
npm run build
```

Preview production:

```bash
npm run preview
```

Run full checks:

```bash
npm run check
```

Check dependency security:

```bash
npm audit
```

All commands must match the scripts actually declared in package.json.

---

# 17. TESTING & QUALITY ASSURANCE

Before production release, verify:

### Authentication
- Registration.
- Email verification.
- Login.
- Logout.
- Password recovery.
- Session restoration.
- Restricted accounts.

### Campaigns
- Campaign creation.
- Campaign editing.
- Publishing.
- Pausing.
- Campaign visibility.
- Eligibility validation.
- Submission limits.

### Leads
- Valid submission.
- Invalid submission.
- Duplicate submission.
- Lead review.
- Approval.
- Rejection.
- Reward credit.

### Wallet
- Correct ledger calculations.
- Reward history.
- Referral credits.
- Withdrawal reservations.
- Rejection reversals.
- Duplicate operation protection.

### Security
- User-to-user isolation.
- Admin role authorization.
- RLS validation.
- Unauthorized database calls.
- Sensitive payment data protection.
- Concurrent financial requests.

### Mobile
- Android browser compatibility.
- Responsive layouts.
- Bottom navigation.
- Safe areas.
- Install experience.
- Loading and error states.

Never declare production readiness until these checks have actually passed.

---

# 18. PRODUCTION READINESS

The following integrations require separate configuration and validation:

- External campaign provider APIs.
- Actual lead verification.
- KYC verification.
- Real bank and UPI payouts.
- SMTP email delivery.
- Push notification delivery.
- Payment reconciliation.
- Tax and legal compliance.

Until these integrations are completed, the application must clearly display manual-review or setup-required states.

An administrator marking a withdrawal as paid must not be confused with an automated bank transfer.

---

# 19. IMPORTANT DEVELOPMENT RULES

When upgrading SPL LEADX:

1. Preserve existing working functionality.
2. Never delete database records during a frontend upgrade.
3. Never reset production databases without explicit authorization and verified backups.
4. Do not introduce fake financial data.
5. Do not create nonfunctional buttons.
6. Do not use frontend-only authorization for admin permissions.
7. Do not expose private environment variables.
8. Keep all file paths and imports consistent.
9. Test every new feature.
10. Fix build errors before deployment.
11. Maintain responsive mobile-first design.
12. Keep financial operations backend-authorized.
13. Maintain database migration history.
14. Document incomplete integrations honestly.

---

# 20. FINAL PROJECT GOAL

SPL LEADX aims to become a reliable, professional partner earning and campaign management platform.

The final application should provide:

- Premium partner experience.
- Secure registration and authentication.
- Real campaign marketplace.
- Complete lead management.
- Reliable wallet ledger.
- Controlled withdrawal workflow.
- Referral reward management.
- Realtime notifications.
- Private customer support.
- Powerful administrator console.
- Secure Supabase backend.
- Responsive PWA installation.
- Production-ready deployment.

**Brand Name:** SPL LEADX

**Mission:** A transparent, secure, and professional partner earning ecosystem.

---

## IMPORTANT FINAL NOTE

This README describes the intended platform architecture, features, setup, and operational requirements.

A feature must only be described as operational after its frontend, backend, database, security policies, and tests have been implemented and verified.

Documentation alone does not create application functionality.

**SPL LEADX — Built for Trust. Powered by Technology.**
