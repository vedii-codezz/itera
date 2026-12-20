import { Menu, X } from 'lucide-react'
import { useRef, useState, useSyncExternalStore } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router'
import { catalog } from '../data/catalog.js'
import GooeyNav from './GooeyNav.jsx'
import HeroNav from './HeroNav.jsx'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const items = [
  { label: 'Visualizer', href: '/visualizer' },
  { label: 'Input Studio', href: '/input' },
  { label: 'Race Mode', href: '/race' },
  { label: 'Approach Sketch', href: '/sketch' },
  { label: 'Library', href: '/library' },
]

/** The item for an address, or -1. A catalog entry's page belongs to "Library"; an unknown one does not. */
function activeItem(pathname) {
  const path = pathname.replace(/(.)\/$/, '$1')
  const page = catalog.some((e) => path === `/library/${e.id}`) ? '/library' : path
  return items.findIndex((item) => item.href === page)
}

function subscribeToWidth(onChange) {
  const media = window.matchMedia?.('(max-width: 639px)')
  media?.addEventListener('change', onChange)
  return () => media?.removeEventListener('change', onChange)
}
const isNarrow = () => Boolean(window.matchMedia?.('(max-width: 639px)').matches)

/** The top bar around every screen. Below `sm` the links sit behind a menu button. */
export default function AppShell() {
  const [open, setOpen] = useState(false)
  const menuButton = useRef(null)
  const close = () => setOpen(false)
  const Icon = open ? X : Menu
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const narrow = useSyncExternalStore(subscribeToWidth, isNarrow)

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className={`sr-only rounded-lg bg-surface focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-20 focus:px-4 focus:py-2 ${focusRing}`}
      >
        Skip to content
      </a>
      {/* The Landing page has the design guide's own bar. */}
      {pathname === '/home' ? (
        <HeroNav />
      ) : (
        <header
          onKeyDown={(event) => {
            if (event.key !== 'Escape' || !open) return
            close()
            menuButton.current.focus()
          }}
          // Clipped sideways: the nav's canvas reaches past its edges.
          className="flex flex-wrap items-center gap-x-6 gap-y-2 overflow-x-clip border-b border-line bg-surface px-4 py-2.5 sm:py-1"
        >
          <Link to="/home" onClick={close} className={`font-display text-lg font-semibold tracking-widest ${focusRing}`}>
            ITERA
          </Link>
          <button
            type="button"
            ref={menuButton}
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="main-nav"
            onClick={() => setOpen(!open)}
            className={`ml-auto grid size-11 place-items-center rounded-lg border border-muted sm:hidden ${focusRing}`}
          >
            <Icon size={18} aria-hidden="true" />
          </button>
          {/* Always mounted, so that there is one canvas; the menu button only shows and hides it. */}
          <GooeyNav
            aria-label="Main"
            id="main-nav"
            items={items}
            activeIndex={activeItem(pathname)}
            onChange={(index, item) => {
              close()
              navigate(item.href)
            }}
            color="var(--color-accent)"
            activeTextColor="var(--color-bg)"
            size={narrow ? 'sm' : 'md'}
            particleCount={12}
            spread={48}
            animationTime={500}
            gooeyness={0.5}
            wobble={0.3}
            hoverEffect
            className={`order-last basis-full sm:order-none sm:basis-auto ${open ? '' : 'max-sm:!hidden'}`}
          />
        </header>
      )}
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  )
}
