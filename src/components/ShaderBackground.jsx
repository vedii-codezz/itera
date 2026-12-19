import { useEffect, useLayoutEffect, useRef } from 'react'
import { dropParticles, entryBuffer, heldParticles } from './handoff.js'
import { morphAt, particles, target } from './morphTargets.js'
import { createParticleRenderer, cssColor, watchVisibility } from './particleRenderer.js'

// How many particles, and how wide each one is in CSS pixels. Phones draw fewer.
const DESKTOP = { count: 7000, size: 2.5, radius: 90 }
const PHONE = { count: 2800, size: 2.2, radius: 55 }
const ENTER_MS = 900
const RIPPLE_S = 2 // by then it has died down

/**
 * Draws the landing background from the page's `[data-morph]` sections. `animate` moves it with time,
 * `morph` blends between sections; without it each shape is still. Scrolling always redraws.
 *
 * With `morph` on, particles make way for the pointer, a click on `[data-ripple]` sends a ripple through
 * them, and particles held by the Splash page travel into the first shape.
 */
export default function ShaderBackground({ animate, morph, onReady, onError }) {
  const canvasRef = useRef(null)
  const settings = useRef({ animate, morph })
  const redraw = useRef(() => {})

  useEffect(() => {
    settings.current = { animate, morph }
    redraw.current()
  }, [animate, morph])

  // A layout effect, so that the first frame is drawn before the browser paints the new page.
  useLayoutEffect(() => {
    const canvas = canvasRef.current
    const renderer = createParticleRenderer(canvas, {
      onLost: () => {
        stop()
        onError()
      },
    })
    if (!renderer) return onError()
    const [line, muted, accent] = ['line', 'muted', 'accent'].map(cssColor)
    // A shape's last number is its emphasis: below 1 inactive, 1 at rest, above 1 highlighted.
    const paint = (shapes) => shapes.map((s) => [...s.slice(0, 6), ...(s[6] > 1 ? accent : s[6] < 1 ? line : muted)])
    let sampled = null // what the buffers hold

    let frame = null
    let visible = true
    let time = 0
    let last = null
    let ready = false
    let entry = settings.current.morph ? heldParticles() : null
    let entered = null // when the travel from the Splash page started
    let previous = null
    let aim = null // where the pointer is, if anywhere
    const pointer = { x: 0, y: 0, strength: 0 }
    let wave = null // {x, y, start} of the last ripple

    function draw(now) {
      frame = null
      const small = window.innerWidth < 640
      const { count, size, radius } = small ? PHONE : DESKTOP
      const { animate, morph } = settings.current
      if (animate && last !== null) time += Math.min(now - last, 100) / 1000
      last = animate ? now : null

      // The push follows the pointer with a little lag, and lets go gently.
      const ease = previous === null ? 0 : Math.min((Math.max(now - previous, 0) / 1000) * 12, 1)
      previous = now
      if (aim) {
        const jump = pointer.strength === 0 ? 1 : ease
        pointer.x += (aim.x - pointer.x) * jump
        pointer.y += (aim.y - pointer.y) * jump
      }
      pointer.strength += ((aim ? 1 : 0) - pointer.strength) * ease
      if (!aim && pointer.strength < 0.01) pointer.strength = 0
      const age = wave ? Math.max(now - wave.start, 0) / 1000 : -1
      if (age > RIPPLE_S) wave = null
      const effects = morph
        ? { pointer: [pointer.x, pointer.y, radius, pointer.strength], ripple: wave ? [wave.x, wave.y, age] : [0, 0, -1] }
        : {}
      const settling =
        wave !== null ||
        (aim ? pointer.strength < 0.99 || Math.hypot(aim.x - pointer.x, aim.y - pointer.y) > 0.5 : pointer.strength > 0)

      const sections = [...document.querySelectorAll('[data-morph]')]
      if (sections.length === 0) return
      const centers = sections.map((section) => {
        const { top, height } = section.getBoundingClientRect()
        return top + height / 2
      })
      const between = morphAt(centers, window.innerHeight / 2)
      // Still shapes: jump to whichever section is nearer.
      const { from, to, morph: amount } = morph ? between : { ...between, morph: Math.round(between.morph) }
      const view = { vw: canvas.clientWidth, vh: canvas.clientHeight }
      const read = (index) => {
        const section = sections[index]
        const rects = [...section.querySelectorAll('[data-block]')].map((el) => el.getBoundingClientRect())
        return { kind: section.dataset.morph, shapes: target(section.dataset.morph, { ...view, rects }) }
      }
      if (entry) {
        if (entered === null) {
          entered = now
          const first = read(0)
          const target = particles(paint(first.shapes), count, first.kind === 'field')
          renderer.set(entryBuffer(entry, count, muted), target)
          canvas.dataset.entering = ''
        }
        const t = Math.min(Math.max(now - entered, 0) / ENTER_MS, 1)
        renderer.draw({ morph: t * t * (3 - 2 * t), size, time, drift: 1.5, detail: small ? 0 : 1 })
        if (t === 1) {
          entry = null
          dropParticles()
          delete canvas.dataset.entering
        }
        if (!ready) {
          ready = true
          onReady()
        }
        return request()
      }
      const ends = [read(from), read(to)]
      // Sample again only when something moved.
      const key = JSON.stringify([count, ends])
      if (key !== sampled) {
        sampled = key
        const [start, end] = ends.map(({ kind, shapes }) => particles(paint(shapes), count, kind === 'field'))
        renderer.set(start, end)
      }
      renderer.draw({ morph: amount, size, time, drift: 1.5, detail: small ? 0 : 1, ...effects })
      if (!ready) {
        ready = true
        onReady()
      }
      if (settings.current.animate || (morph && settling)) request()
      else previous = null
    }

    function request() {
      if (frame === null && visible && !document.hidden) frame = requestAnimationFrame(draw)
    }
    function stop() {
      cancelAnimationFrame(frame)
      frame = null
      last = null
    }
    const unwatch = watchVisibility(canvas, (onScreen) => {
      visible = onScreen
      if (visible) request()
      else stop()
    })
    // The page can change height without a window resize (fonts, fallback borders).
    const resizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(request)
    resizes?.observe(document.body)
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    const move = (event) => {
      if (!settings.current.morph) return
      aim = { x: event.clientX, y: event.clientY }
      request()
    }
    const leave = () => {
      aim = null
      request()
    }
    // A lifted finger is gone; a mouse stays where it is.
    const up = (event) => event.pointerType !== 'mouse' && leave()
    const click = (event) => {
      const onHero = event.target.closest?.('[data-ripple]') && !event.target.closest('a, button')
      if (!settings.current.morph || !onHero) return
      wave = { x: event.clientX, y: event.clientY, start: performance.now() }
      request()
    }
    const events = { pointermove: move, pointerdown: move, pointerup: up, pointercancel: leave, click }
    Object.entries(events).forEach(([name, handler]) => window.addEventListener(name, handler))
    document.documentElement.addEventListener('pointerleave', leave)
    redraw.current = request
    if (entry) draw(performance.now())
    else request()

    return () => {
      stop()
      redraw.current = () => {}
      unwatch()
      resizes?.disconnect()
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      Object.entries(events).forEach(([name, handler]) => window.removeEventListener(name, handler))
      document.documentElement.removeEventListener('pointerleave', leave)
      renderer.destroy()
    }
  }, [onReady, onError])

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" />
}
