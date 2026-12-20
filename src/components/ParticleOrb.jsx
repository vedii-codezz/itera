import { useEffect, useRef, useState } from 'react'
import { markPoints, orbFrame, spherePoints, spring } from './orbPoints.js'
import { createParticleRenderer, cssColor, watchVisibility } from './particleRenderer.js'

// Its own small canvas and its own low count: the hero's canvas morphs one fixed set between sections.
const DESKTOP = { shell: 700, mark: 260, size: 2 }
const PHONE = { shell: 320, mark: 120, size: 1.8 }
const FRAME_MS = 30 // about 30 frames a second is enough for a slow sway
const REVEAL_S = 1.2
const PRESS = 3 // the speed a click gives the squeeze

/**
 * A sphere of particles with the Itera "I" inside, behind the headline. Decoration: it takes no pointer
 * events, and listens on the window so that nothing above it is blocked.
 *
 * @param {{paused: boolean}} props
 */
export default function ParticleOrb({ paused }) {
  const canvasRef = useRef(null)
  const stopped = useRef(paused)
  const wake = useRef(() => {})
  const [lost, setLost] = useState(false)

  useEffect(() => {
    stopped.current = paused
    wake.current()
  }, [paused])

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
      const progress = Math.min(time / REVEAL_S, 1)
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
      request()
    }
    function request() {
      if (frame === null && visible && !stopped.current) frame = requestAnimationFrame(draw)
    }
    function stop() {
      cancelAnimationFrame(frame)
      frame = null
      last = null
    }
    wake.current = () => (stopped.current ? stop() : request())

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
    const press = (event) => {
      if (over(event) && !event.target.closest?.('a, button')) squeeze = [squeeze[0], PRESS]
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerdown', press)
    const unwatch = watchVisibility(canvas, (onScreen) => {
      visible = onScreen
      if (visible) request()
      else stop()
    })
    request()

    return () => {
      stop()
      wake.current = () => {}
      unwatch()
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', press)
      renderer.destroy()
    }
  }, [])

  if (lost) return null
  // Faint, so that the text over it keeps its contrast (orbPoints.test.js works it out).
  return (
    <canvas
      ref={canvasRef}
      data-orb
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-[40%] -z-10 aspect-square h-full max-w-full -translate-x-1/2 opacity-35"
    />
  )
}
