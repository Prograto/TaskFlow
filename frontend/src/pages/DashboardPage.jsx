import { useEffect, useState } from 'react'
import Layout from '../components/layout/Layout'
import StatCard from '../components/dashboard/StatCard'
import { dashboardAPI } from '../api/client'
import { timeAgo } from '../utils/helpers'
import {
  MdAssignment,
  MdAutorenew,
  MdCheckCircleOutline,
  MdGridView,
  MdPerson,
  MdWarningAmber,
} from 'react-icons/md'
import toast from 'react-hot-toast'

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardAPI.stats()
      .then(r => setStats(r.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <Layout title="Dashboard">
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </Layout>
  )

  return (
    <Layout title="Dashboard">
      <div className="space-y-6 max-w-6xl">
        {/* Stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatCard label="Total Tasks" value={stats?.total_tasks ?? 0} Icon={MdGridView} color="indigo" />
          <StatCard label="Completed" value={stats?.completed ?? 0} Icon={MdCheckCircleOutline} color="emerald" />
          <StatCard label="In Progress" value={stats?.in_progress ?? 0} Icon={MdAutorenew} color="blue" />
          <StatCard label="To Do" value={stats?.todo ?? 0} Icon={MdAssignment} color="slate" />
          <StatCard label="Overdue" value={stats?.overdue ?? 0} Icon={MdWarningAmber} color="red" />
          <StatCard label="My Tasks" value={stats?.my_tasks ?? 0} Icon={MdPerson} color="amber" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Project overview */}
          <div className="lg:col-span-2 card p-5">
            <h2 className="text-sm font-semibold text-[var(--text)] mb-4">Project Overview</h2>
            {stats?.project_stats?.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">No projects yet.</p>
            ) : (
              <div className="space-y-3">
                {stats?.project_stats?.map(p => {
                  const pct = p.task_count > 0 ? Math.round((p.done_count / p.task_count) * 100) : 0
                  return (
                    <div key={p.id}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm text-[var(--text)]">{p.name}</span>
                        <span className="text-xs text-[var(--muted)]">{p.done_count}/{p.task_count} tasks · {pct}%</span>
                      </div>
                      <div className="h-1.5 bg-[var(--surface-3)] rounded-full overflow-hidden">
                        <div className="h-full bg-[linear-gradient(90deg,var(--accent),var(--accent-2))] rounded-full transition-all" style={{ width: pct + '%' }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="card p-5">
            <h2 className="text-sm font-semibold text-[var(--text)] mb-4">Recent Activity</h2>
            <div className="space-y-3">
              {stats?.recent_activity?.length === 0 && (
                <p className="text-xs text-[var(--muted)]">No activity yet.</p>
              )}
              {stats?.recent_activity?.map((log, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] mt-1 flex-shrink-0" />
                    {i < stats.recent_activity.length - 1 && <div className="w-px flex-1 bg-[var(--border)] mt-1" />}
                  </div>
                  <div className="pb-3 min-w-0">
                    <p className="text-xs text-[var(--muted)] leading-snug">{log.action}</p>
                    <p className="text-[10px] text-[var(--muted-2)] mt-0.5">{log.user_name} · {timeAgo(log.timestamp)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}
