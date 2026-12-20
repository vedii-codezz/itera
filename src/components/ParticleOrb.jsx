import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useLocation } from 'react-router'
import { markPoints, orbFrame, spherePoints, spring } from './orbPoints.js'
import { createParticleRenderer, cssColor, watchVisibility } from './particleRenderer.js'

// The wordmark's particles and these share the cap of 7000, or 2800 on a phone (see ParticleStage).
const DESKTOP = { shell: 1400, mark: 600, size: 2.2 }
const PHONE = { shell: 600, mark: 300, size: 1.8 }
const FRAME_MS = 30 // about 30 frames a second is enough for a slow sway
const REVEAL_S = 1.2
const PRESS = 3 // the speed a click gives the squeeze

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'
const subscribe = (onChange) => {
  const media = window.matchMedia(reducedMotionQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

/**
 * The Splash page's sphere of particles with the Itera "I" inside, behind the wordmark. It lives outside the
 * routes, so that on leaving the Splash page it can fade out over the next one. Decoration: it takes no
 * pointer events, and listens on the window so that nothing is blocked.
 */
export default function ParticleOrb() {
  const onSplash = useLocation().pathname === '/'
  const still = useSyncExternalStore(subscribe, () => window.matchMedia(reducedMotionQuery).matches)
  const [shown, setShown] = useState(onSplash)
  if (onSplash && !shown) setShown(true)
  // With reduced motion there is no fade: a plain cut, like the rest of the page.
  if (!onSplash && shown && still) setShown(false)
  return shown ? <Orb still={still} leaving={!onSplash} onGone={() => setShown(false)} /> : null
}

/** @param {{still: boolean, leaving: boolean, onGone: () => void}} props `still` draws one frame only. */
function Orb({ still, leaving, onGone }) {
  const canvasRef = useRef(null)
  const [lost, setLost] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const renderer = createParticleRenderer(canvas, { transparent: true, onLost: () => setLost(true) })
    if (!renderer) return setLost(true)
    const small = window.innerWidth < 640
    const { shell, mark, size: dot } = small ? PHONE : DESKTOP
    const points = { shell: spherePoints(shell), mark: markPoints(mark) }
    const colors = { muted: cssColor('muted'), accent: cssColor('accent') }

    let frame = null
    let visible = true
    let last = null
    let time = 0
    let squeeze = [0, 0] // position, speed
    let aim = [0, 0] // where the pointer is, from the orb's centre, in radii
    const tilt = [0, 0]

    function draw(now) {
      frame = null
      if (last !== null && now - last < FRAME_MS) return request()
      const dt = last === null ? 0 : Math.min((now - last) / 1000, 0.05)
      last = now
      time += dt
      squeeze = spring(...squeeze, dt)
      for (const i of [0, 1]) tilt[i] += (aim[i] - tilt[i]) * Math.min(dt * 4, 1)
      const progress = still ? 1 : Math.min(time / REVEAL_S, 1)
      const particles = orbFrame({
        ...points,
        ...colors,
        size: canvas.clientWidth,
        time,
        reveal: progress * progress * (3 - 2 * progress),
        tilt,
        squeeze: squeeze[0],
      })
      renderer.set(particles, particles)
      renderer.draw({ morph: 1, size: dot })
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
    // The pointer against the orb's circle: -1 to 1 across it, or null outside.
    const over = ({ clientX, clientY }) => {
      const box = canvas.getBoundingClientRect()
      const x = (clientX - box.left) / (box.width / 2) - 1
      const y = (clientY - box.top) / (box.height / 2) - 1
      return Math.hypot(x, y) <= 1 ? [x, y] : null
    }
    const move = (event) => {
      aim = (event.pointerType === 'mouse' && over(event)) || [0, 0]
    }
    // Any click here also opens the Landing page: the squeeze is seen as the orb fades.
    const press = (event) => {
      if (over(event)) squeeze = [squeeze[0], PRESS]
    }
    if (!still) {
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerdown', press)
    }
    // A still frame has to be drawn again at the new size.
    window.addEventListener('resize', request)
    const unwatch = watchVisibility(canvas, (onScreen) => {
      visible = onScreen
      if (visible) request()
      else stop()
    })
    request()

    return () => {
      stop()
      unwatch()
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', press)
      window.removeEventListener('resize', request)
      renderer.destroy()
    }
  }, [still])

  if (lost) return null
  // About 70% of the screen's height, or 90% of a narrow screen's width: the sphere is 0.88 of the canvas.
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
      <canvas
        ref={canvasRef}
        data-orb
        onTransitionEnd={leaving ? onGone : undefined}
        className={`absolute top-1/2 left-1/2 aspect-square w-[min(102vw,80svh)] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-700 ${leaving ? 'opacity-0' : ''}`}
      />
    </div>
  )
}
