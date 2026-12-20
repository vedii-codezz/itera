import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useLocation } from 'react-router'
import { LEAVE_EVENT } from './handoff.js'
import { orbFrame, spherePoints } from './orbPoints.js'
import { createParticleRenderer, cssColor, watchVisibility } from './particleRenderer.js'

// The wordmark's particles and these share the cap of 7000, or 2800 on a phone (see ParticleStage).
const DESKTOP = { shell: 1400, arc: 90, size: 2 }
const PHONE = { shell: 600, arc: 50, size: 1.7 }
const FRAME_MS = 30 // about 30 frames a second is enough for a slow turn
const REVEAL_S = 1.2

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'
const subscribe = (onChange) => {
  const media = window.matchMedia(reducedMotionQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

/**
 * The Splash page's sphere of particles behind the wordmark, as tall as the `data-orb-box` element. It
 * lives outside the routes, so that on the way out it can stream over the next page. Decoration: it takes
 * no pointer events.
 */
export default function ParticleOrb() {
  const onSplash = useLocation().pathname === '/'
  const still = useSyncExternalStore(subscribe, () => window.matchMedia(reducedMotionQuery).matches)
  const [shown, setShown] = useState(onSplash)
  // A new orb for each visit: one that has started to leave does not come back.
  const [visit, setVisit] = useState({ onSplash, count: 0 })
  if (visit.onSplash !== onSplash) setVisit({ onSplash, count: visit.count + (onSplash ? 1 : 0) })
  if (onSplash && !shown) setShown(true)
  // With reduced motion there is no way out to show: a plain cut.
  if (!onSplash && shown && still) setShown(false)
  return shown ? <Orb key={visit.count} still={still} leaving={!onSplash} onGone={() => setShown(false)} /> : null
}

/** @param {{still: boolean, leaving: boolean, onGone: () => void}} props `still` draws one frame only. */
function Orb({ still, leaving, onGone }) {
  const canvasRef = useRef(null)
  const [lost, setLost] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const renderer = createParticleRenderer(canvas, { transparent: true, onLost: () => setLost(true) })
    if (!renderer) return setLost(true)
    const { shell, arc, size } = window.innerWidth < 640 ? PHONE : DESKTOP
    const points = spherePoints(shell)
    const colors = Object.fromEntries(['mint', 'champagne'].map((name) => [name, cssColor(name)]))
    colors.bg = cssColor('night')

    let frame = null
    let visible = true
    let last = null
    let time = 0
    let age = 0 // for the reveal, which pausing does not hold back
    let leftAt = null
    let box = null // where the orb belongs; kept once the Splash page has gone
    let drawn = null // what the last still frame showed

    function draw(now) {
      frame = null
      if (last !== null && now - last < FRAME_MS && leftAt === null) return request()
      const dt = last === null ? 0 : Math.min((now - last) / 1000, 0.05)
      last = now
      box = document.querySelector('[data-orb-box]')?.getBoundingClientRect() ?? box
      if (!box) return
      const paused = document.querySelector('[data-orb-paused]') !== null && leftAt === null
      // Paused and nothing has moved: nothing to draw, but keep watching.
      const place = [box.left, box.top, box.width, box.height].join()
      if (paused && age >= REVEAL_S && place === drawn) return request()
      drawn = place
      age += dt
      if (!paused) time += dt
      const gone = leftAt === null ? 0 : (now - leftAt) / 1000
      const enter = document.querySelector('[data-enter]:is(:hover, :focus-visible)')?.getBoundingClientRect()
      const progress = still ? 1 : Math.min(age / REVEAL_S, 1)
      const particles = orbFrame({
        shell: points,
        arc,
        colors,
        center: { x: box.left + box.width / 2, y: box.top + box.height / 2 },
        radius: box.height / 2,
        time,
        reveal: progress * progress * (3 - 2 * progress),
        lure: enter && !still && !paused ? { x: enter.left + enter.width / 2, y: enter.top } : null,
        // The guide's way out: the rim lets go from 120 ms, and the stream runs from 420 to 700 ms.
        release: Math.min(Math.max((gone - 0.12) / 0.3, 0), 1),
        stream: Math.min(Math.max((gone - 0.42) / 0.28, 0), 1),
        target: { x: window.innerWidth * 0.75, y: window.innerHeight * 0.45 },
      })
      renderer.set(particles, particles)
      renderer.draw({ morph: 1, size })
      if (!still) request()
    }
    function request() {
      if (frame === null && visible) frame = requestAnimationFrame(draw)
    }
    function stop() {
      cancelAnimationFrame(frame)
      frame = null
      last = null
    }
    const leave = () => {
      if (still) return
      leftAt = performance.now()
      request()
    }
    window.addEventListener(LEAVE_EVENT, leave)
    // A still frame has to be drawn again when its place changes.
    window.addEventListener('resize', request)
    window.addEventListener('scroll', request, { passive: true })
    const unwatch = watchVisibility(canvas, (onScreen) => {
      visible = onScreen
      if (visible) request()
      else stop()
    })
    request()

    return () => {
      stop()
      unwatch()
      window.removeEventListener(LEAVE_EVENT, leave)
      window.removeEventListener('resize', request)
      window.removeEventListener('scroll', request)
      renderer.destroy()
    }
  }, [still])

  if (lost) return null
  return (
    <canvas
      ref={canvasRef}
      data-orb
      aria-hidden="true"
      onTransitionEnd={leaving ? onGone : undefined}
      className={`pointer-events-none fixed inset-0 size-full transition-opacity delay-200 duration-100 ${leaving ? 'opacity-0' : ''}`}
    />
  )
}
