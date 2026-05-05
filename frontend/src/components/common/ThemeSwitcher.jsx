import useThemeStore from '../../store/themeStore'
import { themeModes } from '../../utils/theme'

export default function ThemeSwitcher({ variant = 'compact', className = '' }) {
  const { theme, setTheme } = useThemeStore()

  const isCompact = variant === 'compact'

  return (
    <div className={isCompact ? `flex items-center gap-2 ${className}` : `grid gap-3 md:grid-cols-3 ${className}`}>
      {themeModes.map(({ id, label, description, Icon }) => {
        const active = theme === id

        return (
          <button
            key={id}
            type="button"
            onClick={() => setTheme(id)}
            className={isCompact ? `theme-chip ${active ? 'theme-chip-active' : ''}` : `theme-card ${active ? 'theme-card-active' : ''}`}
          >
            <Icon className="h-4 w-4 flex-shrink-0" />
            <div className="min-w-0 text-left">
              <div className="text-sm font-semibold leading-tight">{label}</div>
              {!isCompact && <div className="text-[11px] leading-snug text-[var(--muted)]">{description}</div>}
            </div>
          </button>
        )
      })}
    </div>
  )
}
