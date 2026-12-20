import { gsap } from 'gsap'
import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Link, useNavigate } from 'react-router'
import { LEAVE_EVENT, markEntrance } from '../components/handoff.js'

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ivory'
const reducedMotionQuery = '(prefers-reduced-motion: reduce)'
const subscribe = (onChange) => {
  const media = window.matchMedia(reducedMotionQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

/**
 * The first screen, from the Itera Entrance Screen Guide: the artwork (the particle canvases draw the orb
 * and the name), a line under it, and Enter, the one way in.
 */
export default function Splash() {
  const reducedMotion = useSyncExternalStore(subscribe, () => window.matchMedia(reducedMotionQuery).matches)
  const navigate = useNavigate()
  const main = useRef(null)
  const link = useRef(null)
  const leaving = useRef(null)
  const [paused, setPaused] = useState(false)
  const Icon = paused ? Play : Pause

  // Gone before the way out has finished (the Back button): no late jump to /home.
  useEffect(() => () => leaving.current?.kill(), [])

  const go = () => {
    markEntrance()
    navigate('/home')
  }
  const enter = (event) => {
    // With a modifier key the browser opens a new tab, as for any link.
    if (event.metaKey || event.ctrlKey || event.shiftKey || reducedMotion) return
    event.preventDefault()
    if (leaving.current) return leaving.current.progress(1) // a second press skips the rest
    window.dispatchEvent(new Event(LEAVE_EVENT))
    // 0 to 120 ms the pill gives; 120 to 420 ms the name softens; then /home, while the orb streams away.
    leaving.current = gsap
      .timeline({ onComplete: go })
      .to(link.current, { scale: 0.94, duration: 0.06, yoyo: true, repeat: 1 })
      .to(main.current, { attr: { 'data-soft': 0.45 }, duration: 0.3, ease: 'none' })
  }

  return (
    <main ref={main} data-scene="word" data-steady data-soft="0" data-orb-paused={paused ? '' : undefined} className="entrance">
      {/* The name, for screen readers always and on screen if the particles cannot be drawn. */}
      <div data-orb-box className="entrance__art grid place-items-center">
        <div data-draw className="col-start-1 row-start-1 size-full" />
        <h1 className="particle-fallback relative z-10 col-start-1 row-start-1 font-display text-[min(34vw,30svh,22rem)] leading-none font-bold text-ivory">
          Itera
        </h1>
      </div>
      <p className="relative z-10 font-serif text-xl text-silver italic md:text-2xl">An interactive algorithm lab</p>
      <Link
        ref={link}
        to="/home"
        data-enter
        onClick={enter}
        className={`group relative z-10 inline-flex min-h-[54px] min-w-[152px] items-center justify-center gap-2 rounded-full bg-mint font-medium text-obsidian ${ring}`}
      >
        Enter
        <span aria-hidden="true" className="transition-transform duration-[180ms] group-hover:translate-x-1 group-focus-visible:translate-x-1 motion-reduce:transition-none">
          →
        </span>
      </Link>
      {!reducedMotion && (
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          aria-label={paused ? 'Play animation' : 'Pause animation'}
          className={`fixed right-4 bottom-4 z-10 grid size-11 place-items-center rounded-full border border-deep text-silver ${ring}`}
        >
          <Icon size={16} aria-hidden="true" />
        </button>
      )}
    </main>
  )
}
