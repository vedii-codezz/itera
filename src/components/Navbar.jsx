import { Keyboard, Menu, SlidersHorizontal, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { catalog } from '../data/catalog.js'
import { useSettings } from '../settings/useSettings.js'
import NavDialogs from './NavDialogs.jsx'

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint'
const items = [
  { label: 'Visualizer', href: '/visualizer' },
  { label: 'Race Mode', href: '/race' },
  { label: 'Library', href: '/library' },
  { label: 'Approach Sketch', href: '/sketch' },
]
const SHRINK_AFTER = 24 // px scrolled

/** The item for an address, or -1. A catalog entry's page belongs to "Library"; an unknown one does not. */
function activeItem(pathname) {
  const path = pathname.replace(/(.)\/$/, '$1')
  if (catalog.some((e) => path === `/library/${e.id}`)) return 2
  return items.findIndex((item) => path === item.href || (path.startsWith(`${item.href}/`) && item.href !== '/library'))
}

/** The mark: a small slope of dots, then the name. */
function Mark({ onClick }) {
  return (
    <Link to="/home" onClick={onClick} className={`inline-flex min-h-11 items-center gap-2 rounded-full pr-2 font-serif text-3xl text-ivory ${ring}`}>
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-5 fill-mint">
        {[0, 1, 2, 3].flatMap((x) =>
          [0, 1, 2, 3].filter((y) => x + y >= 2).map((y) => <circle key={`${x}${y}`} cx={2 + x * 4} cy={2 + y * 4} r="1.3" />),
        )}
      </svg>
      Itera
    </Link>
  )
}

/**
 * The phone menu: a full-width sheet, as a native modal <dialog> so that it traps focus and closes on Esc. The
 * page behind it cannot scroll while it is open.
 */
function Sheet({ active, home, onClose, onDialog }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    const opener = document.activeElement
    const root = document.documentElement
    // jsdom has no showModal.
    if (dialog.showModal) dialog.showModal()
    else dialog.setAttribute('open', '')
    root.style.overflow = 'hidden'
    // Turned to a wide screen with the sheet open: the menu button is gone, so the sheet goes too.
    const wide = window.matchMedia?.('(min-width: 768px)')
    const check = () => wide.matches && onClose()
    wide?.addEventListener('change', check)
    return () => {
      wide?.removeEventListener('change', check)
      root.style.overflow = ''
      dialog.close?.()
      opener?.focus?.()
    }
  }, [onClose])

  const row = `flex min-h-12 w-full items-center rounded-full px-5 text-lg font-medium ${ring}`
  return (
    <dialog
      ref={ref}
      id="nav-sheet"
      aria-label="Menu"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        event.preventDefault() // one close, not a second one from the browser's cancel
        event.stopPropagation()
        onClose()
      }}
      className="fixed inset-x-0 top-0 m-0 max-h-none w-full max-w-none rounded-b-3xl border-b border-brand-silver/20 bg-brand-black/95 p-3 text-ivory backdrop-blur-xl backdrop:bg-night/70"
    >
      <div className="flex items-center justify-between pl-1">
        <Mark onClick={onClose} />
        <button type="button" aria-label="Close menu" onClick={onClose} className={`grid size-11 place-items-center rounded-full border border-brand-silver/30 ${ring}`}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <nav aria-label="Main" className="mt-2 flex flex-col gap-1">
        {items.map((item, i) => (
          <Link
            key={item.href}
            to={item.href}
            onClick={onClose}
            aria-current={i === active ? 'page' : undefined}
            className={`${row} ${i === active ? 'bg-mint text-brand-black' : 'text-brand-silver hover:text-ivory'}`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="mt-2 flex flex-col gap-1 border-t border-brand-silver/20 pt-2">
        <button type="button" onClick={() => onDialog('keys')} aria-haspopup="dialog" className={`${row} gap-3 text-brand-silver`}>
          <Keyboard size={20} aria-hidden="true" />
          Keys
        </button>
        <button type="button" onClick={() => onDialog('settings')} aria-haspopup="dialog" className={`${row} gap-3 text-brand-silver`}>
          <SlidersHorizontal size={20} aria-hidden="true" />
          Settings
        </button>
        {home && (
          <Link to="/visualizer" onClick={onClose} className={`${row} mt-1 justify-center bg-mint text-brand-black`}>
            Open lab
          </Link>
        )}
      </div>
    </dialog>
  )
}

/**
 * The one top bar, on every screen but the Splash page: a floating pill with the mark, the four screens, Keys and
 * Settings, and on the Landing page an "Open lab" button. Under 768px it is the mark and a menu button.
 */
export default function Navbar() {
  const { pathname } = useLocation()
  const home = pathname === '/home'
  const active = activeItem(pathname)
  const { reducedMotion } = useSettings()
  const [scrolled, setScrolled] = useState(false)
  const [sheet, setSheet] = useState(false)
  const [dialog, setDialog] = useState(null) // 'keys' | 'settings'
  // Stable, so the sheet's effect does not run again on every render.
  const close = useCallback(() => setSheet(false), [])

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > SHRINK_AFTER)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [pathname])

  const tool = `hidden min-h-11 items-center gap-2 rounded-full px-3 text-sm text-brand-silver hover:text-ivory hover:underline hover:underline-offset-4 md:inline-flex ${ring}`
  const pill = 'absolute inset-0 rounded-full bg-mint'
  // The wrapper keeps the old header's height on the inner screens, and none on the Landing page (the hero sits
  // under the bar), so that no page moves. Only the bar changes when scrolled.
  return (
    <>
      <header className={`pointer-events-none sticky top-0 z-30 ${home ? 'h-0' : 'h-[76px]'}`}>
        <div
          data-scrolled={scrolled || undefined}
          className={`pointer-events-auto mx-auto flex w-[min(94vw,68rem)] items-center justify-between gap-1 rounded-full border border-brand-silver/20 pr-2 pl-4 ${
            scrolled ? 'mt-2 bg-brand-black/80 py-1 backdrop-blur-xl' : 'mt-3 bg-brand-black/70 py-2 backdrop-blur-md'
          } ${reducedMotion ? '' : 'transition-[margin,padding,background-color] duration-200 ease-out'}`}
        >
          <Mark />
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {items.map((item, i) => {
              const on = i === active
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  aria-current={on ? 'page' : undefined}
                  className={`relative inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium lg:px-4 ${ring} ${
                    on ? 'text-brand-black' : 'text-brand-silver hover:text-ivory hover:underline hover:underline-offset-4'
                  } ${reducedMotion ? '' : 'transition-colors'}`}
                >
                  {on && (reducedMotion ? <span className={pill} /> : <motion.span layoutId="nav-pill" transition={{ type: 'spring', stiffness: 500, damping: 40 }} className={pill} />)}
                  <span className="relative">{item.label}</span>
                </Link>
              )
            })}
          </nav>
          <div className="flex items-center gap-1">
            <button type="button" aria-label="Keys" onClick={() => setDialog('keys')} aria-haspopup="dialog" className={tool}>
              <Keyboard size={18} aria-hidden="true" />
              <span className="hidden lg:inline">Keys</span>
            </button>
            <button type="button" aria-label="Settings" onClick={() => setDialog('settings')} aria-haspopup="dialog" className={tool}>
              <SlidersHorizontal size={18} aria-hidden="true" />
              <span className="hidden lg:inline">Settings</span>
            </button>
            {home && (
              <Link to="/visualizer" className={`hidden min-h-11 items-center rounded-full bg-mint px-5 text-sm font-medium text-brand-black md:inline-flex ${ring}`}>
                Open lab
              </Link>
            )}
            <button type="button" aria-label="Menu" aria-expanded={sheet} aria-controls="nav-sheet" aria-haspopup="dialog" onClick={() => setSheet(true)} className={`grid size-11 place-items-center rounded-full border border-brand-silver/30 text-ivory md:hidden ${ring}`}>
              <Menu size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      {/* Outside the header: it lets clicks through to the page, and a dialog inside it would too. */}
      {sheet && (
        <Sheet
          active={active}
          home={home}
          onClose={close}
          onDialog={(name) => {
            setSheet(false)
            setDialog(name)
          }}
        />
      )}
      <NavDialogs open={dialog} onClose={() => setDialog(null)} />
    </>
  )
}
