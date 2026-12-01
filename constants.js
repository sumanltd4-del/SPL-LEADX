export const LEAD_STATUSES = ['submitted', 'pending', 'under_review', 'approved', 'rejected', 'completed']
export const WITHDRAWAL_STATUSES = ['pending', 'processing', 'approved', 'paid', 'rejected']
export const REFERRAL_STATUSES = ['registered', 'activity_pending', 'eligible', 'pending_review', 'approved', 'rejected', 'credited']
export const CAMPAIGN_STATUSES = ['draft', 'active', 'paused', 'archived']

export const leadStatusLabels = {
  submitted: 'Submitted', pending: 'Pending', under_review: 'Under review', approved: 'Approved', rejected: 'Rejected', completed: 'Completed'
}
export const withdrawalStatusLabels = {
  pending: 'Pending', processing: 'Processing', approved: 'Approved', paid: 'Paid', rejected: 'Rejected'
}
export const referralStatusLabels = {
  registered: 'Registered', activity_pending: 'Qualifying activity pending', eligible: 'Eligible', pending_review: 'Pending review', approved: 'Approved', rejected: 'Rejected', credited: 'Credited'
}

export const campaignCategories = ['Finance', 'Insurance', 'Banking', 'Education', 'Telecom', 'Shopping', 'Services', 'Other']

export const notificationTypes = {
  lead_submitted: 'Lead submitted', lead_approved: 'Lead approved', lead_rejected: 'Lead rejected', reward_credit: 'Reward credited', referral_reward: 'Referral reward', withdrawal_update: 'Withdrawal update', campaign: 'Campaign announcement', security: 'Account & security', announcement: 'Announcement', support: 'Support update'
}

export const adminNav = [
  ['Dashboard', '/admin'], ['Campaigns', '/admin/campaigns'], ['Leads', '/admin/leads'], ['Users', '/admin/users'], ['Referrals', '/admin/referrals'], ['Wallet', '/admin/wallet'], ['Withdrawals', '/admin/withdrawals'], ['Notifications', '/admin/notifications'], ['Support', '/admin/support'], ['Settings', '/admin/settings']
]
