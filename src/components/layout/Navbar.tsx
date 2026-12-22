import { Activity, Flag, Keyboard, Library, Menu, PenTool, SlidersHorizontal, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import NavDialogs from '@/components/NavDialogs.jsx'
import {
  LiquidGlassContourNavigation,
  LiquidGlassIconButton,
  LiquidGlassSurface,
} from '@/components/ui/liquid-glass-contour-navigation'
import type { LiquidGlassNavItem } from '@/components/ui/liquid-glass-contour-navigation'
import { catalog } from '@/data/catalog.js'
import { useSettings } from '@/settings/useSettings.js'

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
const ITEMS: LiquidGlassNavItem[] = [
  { id: 'visualizer', label: 'Visualizer', href: '/visualizer', icon: Activity },
  { id: 'race', label: 'Race Mode', shortLabel: 'Race', href: '/race', icon: Flag },
  { id: 'library', label: 'Library', href: '/library', icon: Library },
  { id: 'sketch', label: 'Approach Sketch', shortLabel: 'Sketch', href: '/sketch', icon: PenTool },
]
const SHRINK_AFTER = 24 // px scrolled

/** The id of the current item, or undefined. A catalog entry's page belongs to "Library"; an unknown one to none. */
function activeIdFor(pathname: string): string | undefined {
  const path = pathname.replace(/(.)\/$/, '$1')
  if ((catalog as { id: string }[]).some((e) => path === `/library/${e.id}`)) return 'library'
  return ITEMS.find((item) => path === item.href || (path.startsWith(`${item.href}/`) && item.href !== '/library'))?.id
}

/** The mark: a small slope of dots, then the name (the name only from 1024px). */
function Mark({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      to="/home"
      onClick={onClick}
      aria-label="Itera"
      className={`liquid-glass-text inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-serif text-3xl text-card-foreground ${ring}`}
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-5 fill-primary">
        {[0, 1, 2, 3].flatMap((x) =>
          [0, 1, 2, 3].filter((y) => x + y >= 2).map((y) => <circle key={`${x}${y}`} cx={2 + x * 4} cy={2 + y * 4} r="1.3" />),
        )}
      </svg>
      <span className="hidden lg:inline">Itera</span>
    </Link>
  )
}

/**
 * The phone menu: Keys, Settings and (on the Landing page) Open lab, as a full-width sheet. A native modal
 * <dialog>, so it traps focus and closes on Esc. The page behind it cannot scroll while it is open.
 */
function Sheet({ home, onClose, onDialog }: { home: boolean; onClose: () => void; onDialog: (name: 'keys' | 'settings') => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const opener = document.activeElement as HTMLElement | null
    const root = document.documentElement
    // jsdom has no showModal.
    if (dialog.showModal) dialog.showModal()
    else dialog.setAttribute('open', '')
    root.style.overflow = 'hidden'
    // Turned to a wide screen with the sheet open: the menu button is gone, so the sheet goes too.
    const wide = window.matchMedia?.('(min-width: 768px)')
    const check = () => wide?.matches && onClose()
    wide?.addEventListener('change', check)
    return () => {
      wide?.removeEventListener('change', check)
      root.style.overflow = ''
      dialog.close?.()
      opener?.focus?.()
    }
  }, [onClose])

  const row = `flex min-h-12 w-full items-center gap-3 rounded-full px-5 text-lg font-medium ${ring}`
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
      className="fixed inset-x-0 top-0 m-0 max-h-none w-full max-w-none rounded-b-3xl border-b border-brand-silver/20 bg-card/95 p-3 text-card-foreground backdrop-blur-xl backdrop:bg-night/70"
    >
      <div className="flex items-center justify-between pl-1">
        <Mark onClick={onClose} />
        <button type="button" aria-label="Close menu" onClick={onClose} className={`grid size-11 place-items-center rounded-full border border-brand-silver/30 ${ring}`}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="mt-2 flex flex-col gap-1">
        <button type="button" onClick={() => onDialog('keys')} aria-haspopup="dialog" className={row}>
          <Keyboard size={20} aria-hidden="true" />
          Keys
        </button>
        <button type="button" onClick={() => onDialog('settings')} aria-haspopup="dialog" className={row}>
          <SlidersHorizontal size={20} aria-hidden="true" />
          Settings
        </button>
        {home && (
          <Link to="/visualizer" onClick={onClose} className={`${row} mt-1 justify-center bg-primary text-card`}>
            Open lab
          </Link>
        )}
      </div>
    </dialog>
  )
}

/**
 * The one top bar, on every screen but the Splash page: the mark on the left, a glass bar with the four screens in
 * the middle, and Keys, Settings and (on the Landing page) Open lab on the right. Under 768px the right side is one
 * button that opens a sheet.
 */
export default function Navbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const home = pathname === '/home'
  const { reducedMotion } = useSettings()
  const [scrolled, setScrolled] = useState(false)
  const [sheet, setSheet] = useState(false)
  const [dialog, setDialog] = useState<'keys' | 'settings' | null>(null)
  // Stable, so the sheet's effect does not run again on every render.
  const close = useCallback(() => setSheet(false), [])

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > SHRINK_AFTER)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [pathname])

  // A plain click goes through the router; a new-tab click (modifier key, middle button) is left to the browser.
  const onNavigate = (event: MouseEvent<HTMLAnchorElement>, item: LiquidGlassNavItem) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigate(item.href)
  }

  // The wrapper keeps the old header's height on the inner screens, and none on the Landing page (the hero sits
  // under the bar), so that no page moves. Above the page, below the dialogs (a native <dialog> is on top of all).
  return (
    <>
      <header className={`pointer-events-none sticky top-0 z-30 ${home ? 'h-0' : 'h-20'}`}>
        <div
          data-scrolled={scrolled || undefined}
          className={`pointer-events-none mx-auto flex w-[min(94vw,68rem)] items-center justify-between gap-2 ${scrolled ? 'mt-2' : 'mt-4'} ${reducedMotion ? '' : 'transition-[margin] duration-200 ease-out'}`}
        >
          <LiquidGlassSurface className="pointer-events-auto shrink-0 rounded-full">
            <Mark />
          </LiquidGlassSurface>
          <LiquidGlassContourNavigation
            items={ITEMS}
            activeId={activeIdFor(pathname)}
            onNavigate={onNavigate}
            blur={8}
            opacity={0.58}
            distortion={16}
            edge={1}
            contourHeight={0.8}
            reducedMotion={reducedMotion}
            compact={scrolled}
            className="pointer-events-auto"
          />
          <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
            <div className="hidden items-center gap-1.5 md:flex">
              <LiquidGlassIconButton label="Keys" aria-haspopup="dialog" onClick={() => setDialog('keys')}>
                <Keyboard size={18} aria-hidden="true" />
              </LiquidGlassIconButton>
              <LiquidGlassIconButton label="Settings" aria-haspopup="dialog" onClick={() => setDialog('settings')}>
                <SlidersHorizontal size={18} aria-hidden="true" />
              </LiquidGlassIconButton>
              {home && (
                <LiquidGlassSurface className="rounded-full p-1">
                  <Link to="/visualizer" className={`inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-medium text-card ${ring}`}>
                    Open lab
                  </Link>
                </LiquidGlassSurface>
              )}
            </div>
            <div className="md:hidden">
              <LiquidGlassIconButton label="Menu" aria-expanded={sheet} aria-controls="nav-sheet" aria-haspopup="dialog" onClick={() => setSheet(true)}>
                <Menu size={18} aria-hidden="true" />
              </LiquidGlassIconButton>
            </div>
          </div>
        </div>
      </header>
      {/* Outside the header: it lets clicks through to the page, and a dialog inside it would too. */}
      {sheet && (
        <Sheet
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
