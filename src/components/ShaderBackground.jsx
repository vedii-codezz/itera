import { useEffect, useRef } from 'react'
import { morphAt, particles, target } from './morphTargets.js'
import { createParticleRenderer, cssColor, watchVisibility } from './particleRenderer.js'

// How many particles, and how wide each one is in CSS pixels. Phones draw fewer.
const DESKTOP = { count: 7000, size: 2.5 }
const PHONE = { count: 2800, size: 2.2 }

/**
 * Draws the landing background from the page's `[data-morph]` sections. `animate` moves it with time,
 * `morph` blends between sections; without it each shape is still. Scrolling always redraws.
 */
export default function ShaderBackground({ animate, morph, onReady, onError }) {
  const canvasRef = useRef(null)
  const settings = useRef({ animate, morph })
  const redraw = useRef(() => {})

  useEffect(() => {
    settings.current = { animate, morph }
    redraw.current()
  }, [animate, morph])

  useEffect(() => {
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

    function draw(now) {
      frame = null
      const small = window.innerWidth < 640
      const { count, size } = small ? PHONE : DESKTOP
      const { animate, morph } = settings.current
      if (animate && last !== null) time += Math.min(now - last, 100) / 1000
      last = animate ? now : null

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
      const ends = [read(from), read(to)]
      // Sample again only when something moved.
      const key = JSON.stringify([count, ends])
      if (key !== sampled) {
        sampled = key
        const [start, end] = ends.map(({ kind, shapes }) => particles(paint(shapes), count, kind === 'field'))
        renderer.set(start, end)
      }
      renderer.draw({ morph: amount, size, time, drift: 1.5, detail: small ? 0 : 1 })
      if (!ready) {
        ready = true
        onReady()
      }
      if (settings.current.animate) request()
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
    redraw.current = request
    request()

    return () => {
      stop()
      redraw.current = () => {}
      unwatch()
      resizes?.disconnect()
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      renderer.destroy()
    }
  }, [onReady, onError])

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" />
}
