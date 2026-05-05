import { NavLink } from 'react-router-dom'
import useAuthStore from '../../store/authStore'
import { getInitials } from '../../utils/helpers'
import useThemeStore from '../../store/themeStore'
import { themeModes } from '../../utils/theme'
import {
  MdDashboard,
  MdFolder,
  MdTaskAlt,
  MdNotifications,
  MdSettings,
  MdLogout,
  MdPalette,
} from 'react-icons/md'

const navItems = [
  { to: '/dashboard', icon: MdDashboard, label: 'Dashboard' },
  { to: '/projects', icon: MdFolder, label: 'Projects' },
  { to: '/tasks', icon: MdTaskAlt, label: 'Tasks' },
  { to: '/alerts', icon: MdNotifications, label: 'Alerts' },
  { to: '/settings', icon: MdSettings, label: 'Settings' },
]

export default function Sidebar() {
  const { user, logout } = useAuthStore()
  const { theme } = useThemeStore()
  const currentTheme = themeModes.find(({ id }) => id === theme) || themeModes[0]

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-56 bg-[var(--sidebar)] border-r border-[var(--border)] flex flex-col z-40">
      {/* Logo */}
      <div className="px-4 py-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl overflow-hidden border border-white/10 bg-white/90 shadow-lg shadow-black/20">
            <img src="/logo.png" alt="TaskFlow logo" className="h-full w-full object-cover" />
          </div>
          <div>
            <div className="text-sm font-semibold text-[var(--text)]">TaskFlow</div>
            <div className="text-[10px] text-[var(--muted)]">Command center</div>
          </div>
        </div>
        <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.24em] text-[var(--muted)]">
          <MdPalette className="h-3.5 w-3.5" />
          {currentTheme.label}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-3 space-y-1 overflow-y-auto">
        <div className="px-3 mb-2">
          <span className="surface-title">Workspace</span>
        </div>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={({ isActive }) => isActive ? 'sidebar-item sidebar-item-active' : 'sidebar-item'}>
            <Icon className="h-4 w-4 flex-shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="px-3 py-3 border-t border-[var(--border)]">
        <div className="card p-3 rounded-2xl">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[linear-gradient(135deg,var(--accent),var(--accent-2))] flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">
              {getInitials(user?.name)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-[var(--text)] truncate">{user?.name}</div>
              <div className="text-[10px] text-[var(--muted)] capitalize">{user?.role}</div>
            </div>
            <button onClick={logout} className="btn-ghost h-8 w-8 rounded-full p-0" aria-label="Log out">
              <MdLogout className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  )
}
