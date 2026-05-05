import { useState } from 'react'
import Layout from '../components/layout/Layout'
import useAuthStore from '../store/authStore'
import { getInitials } from '../utils/helpers'
import ThemeSwitcher from '../components/common/ThemeSwitcher'
import { MdPalette, MdPerson, MdNotifications, MdSecurity, MdLogout } from 'react-icons/md'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const { user, logout } = useAuthStore()
  const [section, setSection] = useState('profile')

  const sections = [
    ['profile', 'Profile', MdPerson],
    ['appearance', 'Appearance', MdPalette],
    ['security', 'Security', MdSecurity],
    ['notifications', 'Notifications', MdNotifications],
  ]

  return (
    <Layout title="Settings">
      <div className="max-w-3xl">
        <div className="grid grid-cols-4 gap-4">
          {/* Sidebar nav */}
          <div className="card p-3 space-y-0.5 h-fit">
            {sections.map(([k, label, Icon]) => (
              <button key={k} onClick={() => setSection(k)} className={"w-full text-left sidebar-item " + (section === k ? 'sidebar-item-active' : '')}>
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
            <div className="pt-2 border-t border-[var(--border)] mt-2">
              <button onClick={logout} className="w-full text-left sidebar-item text-rose-400 hover:text-rose-300 hover:bg-rose-500/10">
                <MdLogout className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="col-span-3">
            {section === 'profile' && (
              <div className="card p-5 space-y-5">
                <h2 className="text-sm font-semibold text-[var(--text)]">Profile</h2>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-[linear-gradient(135deg,var(--accent),var(--accent-2))] border border-white/10 flex items-center justify-center text-xl font-bold text-white shadow-lg shadow-black/20">
                    {getInitials(user?.name)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[var(--text)]">{user?.name}</p>
                    <p className="text-xs text-[var(--muted)]">{user?.email}</p>
                    <span className="inline-flex items-center mt-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[var(--accent-soft)] text-[var(--text)] border border-[var(--border)] capitalize">{user?.role}</span>
                  </div>
                </div>
                <div className="space-y-3 pt-2 border-t border-[var(--border)]">
                  <div><label className="label">Display Name</label><input className="input" defaultValue={user?.name} /></div>
                  <div><label className="label">Email</label><input className="input" type="email" defaultValue={user?.email} /></div>
                  <button onClick={() => toast.success('Profile updated (demo)')} className="btn-primary">Save Changes</button>
                </div>
              </div>
            )}
            {section === 'appearance' && (
              <div className="card p-5 space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-sm font-semibold text-[var(--text)]">Appearance</h2>
                    <p className="text-xs text-[var(--muted)] mt-1">Pick a theme that matches your working style.</p>
                  </div>
                  <span className="surface-title">Theme</span>
                </div>
                <ThemeSwitcher variant="full" />
              </div>
            )}
            {section === 'security' && (
              <div className="card p-5 space-y-4">
                <h2 className="text-sm font-semibold text-[var(--text)]">Security</h2>
                <div className="space-y-3">
                  <div><label className="label">Current Password</label><input className="input" type="password" placeholder="••••••••" /></div>
                  <div><label className="label">New Password</label><input className="input" type="password" placeholder="••••••••" /></div>
                  <div><label className="label">Confirm New Password</label><input className="input" type="password" placeholder="••••••••" /></div>
                  <button onClick={() => toast.success('Password changed (demo)')} className="btn-primary">Update Password</button>
                </div>
              </div>
            )}
            {section === 'notifications' && (
              <div className="card p-5 space-y-4">
                <h2 className="text-sm font-semibold text-[var(--text)]">Notification Preferences</h2>
                {[
                  ['Task assignments','Get notified when a task is assigned to you'],
                  ['Deadline reminders','Get reminded 24h before a task deadline'],
                  ['Status changes','Get notified when task status changes'],
                  ['Critical alerts','Always receive critical overdue alerts'],
                ].map(([title, desc]) => (
                  <div key={title} className="flex items-center justify-between py-3 border-b border-[var(--border)] last:border-0">
                    <div>
                      <p className="text-sm text-[var(--text)]">{title}</p>
                      <p className="text-xs text-[var(--muted)]">{desc}</p>
                    </div>
                    <div className="w-9 h-5 bg-[var(--accent)] rounded-full relative cursor-pointer">
                      <div className="absolute right-0.5 top-0.5 w-4 h-4 bg-white rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}
