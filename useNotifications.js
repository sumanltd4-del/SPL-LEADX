import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

export function useNotifications({ realtime = true } = {}) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(Boolean(user))
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try { setNotifications(await getNotifications(user.id)); setError(null) }
    catch (loadError) { setError(loadError) }
    finally { setLoading(false) }
  }, [user])

  useEffect(() => { refresh() }, [refresh])
  useEffect(() => {
    if (!realtime || !user || !supabase) return undefined
    const channel = supabase.channel(`notifications:${user.id}`).on('postgres_changes', {
      event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}`
    }, ({ new: item }) => setNotifications((current) => [item, ...current])).subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [realtime, user])

  const markRead = async (id) => {
    await markNotificationRead(id)
    setNotifications((current) => current.map((item) => item.id === id ? { ...item, read_at: new Date().toISOString() } : item))
  }
  const markAllRead = async () => {
    await markAllNotificationsRead()
    const now = new Date().toISOString()
    setNotifications((current) => current.map((item) => ({ ...item, read_at: item.read_at || now })))
  }
  return { notifications, unread: notifications.filter((item) => !item.read_at).length, loading, error, refresh, markRead, markAllRead }
}
