import { useEffect } from 'react'
import { supabase } from '../lib/supabase'

export function useRealtimeSupport(conversationId, onMessage) {
  useEffect(() => {
    if (!conversationId || !supabase) return undefined
    const channel = supabase.channel(`support:${conversationId}`).on('postgres_changes', {
      event: 'INSERT', schema: 'public', table: 'support_messages', filter: `conversation_id=eq.${conversationId}`
    }, ({ new: message }) => onMessage(message)).subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [conversationId, onMessage])
}
