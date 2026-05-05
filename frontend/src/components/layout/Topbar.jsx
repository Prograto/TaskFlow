import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import useAlertStore from '../../store/alertStore'
import useAuthStore from '../../store/authStore'
import ThemeSwitcher from '../common/ThemeSwitcher'
import { timeAgo, alertTypeConfig } from '../../utils/helpers'
import { MdNotifications, MdSearch } from 'react-icons/md'

function NotificationDropdown({ onClose }) {
  const { alerts, markRead, markAllRead, fetchAlerts } = useAlertStore()
  const navigate = useNavigate()

  useEffect(() => { fetchAlerts() }, [])

  const recent = alerts.slice(0, 5)

  return (
    <div className="absolute right-0 top-full mt-2 w-80 card z-50 animate-slide-up overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
        <span className="text-sm font-semibold text-[var(--text)]">Notifications</span>
        <button onClick={markAllRead} className="text-xs text-[var(--accent)] hover:opacity-80 transition-colors">
          Mark all read
        </button>
      </div>
      <div className="max-h-72 overflow-y-auto">
        {recent.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-[var(--muted)]">No notifications</div>
        ) : recent.map((alert) => {
          const cfg = alertTypeConfig[alert.type] || alertTypeConfig.info
          return (
            <div
              key={alert.id}
              onClick={() => { markRead(alert.id); onClose() }}
              className={`flex gap-3 px-4 py-3 border-b border-[var(--border)] cursor-pointer transition-colors hover:bg-[var(--surface-3)] ${!alert.is_read ? 'bg-[var(--surface-2)]' : ''}`}
            >
              <cfg.Icon className={`mt-0.5 h-4 w-4 flex-shrink-0 ${cfg.className}`} />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-[var(--text)] leading-relaxed">{alert.message}</p>
                <p className="text-[10px] text-[var(--muted)] mt-1">{timeAgo(alert.created_at)}</p>
              </div>
              {!alert.is_read && <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] mt-1.5 flex-shrink-0" />}
            </div>
          )
        })}
      </div>
      <button
        onClick={() => { navigate('/alerts'); onClose() }}
        className="w-full px-4 py-3 text-xs text-center text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-3)] transition-colors border-t border-[var(--border)]"
      >
        View all alerts →
      </button>
    </div>
  )
}

export default function Topbar({ title }) {
  const { unreadCount, fetchUnreadCount } = useAlertStore()
  const { user } = useAuthStore()
  const [showDropdown, setShowDropdown] = useState(false)
  const [search, setSearch] = useState('')
  const dropdownRef = useRef(null)

  useEffect(() => { fetchUnreadCount() }, [])

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <header className="fixed top-0 right-0 left-56 h-14 bg-[var(--bg)]/88 backdrop-blur-xl border-b border-[var(--border)] flex items-center px-6 gap-4 z-30">
      <div className="flex items-center gap-3 flex-shrink-0">
        <div className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] shadow-[0_0_0_4px_var(--accent-soft)]" />
        <div>
          <p className="text-[10px] uppercase tracking-[0.28em] text-[var(--muted)]">Workspace</p>
          <h1 className="text-sm font-semibold text-[var(--text)] leading-none">{title}</h1>
        </div>
      </div>

      {/* Search */}
      <div className="flex-1 max-w-sm relative">
        <MdSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tasks, projects, people..."
          className="input pl-9 py-2 text-xs"
        />
      </div>

      <ThemeSwitcher variant="compact" className="hidden lg:flex ml-auto" />

      <div className="flex items-center gap-2">
        {/* Notification bell */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="relative w-10 h-10 flex items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-all"
          >
            <MdNotifications className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-[var(--accent)] text-white text-[9px] font-bold rounded-full flex items-center justify-center px-1 shadow-lg shadow-black/20">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>
          {showDropdown && <NotificationDropdown onClose={() => setShowDropdown(false)} />}
        </div>

        {/* Divider */}
        <div className="w-px h-6 bg-[var(--border)]" />

        {/* Profile */}
        <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5">
          <div className="w-8 h-8 rounded-full bg-[linear-gradient(135deg,var(--accent),var(--accent-2))] border border-white/10 flex items-center justify-center text-xs font-semibold text-white shadow-lg shadow-black/15">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <span className="text-xs text-[var(--muted)] hidden md:block">{user?.name}</span>
        </div>
      </div>
    </header>
  )
}
