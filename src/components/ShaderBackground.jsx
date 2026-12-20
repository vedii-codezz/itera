import { useEffect, useLayoutEffect, useRef } from 'react'
import { algorithmSketches } from '../data/algorithmSketches.js'
import { dropParticles, entryBuffer, heldParticles } from './handoff.js'
import { barField, blend, sketchField } from './heroField.js'
import { morphAt, particles, target } from './morphTargets.js'
import { createParticleRenderer, cssColor, watchVisibility } from './particleRenderer.js'

// How many particles, and how wide each one is in CSS pixels. Phones draw fewer.
const DESKTOP = { count: 7000, size: 2.5, radius: 90 }
const PHONE = { count: 2800, size: 2.2, radius: 55 }
const ENTER_MS = 900
const RIPPLE_S = 2 // by then it has died down
const SWAP_MS = 100 // shorter than a step of the hero's sort
const SHAPE_MS = 450
const LIGHT_RADIUS = 60 // how far from a mouse the hero's particles brighten
// The pointer's push is a spring, so particles overshoot a little on their way back.
const STIFFNESS = 180
const DAMPING = 16
const list = (text) => (text ? text.split(',').map(Number) : [])

/**
 * Draws the landing background from the page's `[data-morph]` sections. `animate` moves it with time,
 * `morph` blends between sections; without it each shape is still. Scrolling always redraws.
 *
 * With `morph` on, a mouse brightens the hero's particles where they are, particles make way for the pointer
 * in the other sections, a click on `[data-ripple]` sends a ripple through them, and particles held by the
 * Splash page travel into the first shape.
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
      transparent: true, // the gradient shows through
      onLost: () => {
        stop()
        onError()
      },
    })
    if (!renderer) return onError()
    const [bg, line, muted, accent] = ['bg', 'line', 'muted', 'accent'].map(cssColor)
    const colors = { bg, line, muted, accent }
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
    const pointer = { x: 0, y: 0, strength: 0, speed: 0 }
    let hero = null // the hero field on its way from one picture to the next
    let wave = null // {x, y, start} of the last ripple

    function draw(now) {
      frame = null
      const small = window.innerWidth < 640
      const { count, size, radius } = small ? PHONE : DESKTOP
      const { animate, morph } = settings.current
      if (animate && last !== null) time += Math.min(now - last, 100) / 1000
      last = animate ? now : null

      // The push follows the pointer with a little lag, and lets go gently.
      const dt = previous === null ? 0 : Math.min(Math.max(now - previous, 0), 33) / 1000
      const ease = Math.min(dt * 12, 1)
      previous = now
      if (aim) {
        const jump = pointer.strength === 0 ? 1 : ease
        pointer.x += (aim.x - pointer.x) * jump
        pointer.y += (aim.y - pointer.y) * jump
      }
      const goal = aim ? 1 : 0
      pointer.speed += ((goal - pointer.strength) * STIFFNESS - pointer.speed * DAMPING) * dt
      pointer.strength += pointer.speed * dt
      const atRest = Math.abs(goal - pointer.strength) < 0.01 && Math.abs(pointer.speed) < 0.05
      if (atRest) [pointer.strength, pointer.speed] = [goal, 0]
      const age = wave ? Math.max(now - wave.start, 0) / 1000 : -1
      if (age > RIPPLE_S) wave = null
      const settling =
        wave !== null ||
        !atRest ||
        (aim !== null && Math.hypot(aim.x - pointer.x, aim.y - pointer.y) > 0.5)
      let tweening = false

      const sections = [...document.querySelectorAll('[data-morph]')]
      if (sections.length === 0) return
      const centers = sections.map((section) => {
        const { top, height } = section.getBoundingClientRect()
        // A hero taller than the screen keeps its picture until its end has been reached.
        const shown = section.dataset.morph === 'live' ? Math.min(height, window.innerHeight - 64) : height
        return top + height - shown / 2
      })
      const between = morphAt(centers, window.innerHeight / 2)
      // Still shapes: jump to whichever section is nearer.
      const { from, to, morph: amount } = morph ? between : { ...between, morph: Math.round(between.morph) }
      const view = { vw: canvas.clientWidth, vh: canvas.clientHeight }
      // The hero's picture comes from attributes on its field, which change with every step of the sort.
      const live = (section) => {
        const field = section.querySelector('[data-block]')
        const { values, compare, shape } = field.dataset
        const { left, top, width, height } = field.getBoundingClientRect()
        const place = [count, left, top, width, height].join()
        const key = [place, values, compare, shape].join('|')
        if (key !== hero?.key) {
          const rect = { left, top, width, height }
          const next = shape
            ? sketchField(algorithmSketches[shape], rect, count, colors)
            : barField(list(values), list(compare), rect, count, colors)
          // A scroll or resize moves the field: follow at once, or the particles would lag behind it.
          const still = !settings.current.morph || hero?.place !== place
          const ms = still ? 0 : shape === hero.shape ? SWAP_MS : SHAPE_MS
          hero = { key, place, shape, from: ms ? hero.shown : next, to: next, start: now, ms }
        }
        const t = hero.ms ? Math.min(Math.max(now - hero.start, 0) / hero.ms, 1) : 1
        hero.shown = t < 1 ? blend(hero.from, hero.to, t) : hero.to
        tweening ||= t < 1
        return { key: `${hero.key}|${t}`, make: () => hero.shown }
      }
      // What one section shows: a key that changes with the picture, and how to make its particles.
      const read = (index) => {
        const section = sections[index]
        const kind = section.dataset.morph
        if (kind === 'live') return live(section)
        const rects = [...section.querySelectorAll('[data-block]')].map((el) => el.getBoundingClientRect())
        const shapes = target(kind, { ...view, rects })
        return { key: JSON.stringify([count, kind, shapes]), make: () => particles(paint(shapes), count, kind === 'field') }
      }
      if (entry) {
        if (entered === null) {
          entered = now
          renderer.set(entryBuffer(entry, count, cssColor('text')), read(0).make())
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
      const key = ends.map((end) => end.key).join()
      if (key !== sampled) {
        sampled = key
        renderer.set(...ends.map((end) => end.make()))
      }
      // The hero's bars keep their shape under the pointer: a mouse only brightens them.
      const onHero = sections[amount < 0.5 ? from : to].dataset.morph === 'live'
      const lit = onHero && aim !== null && !aim.touch
      const effects = morph
        ? {
            pointer: [pointer.x, pointer.y, radius, onHero ? 0 : pointer.strength],
            light: lit ? [aim.x, aim.y, LIGHT_RADIUS] : [0, 0, 0],
            ripple: wave ? [wave.x, wave.y, age] : [0, 0, -1],
          }
        : {}
      renderer.draw({ morph: amount, size, time, drift: 1.5, detail: small ? 0 : 1, ...effects })
      if (!ready) {
        ready = true
        onReady()
      }
      if (settings.current.animate || (morph && settling) || tweening) request()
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
    const changes = new MutationObserver(request)
    changes.observe(document.body, { subtree: true, attributeFilter: ['data-values', 'data-compare', 'data-shape'] })
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    const move = (event) => {
      if (!settings.current.morph) return
      aim = { x: event.clientX, y: event.clientY, touch: event.pointerType === 'touch' }
      request()
    }
    const leave = () => {
      aim = null
      request()
    }
    // A lifted finger is gone; a mouse stays where it is.
    const up = (event) => event.pointerType !== 'mouse' && leave()
    const click = (event) => {
      const onHero = event.target.closest?.('[data-ripple]') && !event.target.closest('a, button:not([data-block])')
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
      changes.disconnect()
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      Object.entries(events).forEach(([name, handler]) => window.removeEventListener(name, handler))
      document.documentElement.removeEventListener('pointerleave', leave)
      renderer.destroy()
    }
  }, [onReady, onError])

  return <canvas ref={canvasRef} className="absolute inset-0 z-10 size-full" />
}
