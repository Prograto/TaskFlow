import { create } from 'zustand'
import { alertsAPI } from '../api/client'

const useAlertStore = create((set, get) => ({
  alerts: [],
  unreadCount: 0,
  loading: false,

  fetchAlerts: async (filter) => {
    set({ loading: true })
    try {
      const { data } = await alertsAPI.list(filter)
      set({ alerts: data, loading: false })
    } catch {
      set({ loading: false })
    }
  },

  fetchUnreadCount: async () => {
    try {
      const { data } = await alertsAPI.unreadCount()
      set({ unreadCount: data.count })
    } catch {}
  },

  markRead: async (id) => {
    try {
      await alertsAPI.markRead(id)
      set((s) => ({
        alerts: s.alerts.map((a) => a.id === id ? { ...a, is_read: true } : a),
        unreadCount: Math.max(0, s.unreadCount - 1),
      }))
    } catch {}
  },

  markAllRead: async () => {
    try {
      await alertsAPI.markAllRead()
      set((s) => ({
        alerts: s.alerts.map((a) => ({ ...a, is_read: true })),
        unreadCount: 0,
      }))
    } catch {}
  },

  addAlert: (alert) => {
    set((s) => ({
      alerts: [alert, ...s.alerts],
      unreadCount: s.unreadCount + 1,
    }))
  },
}))

export default useAlertStore
