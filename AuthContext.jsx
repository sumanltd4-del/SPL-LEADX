import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

const AuthContext = createContext(null)
const genericAuthError = 'Unable to sign in with those credentials. Check your details and try again.'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [admin, setAdmin] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadIdentity = useCallback(async (currentSession) => {
    if (!currentSession?.user || !supabase) {
      setProfile(null)
      setAdmin(null)
      return
    }
    const [{ data: profileData, error: profileError }, { data: adminData, error: adminError }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', currentSession.user.id).maybeSingle(),
      supabase.from('admin_members').select('role, active').eq('user_id', currentSession.user.id).eq('active', true).maybeSingle()
    ])
    if (profileError) throw profileError
    if (adminError && adminError.code !== 'PGRST116') throw adminError
    setProfile(profileData)
    setAdmin(adminData || null)
  }, [])

  const refreshProfile = useCallback(async () => {
    if (!session) return null
    await loadIdentity(session)
  }, [session, loadIdentity])

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false)
      return
    }
    let active = true
    supabase.auth.getSession().then(async ({ data, error }) => {
      if (!active) return
      if (error) console.error(error)
      setSession(data.session || null)
      try { await loadIdentity(data.session) } catch (identityError) { console.error(identityError) }
      if (active) setLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      window.setTimeout(() => loadIdentity(nextSession).catch(console.error).finally(() => setLoading(false)), 0)
    })
    return () => { active = false; listener.subscription.unsubscribe() }
  }, [loadIdentity])

  const signIn = useCallback(async ({ email, password }) => {
    if (!supabase) throw new Error('Supabase is not configured yet.')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error(genericAuthError)
    if (!data.session) throw new Error('Sign-in requires additional verification. Check your email and try again.')
    return data
  }, [])

  const signUp = useCallback(async ({ fullName, email, mobile, password, referralCode }) => {
    if (!supabase) throw new Error('Supabase is not configured yet.')
    const redirectTo = `${window.location.origin}/auth/verified`
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { emailRedirectTo: redirectTo, data: { full_name: fullName.trim(), mobile: mobile.trim(), referral_code: referralCode?.trim().toUpperCase() || null } }
    })
    if (error) {
      if (error.message?.toLowerCase().includes('rate')) throw new Error('Too many attempts. Please wait before trying again.')
      throw new Error('Unable to create the account. Check your information and try again.')
    }
    return data
  }, [])

  const requestPasswordReset = useCallback(async (email) => {
    if (!supabase) throw new Error('Supabase is not configured yet.')
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth/update-password` })
    if (error) throw error
  }, [])

  const updatePassword = useCallback(async (password) => {
    if (!supabase) throw new Error('Supabase is not configured yet.')
    const { error } = await supabase.auth.updateUser({ password })
    if (error) throw error
  }, [])

  const resendVerification = useCallback(async (email) => {
    if (!supabase) throw new Error('Supabase is not configured yet.')
    const { error } = await supabase.auth.resend({ type: 'signup', email, options: { emailRedirectTo: `${window.location.origin}/auth/verified` } })
    if (error) throw error
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }, [])

  const value = useMemo(() => ({
    session, user: session?.user || null, profile, admin, isAdmin: Boolean(admin?.active), loading,
    setupRequired: !isSupabaseConfigured, signIn, signUp, signOut, requestPasswordReset, updatePassword, resendVerification, refreshProfile
  }), [session, profile, admin, loading, signIn, signUp, signOut, requestPasswordReset, updatePassword, resendVerification, refreshProfile])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
