import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import HeroNav from './HeroNav.jsx'
import LabHeader from './LabHeader.jsx'

/** The top bar around every screen. The Landing page has its own bar and keeps its own look. */
export default function AppShell() {
  const home = useLocation().pathname === '/home'

  // On <html>, because the particle renderer and the nav read the colours there. Set while rendering, not
  // in an effect: the nav reads them during its own first render.
  document.documentElement.toggleAttribute('data-lab', !home)
  useEffect(() => () => document.documentElement.removeAttribute('data-lab'), [])

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only rounded-lg bg-surface focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-20 focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      {home ? <HeroNav /> : <LabHeader />}
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  )
}
