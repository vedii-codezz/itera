import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { applyTheme, DARK_QUERY, saveTheme, storedTheme, systemTheme } from '../styles/theme.js'

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => storedTheme() ?? systemTheme())

  useEffect(() => applyTheme(theme), [theme])

  // Follow the system until the user chooses.
  useEffect(() => {
    const media = window.matchMedia?.(DARK_QUERY)
    if (!media) return
    const follow = () => {
      if (!storedTheme()) setTheme(systemTheme())
    }
    media.addEventListener('change', follow)
    return () => media.removeEventListener('change', follow)
  }, [])

  const next = theme === 'dark' ? 'light' : 'dark'
  const Icon = theme === 'dark' ? Sun : Moon

  return (
    <button
      type="button"
      aria-label={`Switch to ${next} theme`}
      onClick={() => {
        saveTheme(next)
        setTheme(next)
      }}
      className="grid size-10 place-items-center rounded-lg border border-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <Icon size={18} aria-hidden="true" />
    </button>
  )
}
