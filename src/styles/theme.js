// The saved choice wins; otherwise the system setting. index.html repeats this before first paint.
export const THEME_KEY = 'itera-theme'
export const DARK_QUERY = '(prefers-color-scheme: dark)'

// localStorage can throw (private mode, blocked storage).
export function storedTheme() {
  try {
    const value = localStorage.getItem(THEME_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

export const systemTheme = () => (window.matchMedia?.(DARK_QUERY).matches ? 'dark' : 'light')

export const applyTheme = (theme) => {
  document.documentElement.dataset.theme = theme
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // The choice still applies until the page is closed.
  }
}
