import { create } from 'zustand'

const STORAGE_KEY = 'taskflow-theme'
const AVAILABLE_THEMES = ['graphite', 'tide', 'ember']
const DEFAULT_THEME = 'graphite'

const getStoredTheme = () => {
  if (typeof window === 'undefined') return DEFAULT_THEME

  const storedTheme = window.localStorage.getItem(STORAGE_KEY)
  return AVAILABLE_THEMES.includes(storedTheme) ? storedTheme : DEFAULT_THEME
}

const useThemeStore = create((set, get) => ({
  theme: getStoredTheme(),
  setTheme: (theme) => {
    const nextTheme = AVAILABLE_THEMES.includes(theme) ? theme : DEFAULT_THEME
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, nextTheme)
    }
    set({ theme: nextTheme })
  },
  cycleTheme: () => {
    const currentIndex = AVAILABLE_THEMES.indexOf(get().theme)
    const nextTheme = AVAILABLE_THEMES[(currentIndex + 1) % AVAILABLE_THEMES.length]
    get().setTheme(nextTheme)
  },
}))

export default useThemeStore
