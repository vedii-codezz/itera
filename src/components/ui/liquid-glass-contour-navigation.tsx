import type { LucideIcon } from 'lucide-react'
import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ComponentPropsWithoutRef, CSSProperties, KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { contourPath } from './contourPath'

/**
 * A glass navigation bar with a contour: a line along the bottom of the bar that is flat, except for a smooth
 * bump under the current item, which slides to the next item when it changes.
 *
 * The glass is `backdrop-filter`. Where the browser lets an SVG filter run on the backdrop (Chromium), the
 * backdrop is also displaced a little, which looks like refraction. Elsewhere it is frosted: blurred and
 * saturated. Colours come from the theme tokens card, card-foreground, primary and ring (see index.css).
 */

export interface GlassSettings {
  /** Backdrop blur, in px. */
  blur?: number
  /** How much of the card colour covers the backdrop, 0 to 1. */
  opacity?: number
  /** How far the SVG filter displaces the backdrop, in px (Chromium only). */
  distortion?: number
  /** Width of the bright edge, in px. */
  edge?: number
}

const GLASS: Required<GlassSettings> = { blur: 8, opacity: 0.58, distortion: 16, edge: 1 }

/** Whether this browser can run an SVG filter on the backdrop. Chromium can; Firefox and Safari cannot. */
const canRefract = () =>
  typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('backdrop-filter', 'url(#glass)')

/** A piece of glass. Used for the bar and for the small round buttons next to it, so they match. */
export function LiquidGlassSurface({
  blur = GLASS.blur,
  opacity = GLASS.opacity,
  distortion = GLASS.distortion,
  edge = GLASS.edge,
  className = '',
  style,
  children,
  ...rest
}: GlassSettings & ComponentPropsWithoutRef<'div'>) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const refract = useMemo(() => canRefract(), [])
  // brightness: the glass dims what is behind it, so that the labels keep 4.5:1 over even a light surface.
  const backdrop = refract ? `blur(${blur}px) url(#${id}) brightness(0.8)` : `blur(${blur * 1.5}px) saturate(1.5) brightness(0.8)`
  const vars = { '--glass-opacity': opacity, '--glass-edge': `${edge}px`, '--glass-backdrop': backdrop } as CSSProperties
  return (
    <div className={`liquid-glass ${className}`} style={{ ...vars, ...style }} {...rest}>
      {refract && (
        <svg aria-hidden="true" focusable="false" width="0" height="0" className="pointer-events-none absolute">
          <filter id={id} colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves={2} seed={7} result="noise" />
            <feGaussianBlur in="noise" stdDeviation="3" result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={distortion} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
      {children}
    </div>
  )
}

export interface LiquidGlassNavItem {
  id: string
  /** The full name. */
  label: string
  /** Below the large breakpoint, where there is less room: the start or end of `label`. */
  shortLabel?: string
  /** The name for screen readers. Defaults to `label`. Should contain the visible text. */
  title?: string
  href: string
  icon: LucideIcon
}

export interface LiquidGlassContourNavigationProps extends GlassSettings {
  items: LiquidGlassNavItem[]
  /** The current item. Unset: no item is current and the contour stays flat. */
  activeId?: string
  /** Called on a click on an item. Call `event.preventDefault()` to navigate yourself. */
  onNavigate?: (event: MouseEvent<HTMLAnchorElement>, item: LiquidGlassNavItem) => void
  /** How tall the bump is, 0 to 1 (1 is 10px). */
  contourHeight?: number
  /** The contour jumps and nothing is animated. */
  reducedMotion?: boolean
  /** A little smaller, for a scrolled page. */
  compact?: boolean
  className?: string
  'aria-label'?: string
}

/** The label once, so the text of the link is its name. Below lg only the short form shows: "Race" of "Race Mode". */
function Label({ item }: { item: LiquidGlassNavItem }) {
  const { label, shortLabel } = item
  if (!shortLabel || shortLabel === label) return <span>{label}</span>
  if (label.startsWith(shortLabel)) {
    return (
      <span>
        {shortLabel}
        <span className="hidden lg:inline">{label.slice(shortLabel.length)}</span>
      </span>
    )
  }
  if (label.endsWith(shortLabel)) {
    return (
      <span>
        <span className="hidden lg:inline">{label.slice(0, label.length - shortLabel.length)}</span>
        {shortLabel}
      </span>
    )
  }
  return <span>{label}</span>
}

const BAR = 14 // height of the contour's strip, px
const BASE = BAR - 2 // y of its flat line
const RISE = 10 // px of bump at contourHeight 1
const SPRING = { type: 'spring', stiffness: 420, damping: 38 } as const

export function LiquidGlassContourNavigation({
  items,
  activeId,
  onNavigate,
  blur,
  opacity,
  distortion,
  edge,
  contourHeight = 0.8,
  reducedMotion = false,
  compact = false,
  className = '',
  'aria-label': ariaLabel = 'Main',
}: LiquidGlassContourNavigationProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLUListElement>(null)
  const links = useRef(new Map<string, HTMLAnchorElement>())
  const placed = useRef(false) // the contour has been put somewhere once: later moves slide
  const [hasActive, setHasActive] = useState(false)
  const center = useMotionValue(0)
  const half = useMotionValue(0)
  const total = useMotionValue(0)
  const d = useTransform([center, half, total], ([c, h, t]: number[]) => contourPath(c, h, t, BASE, contourHeight * RISE))

  const measure = useCallback(() => {
    const list = content.current
    if (!list) return
    total.set(list.offsetWidth)
    const link = activeId ? links.current.get(activeId) : undefined
    setHasActive(Boolean(link))
    if (!link) return
    const c = link.offsetLeft + link.offsetWidth / 2
    const h = link.offsetWidth / 2
    if (reducedMotion || !placed.current) {
      center.set(c)
      half.set(h)
    } else {
      animate(center, c, SPRING)
      animate(half, h, SPRING)
    }
    placed.current = true
    // Where the bar scrolls sideways, keep the current item in view (the bar only, never the page).
    const box = scroller.current
    if (box && box.scrollWidth > box.clientWidth) {
      box.scrollTo?.({ left: c - box.clientWidth / 2, behavior: reducedMotion ? 'auto' : 'smooth' })
    }
  }, [activeId, reducedMotion, center, half, total])

  useLayoutEffect(measure, [measure, items])
  useEffect(() => {
    // The items change width when the font arrives or the screen turns.
    const list = content.current
    if (!list) return
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(list)
    document.fonts?.ready.then(measure)
    return () => observer?.disconnect()
  }, [measure])

  // Arrow keys, Home and End move between the items. They must not also step the playback (Left, Right).
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const list = items.map((item) => links.current.get(item.id)).filter((a): a is HTMLAnchorElement => Boolean(a))
    const at = list.indexOf(event.target as HTMLAnchorElement)
    if (at < 0) return
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: list.length - 1 }[event.key]
    if (to === undefined) return
    event.preventDefault()
    event.stopPropagation()
    list[(to + list.length) % list.length].focus()
  }

  return (
    <nav aria-label={ariaLabel} onKeyDown={onKeyDown} className={`min-w-0 ${className}`}>
      <LiquidGlassSurface blur={blur} opacity={opacity} distortion={distortion} edge={edge} className="relative overflow-hidden rounded-full">
        <div
          ref={scroller}
          className={`overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${compact ? 'px-1 py-1' : 'px-1.5 py-1.5'} ${reducedMotion ? '' : 'transition-[padding] duration-200'}`}
        >
          <ul ref={content} className="relative m-0 flex w-max min-w-full list-none items-center justify-center gap-1 p-0">
            {items.map((item) => {
              const active = item.id === activeId
              const Icon = item.icon
              return (
                <li key={item.id}>
                  <a
                    ref={(el) => {
                      if (el) links.current.set(item.id, el)
                      else links.current.delete(item.id)
                    }}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    aria-label={item.title ?? item.label}
                    onClick={(event) => onNavigate?.(event, item)}
                    className={`liquid-glass-text inline-flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-full px-1.5 text-[11px] leading-none whitespace-nowrap md:flex-row md:gap-1.5 md:px-3 md:text-sm md:leading-normal text-card-foreground outline-offset-2 hover:bg-card-foreground/10 hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring ${active ? 'font-semibold' : 'font-medium'}`}
                  >
                    <Icon size={18} aria-hidden="true" className={active ? 'text-primary' : ''} />
                    <Label item={item} />
                  </a>
                </li>
              )
            })}
            {/* The contour: a faint flat line, and over it the bump under the current item. */}
            <svg aria-hidden="true" focusable="false" className="pointer-events-none absolute inset-x-0 bottom-[-6px] w-full overflow-visible" height={BAR}>
              <line x1="0" x2="100%" y1={BASE} y2={BASE} strokeWidth="1" className="stroke-card-foreground/20" />
              <motion.path d={d} fill="none" strokeWidth="2" strokeLinecap="round" className="stroke-primary" style={{ opacity: hasActive ? 1 : 0 }} />
            </svg>
          </ul>
        </div>
      </LiquidGlassSurface>
    </nav>
  )
}

/** A small round glass button, for the icons beside the bar. */
export function LiquidGlassIconButton({
  label,
  children,
  className = '',
  ...rest
}: { label: string; children: ReactNode } & ComponentPropsWithoutRef<'button'>) {
  return (
    <LiquidGlassSurface className="rounded-full">
      <button
        type="button"
        aria-label={label}
        className={`liquid-glass-text grid size-11 place-items-center rounded-full text-card-foreground outline-offset-2 hover:bg-card-foreground/10 focus-visible:outline-2 focus-visible:outline-ring ${className}`}
        {...rest}
      >
        {children}
      </button>
    </LiquidGlassSurface>
  )
}
