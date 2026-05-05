import { createElement, useEffect, useRef } from 'react'
import useAuthStore from '../store/authStore'
import useAlertStore from '../store/alertStore'
import toast from 'react-hot-toast'
import { MdNotifications, MdTaskAlt } from 'react-icons/md'

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://127.0.0.1:8000'

export function useWebSocket() {
  const { user, isAuthenticated } = useAuthStore()
  const { addAlert, fetchUnreadCount } = useAlertStore()
  const wsRef = useRef(null)
  const pingRef = useRef(null)

  useEffect(() => {
    if (!isAuthenticated || !user?.id) return

    const token = localStorage.getItem('access_token')
    const url = `${WS_URL}/ws/${user.id}?token=${token}`

    const connect = () => {
      try {
        wsRef.current = new WebSocket(url)

        wsRef.current.onopen = () => {
          console.log('WebSocket connected')
          pingRef.current = setInterval(() => {
            if (wsRef.current?.readyState === WebSocket.OPEN) {
              wsRef.current.send('ping')
            }
          }, 30000)
        }

        wsRef.current.onmessage = (event) => {
          if (event.data === 'pong') return
          try {
            const msg = JSON.parse(event.data)
            if (msg.type === 'alert' || msg.type === 'status_change') {
              fetchUnreadCount()
              toast(msg.message, {
                icon: msg.type === 'alert'
                  ? createElement(MdNotifications, { className: 'h-4 w-4' })
                  : createElement(MdTaskAlt, { className: 'h-4 w-4' }),
                style: {
                  background: 'var(--surface-2)',
                  color: 'var(--text)',
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                },
              })
            }
          } catch {}
        }

        wsRef.current.onclose = () => {
          clearInterval(pingRef.current)
          // Reconnect after 5s
          setTimeout(connect, 5000)
        }

        wsRef.current.onerror = () => {
          wsRef.current?.close()
        }
      } catch (err) {
        console.warn('WebSocket connection failed:', err)
      }
    }

    connect()

    return () => {
      clearInterval(pingRef.current)
      wsRef.current?.close()
    }
  }, [isAuthenticated, user?.id])

  return wsRef.current
}
