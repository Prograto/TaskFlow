import { create } from 'zustand'
import { authAPI, BASE_URL } from '../api/client'

function getAuthErrorMessage(err, fallbackMessage) {
  const detail = err.response?.data?.detail

  if (typeof detail === 'string' && detail.trim()) {
    return detail
  }

  if (Array.isArray(detail) && detail.length > 0) {
    return detail
      .map((item) => item?.msg || item?.message)
      .filter(Boolean)
      .join(', ') || fallbackMessage
  }

  if (err.response?.data?.message) {
    return err.response.data.message
  }

  if (!err.response || err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
    return `Cannot reach the backend at ${BASE_URL}. Make sure it is running.`
  }

  return err.message || fallbackMessage
}

const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  isAuthenticated: !!localStorage.getItem('access_token'),
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const { data } = await authAPI.login({ email, password })
      localStorage.setItem('access_token', data.access_token)
      localStorage.setItem('refresh_token', data.refresh_token)
      localStorage.setItem('user', JSON.stringify(data.user))
      set({ user: data.user, isAuthenticated: true, loading: false })
      return data
    } catch (err) {
      const msg = getAuthErrorMessage(err, 'Login failed')
      set({ error: msg, loading: false })
      throw new Error(msg)
    }
  },

  signup: async (name, email, password, role = 'member') => {
    set({ loading: true, error: null })
    try {
      const { data } = await authAPI.signup({ name, email, password, role })
      localStorage.setItem('access_token', data.access_token)
      localStorage.setItem('refresh_token', data.refresh_token)
      localStorage.setItem('user', JSON.stringify(data.user))
      set({ user: data.user, isAuthenticated: true, loading: false })
      return data
    } catch (err) {
      const msg = getAuthErrorMessage(err, 'Signup failed')
      set({ error: msg, loading: false })
      throw new Error(msg)
    }
  },

  logout: () => {
    localStorage.clear()
    set({ user: null, isAuthenticated: false })
  },

  clearError: () => set({ error: null }),
}))

export default useAuthStore
