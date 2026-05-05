import { useEffect, useState } from 'react'
import Layout from '../components/layout/Layout'
import useAlertStore from '../store/alertStore'
import { timeAgo, alertTypeConfig } from '../utils/helpers'
import { MdNotifications, MdDoneAll } from 'react-icons/md'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'critical', label: 'Critical' },
]

export default function AlertsPage() {
  const { alerts, loading, fetchAlerts, markRead, markAllRead } = useAlertStore()
  const [filter, setFilter] = useState('all')

  useEffect(() => { fetchAlerts(filter === 'all' ? undefined : filter) }, [filter])

  return (
    <Layout title="Alerts">
      <div className="max-w-3xl">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex bg-[var(--surface-2)] border border-[var(--border)] rounded-xl p-0.5">
            {FILTERS.map(f => (
              <button key={f.key} onClick={() => setFilter(f.key)} className={"px-3 py-1.5 rounded-md text-xs font-medium transition-colors " + (filter === f.key ? 'bg-[var(--surface-3)] text-[var(--text)]' : 'text-[var(--muted)] hover:text-[var(--text)]')}>
                {f.label}
              </button>
            ))}
          </div>
          <button onClick={markAllRead} className="inline-flex items-center gap-1.5 text-xs text-[var(--accent)] hover:opacity-80 transition-colors">
            <MdDoneAll className="h-4 w-4" />
            Mark all read
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-48"><div className="w-6 h-6 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" /></div>
        ) : alerts.length === 0 ? (
          <div className="card p-12 text-center">
            <MdNotifications className="mx-auto mb-3 h-10 w-10 text-[var(--accent)]" />
            <p className="text-sm text-[var(--text)]">No alerts</p>
            <p className="text-xs text-[var(--muted)] mt-1">You're all caught up!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {alerts.map(alert => {
              const cfg = alertTypeConfig[alert.type] || alertTypeConfig.info
              return (
                <div key={alert.id} onClick={() => !alert.is_read && markRead(alert.id)}
                  className={"card p-4 flex gap-3 cursor-pointer transition-all hover:border-[var(--accent-soft)] " + (!alert.is_read ? 'bg-[var(--surface-2)]' : '')}>
                  <div className={"w-9 h-9 rounded-2xl border flex items-center justify-center flex-shrink-0 " + cfg.bg}>
                    <cfg.Icon className={"h-4 w-4 " + cfg.className} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[var(--text)] leading-snug">{alert.message}</p>
                    <p className="text-[10px] text-[var(--muted)] mt-1">{timeAgo(alert.created_at)}</p>
                  </div>
                  <div className="flex items-start gap-2 flex-shrink-0">
                    <span className={"text-[10px] font-medium px-1.5 py-0.5 rounded-full capitalize border " + cfg.bg + " " + cfg.className}>{alert.type}</span>
                    {!alert.is_read && <div className="w-2 h-2 rounded-full bg-[var(--accent)] mt-1" />}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </Layout>
  )
}
