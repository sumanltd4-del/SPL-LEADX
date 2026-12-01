import { requireSupabase } from '../lib/supabase'

function assert(data, error) {
  if (error) throw error
  return data
}

function cleanSearch(value = '') {
  return value.replace(/[,%()]/g, ' ').trim().slice(0, 80)
}

export async function getPublicSettings() {
  const db = requireSupabase()
  const { data, error } = await db.from('public_settings').select('*').maybeSingle()
  return assert(data || {}, error)
}

export async function getDashboard(userId) {
  const db = requireSupabase()
  const [wallet, leads, referrals, featured, campaigns] = await Promise.all([
    db.from('wallet_summaries').select('*').eq('user_id', userId).maybeSingle(),
    db.from('leads').select('id,status,reward_amount').eq('user_id', userId),
    db.from('referrals').select('id,status').eq('referrer_id', userId),
    db.from('campaigns').select('*').eq('status', 'active').eq('is_live', true).eq('is_visible', true).eq('is_featured', true).order('priority', { ascending: false }).limit(1),
    db.from('campaigns').select('*').eq('status', 'active').eq('is_live', true).eq('is_visible', true).order('priority', { ascending: false }).limit(6)
  ])
  ;[wallet, leads, referrals, featured, campaigns].forEach((result) => { if (result.error) throw result.error })
  const leadRows = leads.data || []
  return {
    wallet: wallet.data || { available_balance: 0, pending_balance: 0, total_earned: 0 },
    stats: {
      total: leadRows.length,
      approved: leadRows.filter((lead) => ['approved', 'completed'].includes(lead.status)).length,
      pending: leadRows.filter((lead) => ['submitted', 'pending', 'under_review'].includes(lead.status)).length,
      rejected: leadRows.filter((lead) => lead.status === 'rejected').length,
      referrals: referrals.data?.length || 0
    },
    featured: featured.data?.[0] || null,
    campaigns: campaigns.data || []
  }
}

export async function getCampaigns({ search = '', category = 'all', filter = 'all', limit = 100 } = {}) {
  const db = requireSupabase()
  let query = db.from('campaigns').select('*').eq('status', 'active').eq('is_live', true).eq('is_visible', true).limit(limit)
  const term = cleanSearch(search)
  if (term) query = query.or(`title.ilike.%${term}%,brand.ilike.%${term}%,category.ilike.%${term}%`)
  if (category !== 'all') query = query.eq('category', category)
  if (filter === 'featured') query = query.eq('is_featured', true)
  if (filter === 'new') query = query.eq('is_new', true)
  query = filter === 'reward' ? query.order('reward_amount', { ascending: false }) : query.order('priority', { ascending: false }).order('created_at', { ascending: false })
  const { data, error } = await query
  return assert(data || [], error)
}

export async function getCampaign(id) {
  const db = requireSupabase()
  const { data, error } = await db.from('campaigns').select('*, campaign_rules(*), campaign_actions(*)').eq('id', id).maybeSingle()
  return assert(data, error)
}

export async function submitLead(campaignId, details, idempotencyKey) {
  const db = requireSupabase()
  const { data, error } = await db.rpc('submit_lead', {
    p_campaign_id: campaignId,
    p_customer_name: details.customer_name || null,
    p_customer_mobile: details.customer_mobile || null,
    p_customer_email: details.customer_email || null,
    p_idempotency_key: idempotencyKey
  })
  return assert(data, error)
}

export async function getMyLeads(userId, status = 'all') {
  const db = requireSupabase()
  let query = db.from('leads').select('*, campaigns(id,title,brand,logo_url,reward_amount,category)').eq('user_id', userId).order('submitted_at', { ascending: false })
  if (status !== 'all') query = query.eq('status', status)
  const { data, error } = await query
  return assert(data || [], error)
}

export async function getLead(id) {
  const db = requireSupabase()
  const [leadResult, historyResult] = await Promise.all([
    db.from('leads').select('*, campaigns(id,title,brand,logo_url,reward_amount,category,short_description)').eq('id', id).maybeSingle(),
    db.from('lead_status_history').select('*').eq('lead_id', id).order('created_at')
  ])
  if (leadResult.error) throw leadResult.error
  if (historyResult.error) throw historyResult.error
  return { ...leadResult.data, history: historyResult.data || [] }
}

export async function getWallet(userId) {
  const db = requireSupabase()
  const [summary, transactions] = await Promise.all([
    db.from('wallet_summaries').select('*').eq('user_id', userId).maybeSingle(),
    db.from('wallet_transactions').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(100)
  ])
  if (summary.error) throw summary.error
  if (transactions.error) throw transactions.error
  return { summary: summary.data || { available_balance: 0, pending_balance: 0, total_earned: 0 }, transactions: transactions.data || [] }
}

export async function getPaymentAccounts(userId) {
  const db = requireSupabase()
  const { data, error } = await db.from('payment_accounts_safe').select('*').eq('user_id', userId).eq('is_active', true).order('created_at', { ascending: false })
  return assert(data || [], error)
}

export async function saveBankAccount(values) {
  const db = requireSupabase()
  const { data, error } = await db.rpc('save_payment_account', {
    p_account_type: 'bank', p_holder_name: values.account_holder_name, p_bank_name: values.bank_name,
    p_account_number: values.account_number, p_ifsc: values.ifsc, p_branch_name: values.branch_name || null, p_upi_id: null
  })
  return assert(data, error)
}

export async function saveUpiAccount(values) {
  const db = requireSupabase()
  const { data, error } = await db.rpc('save_payment_account', {
    p_account_type: 'upi', p_holder_name: values.account_holder_name, p_bank_name: null,
    p_account_number: null, p_ifsc: null, p_branch_name: null, p_upi_id: values.upi_id
  })
  return assert(data, error)
}

export async function deactivatePaymentAccount(id) {
  const db = requireSupabase()
  const { data, error } = await db.rpc('deactivate_payment_account', { p_account_id: id })
  return assert(data, error)
}

export async function getWithdrawals(userId) {
  const db = requireSupabase()
  const { data, error } = await db.from('withdrawal_requests').select('*, withdrawal_status_history(*)').eq('user_id', userId).order('created_at', { ascending: false })
  return assert(data || [], error)
}

export async function requestWithdrawal(values, idempotencyKey) {
  const db = requireSupabase()
  const { data, error } = await db.rpc('request_withdrawal', {
    p_amount: values.amount, p_method: values.method, p_payment_account_id: values.payment_account_id, p_idempotency_key: idempotencyKey
  })
  return assert(data, error)
}

export async function getReferralSummary(userId) {
  const db = requireSupabase()
  const [referrals, rewards, settings] = await Promise.all([
    db.from('user_referrals_view').select('*').eq('referrer_id', userId).order('created_at', { ascending: false }),
    db.from('referral_rewards').select('*').eq('referrer_id', userId).order('created_at', { ascending: false }),
    db.from('public_settings').select('referral_reward,referral_qualification').maybeSingle()
  ])
  ;[referrals, rewards, settings].forEach((result) => { if (result.error) throw result.error })
  return { referrals: referrals.data || [], rewards: rewards.data || [], settings: settings.data || {} }
}

export async function getNotifications(userId) {
  const db = requireSupabase()
  const { data, error } = await db.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(100)
  return assert(data || [], error)
}

export async function markNotificationRead(id) {
  const db = requireSupabase()
  const { error } = await db.from('notifications').update({ read_at: new Date().toISOString() }).eq('id', id).is('read_at', null)
  if (error) throw error
}

export async function markAllNotificationsRead() {
  const db = requireSupabase()
  const { error } = await db.rpc('mark_all_notifications_read')
  if (error) throw error
}

export async function updateProfile(values) {
  const db = requireSupabase()
  const { data, error } = await db.rpc('update_own_profile', { p_full_name: values.full_name, p_mobile: values.mobile })
  return assert(data, error)
}

export async function getFaqs(category) {
  const db = requireSupabase()
  let query = db.from('faq_items').select('*').eq('is_published', true).order('sort_order')
  if (category && category !== 'all') query = query.eq('category', category)
  const { data, error } = await query
  return assert(data || [], error)
}

export async function getLegalDocument(slug) {
  const db = requireSupabase()
  const { data, error } = await db.from('legal_documents').select('*').eq('slug', slug).eq('is_published', true).maybeSingle()
  return assert(data, error)
}

export async function getSupportConversation(userId) {
  const db = requireSupabase()
  const { data: conversation, error: conversationError } = await db.from('support_conversations').select('*').eq('user_id', userId).neq('status', 'closed').order('created_at', { ascending: false }).limit(1).maybeSingle()
  if (conversationError) throw conversationError
  if (!conversation) return { conversation: null, messages: [] }
  const { data: messages, error } = await db.from('support_messages').select('*').eq('conversation_id', conversation.id).order('created_at')
  return { conversation, messages: assert(messages || [], error) }
}

export async function createSupportConversation(subject) {
  const db = requireSupabase()
  const { data, error } = await db.rpc('open_support_conversation', { p_subject: subject })
  return assert(data, error)
}

export async function sendSupportMessage(conversationId, body) {
  const db = requireSupabase()
  const { data, error } = await db.rpc('send_support_message', { p_conversation_id: conversationId, p_body: body })
  return assert(data, error)
}

export async function markSupportRead(conversationId) {
  const db = requireSupabase()
  const { error } = await db.rpc('mark_support_messages_read', { p_conversation_id: conversationId })
  if (error) throw error
}

// Admin data and operations. Database functions repeat every permission check server-side.
export async function getAdminDashboard() {
  const db = requireSupabase()
  const { data, error } = await db.rpc('admin_dashboard_metrics')
  return assert(data || {}, error)
}

export async function getAdminCampaigns() {
  const db = requireSupabase()
  const { data, error } = await db.from('campaigns').select('*').order('created_at', { ascending: false })
  return assert(data || [], error)
}

export async function uploadCampaignAsset(file, kind = 'asset') {
  const db = requireSupabase()
  if (!file?.type?.startsWith('image/')) throw new Error('Select a valid image file.')
  if (file.size > 5 * 1024 * 1024) throw new Error('Image files must be 5 MB or smaller.')
  const extension = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg'
  const path = `${kind}/${crypto.randomUUID()}.${extension}`
  const { error } = await db.storage.from('campaign-assets').upload(path, file, { cacheControl: '3600', upsert: false })
  if (error) throw error
  return db.storage.from('campaign-assets').getPublicUrl(path).data.publicUrl
}

export async function adminSaveCampaign(values) {
  const db = requireSupabase()
  const { data, error } = await db.rpc('admin_save_campaign', { p_campaign: values })
  return assert(data, error)
}

export async function adminSetCampaignState(id, action) {
  const db = requireSupabase()
  const { data, error } = await db.rpc('admin_set_campaign_state', { p_campaign_id: id, p_action: action })
  return assert(data, error)
}

export async function getAdminLeads(status = 'all') {
  const db = requireSupabase()
  let query = db.from('admin_leads_view').select('*').order('submitted_at', { ascending: false })
  if (status !== 'all') query = query.eq('status', status)
  const { data, error } = await query
  return assert(data || [], error)
}

export async function adminReviewLead(id, decision, reason = '') {
  const db = requireSupabase()
  const functionName = decision === 'approved' ? 'admin_approve_lead' : 'admin_reject_lead'
  const params = decision === 'approved' ? { p_lead_id: id, p_note: reason || null } : { p_lead_id: id, p_reason: reason }
  const { data, error } = await db.rpc(functionName, params)
  return assert(data, error)
}

export async function adminSetLeadStatus(id, status, note = '') {
  const db = requireSupabase()
  const { data, error } = await db.rpc('admin_set_lead_status', { p_lead_id: id, p_status: status, p_note: note || null })
  return assert(data, error)
}

export async function getAdminUsers() {
  const db = requireSupabase()
  const { data, error } = await db.from('admin_users_view').select('*').order('created_at', { ascending: false })
  return assert(data || [], error)
}

export async function adminSetUserStatus(id, status, reason) {
  const db = requireSupabase()
  const { data, error } = await db.rpc('admin_set_user_status', { p_user_id: id, p_status: status, p_reason: reason })
  return assert(data, error)
}

export async function getAdminReferrals() {
  const db = requireSupabase()
  const { data, error } = await db.from('admin_referrals_view').select('*').order('created_at', { ascending: false })
  return assert(data || [], error)
}

export async function adminReviewReferral(id, decision, reason = '') {
  const db = requireSupabase()
  const functionName = decision === 'approved' ? 'admin_approve_referral_reward' : 'admin_reject_referral_reward'
  const { data, error } = await db.rpc(functionName, { p_referral_id: id, ...(decision === 'rejected' ? { p_reason: reason } : {}) })
  return assert(data, error)
}

export async function getAdminWallets() {
  const db = requireSupabase()
  const { data, error } = await db.from('admin_wallets_view').select('*').order('full_name')
  return assert(data || [], error)
}

export async function adminAdjustWallet(userId, amount, reason) {
  const db = requireSupabase()
  const { data, error } = await db.rpc('admin_adjust_wallet', { p_user_id: userId, p_amount: amount, p_reason: reason })
  return assert(data, error)
}

export async function getAdminWithdrawals(status = 'all') {
  const db = requireSupabase()
  let query = db.from('admin_withdrawals_view').select('*').order('created_at', { ascending: false })
  if (status !== 'all') query = query.eq('status', status)
  const { data, error } = await query
  return assert(data || [], error)
}

export async function adminUpdateWithdrawal(id, status, details = {}) {
  const db = requireSupabase()
  const { data, error } = await db.rpc('admin_update_withdrawal', {
    p_withdrawal_id: id, p_status: status, p_reference_id: details.reference_id || null, p_note: details.note || null
  })
  return assert(data, error)
}

export async function adminSendNotification(values) {
  const db = requireSupabase()
  const { data, error } = await db.rpc('admin_send_notification', {
    p_title: values.title, p_body: values.body, p_type: values.type, p_target_user_ids: values.target_user_ids?.length ? values.target_user_ids : null,
    p_action_url: values.action_url || null, p_idempotency_key: values.idempotency_key
  })
  return assert(data, error)
}

export async function getAdminNotificationHistory() {
  const db = requireSupabase()
  const { data, error } = await db.from('notification_batches').select('*').order('created_at', { ascending: false }).limit(100)
  return assert(data || [], error)
}

export async function getAdminSupport() {
  const db = requireSupabase()
  const { data, error } = await db.from('admin_support_view').select('*').order('updated_at', { ascending: false })
  return assert(data || [], error)
}

export async function getAdminConversation(id) {
  const db = requireSupabase()
  const { error: readError } = await db.rpc('admin_mark_support_read', { p_conversation_id: id })
  if (readError) throw readError
  const { data, error } = await db.from('support_messages').select('*').eq('conversation_id', id).order('created_at')
  return assert(data || [], error)
}

export async function adminSendSupportMessage(conversationId, body) {
  const db = requireSupabase()
  const { data, error } = await db.rpc('admin_send_support_message', { p_conversation_id: conversationId, p_body: body })
  return assert(data, error)
}

export async function adminUpdateSupportStatus(conversationId, status) {
  const db = requireSupabase()
  const { data, error } = await db.rpc('admin_update_support_status', { p_conversation_id: conversationId, p_status: status })
  return assert(data, error)
}

export async function getAdminSettings() {
  const db = requireSupabase()
  const { data, error } = await db.from('admin_settings').select('*').eq('id', 1).maybeSingle()
  return assert(data || {}, error)
}

export async function adminUpdateSettings(values) {
  const db = requireSupabase()
  const { data, error } = await db.rpc('admin_update_settings', { p_settings: values })
  return assert(data, error)
}

export async function getAdminFaqs() {
  const db = requireSupabase()
  const { data, error } = await db.from('faq_items').select('*').order('category').order('sort_order')
  return assert(data || [], error)
}

export async function adminSaveFaq(values) {
  const db = requireSupabase()
  const { data, error } = await db.rpc('admin_save_faq', { p_faq: values })
  return assert(data, error)
}

export async function getAdminLegalDocuments() {
  const db = requireSupabase()
  const { data, error } = await db.from('legal_documents').select('*').order('slug')
  return assert(data || [], error)
}

export async function adminSaveLegalDocument(values) {
  const db = requireSupabase()
  const { data, error } = await db.rpc('admin_save_legal_document', { p_document: values })
  return assert(data, error)
}
