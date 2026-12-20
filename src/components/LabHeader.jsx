import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Keyboard, SlidersHorizontal } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router'
import { catalog } from '../data/catalog.js'
import { setSetting, useSettings } from '../settings/useSettings.js'
import Dialog from './Dialog.jsx'
import GooeyNav from './GooeyNav.jsx'

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const tool = `inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-muted hover:text-text ${ring}`
const items = [
  { label: 'Visualizer', href: '/visualizer' },
  { label: 'Race Mode', href: '/race' },
  { label: 'Library', href: '/library' },
  { label: 'Approach Sketch', href: '/sketch' },
]
const KEYS = [
  ['Space', 'Play, pause or replay'],
  ['Left / Right', 'Previous or next step'],
  ['R', 'Reset playback'],
  ['E', 'Edit input'],
  ['Esc', 'Close a dialog, or leave full screen'],
]
const SETTINGS = [
  ['solidBars', 'Solid bars'],
  ['showValues', 'Show bar values'],
  ['reduceMotion', 'Reduce motion'],
]

/** The item for an address, or -1. A catalog entry's page belongs to "Library"; an unknown one does not. */
function activeItem(pathname) {
  const path = pathname.replace(/(.)\/$/, '$1')
  if (catalog.some((e) => path === `/library/${e.id}`)) return 2
  return items.findIndex((item) => path === item.href || path.startsWith(`${item.href}/`) && item.href !== '/library')
}

const narrowQuery = '(max-width: 940px)'
const subscribe = (onChange) => {
  const media = window.matchMedia?.(narrowQuery)
  media?.addEventListener('change', onChange)
  return () => media?.removeEventListener('change', onChange)
}
const isNarrow = () => Boolean(window.matchMedia?.(narrowQuery).matches)

/** The mark: a small slope of dots, then the name. */
function Mark() {
  return (
    <Link to="/home" className={`inline-flex min-h-11 items-center gap-2 font-serif text-3xl ${ring}`}>
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-5 fill-accent">
        {[0, 1, 2, 3].flatMap((x) =>
          [0, 1, 2, 3].filter((y) => x + y >= 2).map((y) => <circle key={`${x}${y}`} cx={2 + x * 4} cy={2 + y * 4} r="1.3" />),
        )}
      </svg>
      Itera
    </Link>
  )
}

/** The top bar of the inner screens: the mark, the four screens, Keys and Settings. */
export default function LabHeader() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const narrow = useSyncExternalStore(subscribe, isNarrow)
  const settings = useSettings()
  const [open, setOpen] = useState(null) // 'keys' | 'settings'
  const checked = { ...settings, reduceMotion: settings.reducedMotion }
  const links = useRef(null)
  // On a phone the links scroll sideways: keep the current one in view.
  useEffect(() => {
    const show = () =>
      links.current?.querySelector('[aria-current="page"]')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
    show()
    document.fonts?.ready.then(show) // the links change width when their font arrives
  }, [pathname, narrow])

  const nav = (
    // Sideways scrolling stays inside the links. The padding leaves room for the pill's droplets.
    <div key="nav" ref={links} className="min-w-0 max-[940px]:col-span-2 max-[940px]:overflow-x-auto max-[940px]:overflow-y-hidden min-[941px]:justify-self-center">
      <GooeyNav
        aria-label="Main"
        items={items}
        activeIndex={activeItem(pathname)}
        onChange={(index, item) => navigate(item.href)}
        color="var(--color-accent)"
        activeTextColor="var(--color-bg)"
        size={narrow ? 'sm' : 'md'}
        particleCount={12}
        spread={48}
        animationTime={500}
        gooeyness={0.5}
        wobble={0.3}
        hoverEffect
        className="my-1 !max-w-none [&_ul]:!flex-nowrap"
      />
    </div>
  )
  const tools = (
    <div key="tools" className="flex justify-end gap-1">
      <button type="button" onClick={() => setOpen('keys')} aria-haspopup="dialog" className={tool}>
        <Keyboard size={18} aria-hidden="true" />
        Keys
      </button>
      <button type="button" onClick={() => setOpen('settings')} aria-haspopup="dialog" className={tool}>
        <SlidersHorizontal size={18} aria-hidden="true" />
        Settings
      </button>
    </div>
  )

  return (
    <header className="overflow-x-clip border-b border-line bg-surface">
      <div className="lab-width grid min-h-[76px] grid-cols-[1fr_auto] items-center gap-x-5 max-[940px]:py-2 min-[941px]:grid-cols-[1fr_auto_1fr]">
        <Mark />
        {/* The order of the page follows the order on screen, for the Tab key. */}
        {narrow ? [tools, nav] : [nav, tools]}
      </div>
      {open === 'keys' && (
        <Dialog title="Keys" onClose={() => setOpen(null)}>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
            {KEYS.map(([key, action]) => (
              <div key={key} className="contents">
                <dt className="font-mono">{key}</dt>
                <dd>{action}</dd>
              </div>
            ))}
          </dl>
        </Dialog>
      )}
      {open === 'settings' && (
        <Dialog title="Settings" onClose={() => setOpen(null)}>
          {SETTINGS.map(([name, label]) => (
            <label key={name} className="flex min-h-11 items-center gap-3">
              <input
                type="checkbox"
                checked={checked[name]}
                onChange={(event) => setSetting(name, event.target.checked)}
                className={`size-5 accent-accent ${ring}`}
              />
              {label}
            </label>
          ))}
        </Dialog>
      )}
    </header>
  )
}
