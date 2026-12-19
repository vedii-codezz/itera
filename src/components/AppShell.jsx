import { Menu, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import ThemeToggle from './ThemeToggle.jsx'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'
const links = [
  ['/visualizer', 'Visualizer'],
  ['/input', 'Input Studio'],
  ['/race', 'Race Mode'],
  ['/library', 'Library'],
]

/** The top bar around every screen. Below `sm` the links sit behind a menu button. */
export default function AppShell() {
  const [open, setOpen] = useState(false)
  const menuButton = useRef(null)
  const close = () => setOpen(false)
  const Icon = open ? X : Menu

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className={`sr-only rounded-lg bg-bg focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-20 focus:px-4 focus:py-2 ${focusRing}`}
      >
        Skip to content
      </a>
      <header
        onKeyDown={(event) => {
          if (event.key !== 'Escape' || !open) return
          close()
          menuButton.current.focus()
        }}
        className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-border bg-bg px-4 py-3"
      >
        <Link to="/" onClick={close} className={`font-semibold tracking-widest ${focusRing}`}>
          ITERA
        </Link>
        <button
          type="button"
          ref={menuButton}
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen(!open)}
          className={`ml-auto grid size-10 place-items-center rounded-lg border border-border sm:hidden ${focusRing}`}
        >
          <Icon size={18} aria-hidden="true" />
        </button>
        <nav
          aria-label="Main"
          id="main-nav"
          className={`order-last basis-full sm:order-none sm:block sm:basis-auto ${open ? '' : 'hidden'}`}
        >
          <ul className="flex flex-col sm:flex-row sm:gap-4">
            {links.map(([to, name]) => (
              <li key={to}>
                {/* NavLink sets aria-current="page" on the active route. */}
                <NavLink
                  to={to}
                  onClick={close}
                  className={`flex min-h-10 items-center underline-offset-8 aria-[current=page]:font-semibold aria-[current=page]:underline ${focusRing}`}
                >
                  {name}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="sm:ml-auto">
          <ThemeToggle />
        </div>
      </header>
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  )
}
