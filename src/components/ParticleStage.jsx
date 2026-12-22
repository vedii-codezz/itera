import { gsap } from 'gsap'
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useLocation } from 'react-router'
import { isEntering, SKIP_EVENT } from './handoff.js'
import { stepOffsets, streamPoint, swapPoint, particleConfig } from './heroMotion.js'
import { barScene, SECTION_SCENES, treeScene } from './heroScenes.js'
import { morphAt, particles } from './morphTargets.js'
import { createParticleRenderer, cssColor, watchVisibility } from './particleRenderer.js'
import { samplePoints } from './splashParticles.js'

const DESKTOP = { count: 5000 } // the Splash page's orb takes the rest of the cap of 7000
const PHONE = { count: 1900 }
const SWAP_S = 0.28 // the design guide: 200 to 350 ms
const MORPH_S = 0.45
const STREAM_S = 1.2 // to 1.6 s of the entrance
const WORD = 'Itera'
const font = (size) => `700 ${size}px "Barlow Condensed"`
const reducedMotionQuery = '(prefers-reduced-motion: reduce)'
const subscribe = (onChange) => {
  const media = window.matchMedia(reducedMotionQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

/**
 * The one particle canvas of the Splash and Landing pages. It stays mounted from one to the other, and
 * draws what the page asks for through `data-scene` elements. It takes no pointer events.
 */
export default function ParticleStage() {
  const { pathname } = useLocation()
  const still = useSyncExternalStore(subscribe, () => window.matchMedia(reducedMotionQuery).matches)
  return pathname === '/' || pathname === '/home' ? <Stage still={still} /> : null
}

/** The word, as `count` points inside `rect`: `share` of its width, at most `tall` of its height in size. */
function wordPoints(rect, count, share, tall) {
  const width = Math.round(rect.width)
  const height = Math.round(rect.height)
  const canvas = Object.assign(document.createElement('canvas'), { width, height })
  const context = canvas.getContext('2d', { willReadFrequently: true })
  context.font = font(100)
  const size = Math.min((width * share * 100) / context.measureText(WORD).width, height * tall, 520)
  context.font = font(size)
  context.textAlign = 'center'
  const { actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = context.measureText(WORD)
  context.fillText(WORD, width / 2, height / 2 + (up - down) / 2)
  const { points } = samplePoints(context.getImageData(0, 0, width, height), count)
  return Float32Array.from(points, (v, i) => v + (i % 2 ? rect.top : rect.left))
}

function Stage({ still }) {
  const canvasRef = useRef(null)
  const stillRef = useRef(still)
  const redraw = useRef(() => {})
  const [lost, setLost] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    stillRef.current = still
    redraw.current()
  }, [still])
  // The new page is in the DOM: draw it before the browser paints.
  useLayoutEffect(() => redraw.current(true), [pathname])

  useLayoutEffect(() => {
    const root = document.documentElement
    const canvas = canvasRef.current
    let dead = false
    const off = () => {
      dead = true // nothing more is drawn, so the diagrams stay
      root.dataset.particles = 'off' // the still diagrams and plain text show instead
      setLost(true)
    }
    const renderer = createParticleRenderer(canvas, { transparent: true, onLost: off })
    if (!renderer) return off()

    const colors = Object.fromEntries(['obsidian', 'mint', 'champagne', 'ivory'].map((name) => [name, cssColor(name)]))
    colors.champagne = cssColor('state-compare') // the scenes' highlight is the compare colour of every diagram
    colors.dim = colors.mint.map((c, i) => c * 0.3 + colors.obsidian[i] * 0.7)

    const cache = new WeakMap() // element -> {key, buffer}
    let shown = null // the assigned places now, before the pointer and drift
    let floor = Infinity
    const motion = { offsets: new Float32Array(0), velocities: new Float32Array(0) }
    let tween = null // {from, centers, t, path, animation}
    let signature = null
    let centers = new Map() // label positions of the demo, by id
    let pointer = null
    let visible = true
    let frame = null
    let last = null
    let time = 0
    let fontReady = false
    document.fonts
      ?.load(font(100), WORD)
      .then(() => {
        fontReady = true
        request()
      })
      .catch(off)

    // The demo's data is on the block that knows it, inside the hero section.
    const sourceOf = (element) => element.querySelector('[data-items]') ?? element

    /** What one `data-scene` element shows, as `count` particles. */
    function sample(element, count) {
      const box = element.querySelector('[data-draw]') ?? element
      const rect = box.getBoundingClientRect()
      const { scene, progress = '0' } = element.dataset
      const { items, kind, tree } = sourceOf(element).dataset
      const key = [scene, progress, items, kind, tree, count, rect.left, rect.top, rect.width, rect.height, fontReady].join('|')
      const cached = cache.get(element)
      if (cached?.key === key) return cached
      const buffer = new Float32Array(count * 5).fill(-100)
      const points = new Map()
      let bottom = Infinity
      if (scene === 'word') {
        if (fontReady && rect.width && rect.height) {
          // The Splash page's artwork: the name takes 0.8 of its width, about 40% of a wide screen.
          const word = 'steady' in element.dataset ? wordPoints(rect, count, 0.8, 0.8) : wordPoints(rect, count, 0.82, 0.55)
          for (let i = 0; i < count; i++) {
            const at = (i % (word.length / 2)) * 2
            buffer.set([word[at], word[at + 1], ...colors.ivory], i * 5)
          }
        }
      } else {
        const area = { x: rect.left, y: rect.top, width: rect.width, height: rect.height }
        const list =
          scene !== 'demo'
            ? SECTION_SCENES[scene](Number(progress), area)
            : kind === 'tree'
              ? treeScene(JSON.parse(items), JSON.parse(tree), area)
              : barScene(JSON.parse(items), area)
        if (scene === 'demo' && kind !== 'tree') bottom = rect.bottom
        const each = Math.floor(count / list.length)
        for (const item of list) {
          const shapes = item.shapes.map((s) => [...s.slice(0, 6), ...colors[s[6]]])
          buffer.set(particles(shapes, each, false, item.id * 997), item.id * each * 5)
          if (scene === 'demo') points.set(item.id, { x: item.x - rect.left, y: item.y - rect.top })
        }
      }
      const next = { key, buffer, points, floor: bottom }
      cache.set(element, next)
      return next
    }

    /** The picture for where the page is scrolled to, and how a change of content should travel. */
    function goal(count) {
      const sections = [...document.querySelectorAll('[data-scene]')]
      if (sections.length === 0) return null
      const middles = sections.map((section) => {
        const { top, height } = section.getBoundingClientRect()
        // A hero taller than the screen keeps its picture until its end has been reached.
        const middle = top + height - Math.min(height, window.innerHeight) / 2
        if (section.dataset.scene !== 'demo') return middle
        // The chart stays put until it has all but left the screen: on a phone it is at the hero's foot.
        const chart = section.querySelector('[data-draw]').getBoundingClientRect()
        return Math.max(middle, chart.bottom + window.innerHeight * 0.3)
      })
      const between = morphAt(middles, window.innerHeight / 2)
      const amount = stillRef.current ? Math.round(between.morph) : between.morph
      const a = sample(sections[between.from], count)
      const b = sample(sections[between.to], count)
      const buffer = amount === 0 ? a.buffer : amount === 1 ? b.buffer : a.buffer.map((v, i) => v + (b.buffer[i] - v) * amount)
      const demo = sections.find((section) => section.dataset.scene === 'demo')
      const data = demo ? sourceOf(demo).dataset : null
      return {
        buffer,
        demo,
        points: demo ? sample(demo, count).points : new Map(),
        floor: amount < 0.5 ? a.floor : b.floor,
        // What a change of, apart from scrolling and resizing, is worth animating.
        name: data ? `demo ${data.kind}` : sections[0].dataset.scene,
        content: data?.items ?? '',
        paused: data !== null && 'still' in data,
        steady: 'steady' in sections[0].dataset, // the Splash page's name does not stir
        soft: Number(sections[0].dataset.soft ?? 0),
      }
    }

    function start(to, before) {
      const next = `${to.name}|${to.content}`
      if (next === signature) return
      const previous = signature?.split('|')[0]
      signature = next
      tween?.animation.kill()
      tween = null
      if (!before || stillRef.current) return
      const entrance = previous === 'word' && to.demo && isEntering()
      const path = entrance ? 'stream' : previous === to.name ? 'swap' : 'line'
      const state = { from: before, centers, t: 0, path }
      const duration = { stream: STREAM_S, swap: SWAP_S, line: MORPH_S }[path]
      state.animation = gsap.to(state, { t: 1, duration, ease: 'none', onUpdate: request })
      tween = state
    }

    function draw(now) {
      frame = null
      if (dead) return
      // A phone either way up: more would fill a small word solid.
      const count = (window.innerWidth < 640 || window.innerHeight < 500 ? PHONE : DESKTOP).count
      const dt = last === null ? 0 : Math.min((now - last) / 1000, 0.1)
      last = now
      time += dt
      if (shown?.length !== count * 5) shown = null
      const to = goal(count)
      if (!to) return
      start(to, shown?.slice())
      floor = to.floor

      shown ??= new Float32Array(count * 5)
      if (tween && tween.t < 1) {
        const { from, t, path } = tween
        for (let i = 0; i < count; i++) {
          const at = i * 5
          const a = { x: from[at], y: from[at + 1] }
          const b = { x: to.buffer[at], y: to.buffer[at + 1] }
          // Particles off screen do not fly in from the corner.
          const p =
            a.x < -50 || b.x < -50
              ? b
              : path === 'stream'
                ? streamPoint(a, b, t, (i * 0.618034) % 1)
                : swapPoint(a, b, path === 'swap' ? t : Math.min(t, 1))
          shown.set([p.x, p.y], at)
          for (let c = 2; c < 5; c++) shown[at + c] = from[at + c] + (to.buffer[at + c] - from[at + c]) * t
        }
      } else {
        tween = null
        shown.set(to.buffer)
      }

      // The demo's labels travel with their particles.
      centers = to.points
      for (const label of to.demo?.querySelectorAll('[data-label]') ?? []) {
        const id = Number(label.dataset.label)
        const [a, b] = [tween?.centers.get(id), centers.get(id)]
        const p = a && b && tween.path !== 'stream' ? swapPoint(a, b, tween.t) : b
        label.style.translate = p && b ? `${p.x - b.x}px ${p.y - b.y}px` : ''
      }

      const moving = !stillRef.current && !to.steady
      if (motion.offsets.length !== count * 2) {
        motion.offsets = new Float32Array(count * 2)
        motion.velocities = new Float32Array(count * 2)
      }
      // Paused: no idle drift, though the pointer still moves them.
      if (moving) stepOffsets(motion, shown, dt, pointer, time, to.paused ? { ...particleConfig, idleDrift: 0 } : particleConfig)
      else motion.offsets.fill(0)
      const out = shown.slice()
      for (let i = 0; i < count; i++) {
        out[i * 5] += motion.offsets[i * 2]
        // The chart's floor stays put.
        out[i * 5 + 1] = Math.min(out[i * 5 + 1] + motion.offsets[i * 2 + 1], Math.max(floor, shown[i * 5 + 1]))
      }
      // On the way out of the Splash page the name fades a little.
      if (to.soft) {
        for (let i = 0; i < out.length; i += 5) {
          for (let c = 2; c < 5; c++) out[i + c] += (colors.obsidian[c - 2] - out[i + c]) * to.soft
        }
      }
      renderer.set(out, out)
      renderer.draw({ morph: 0, size: particleConfig.particleSize * (to.name === 'word' ? 1.7 : 1.3) })
      root.dataset.particles = 'on'
      // The Splash page keeps drawing, ready for the way out.
      if (moving || tween || (to.steady && !stillRef.current)) request()
      else last = null
    }

    function request() {
      if (frame === null && visible) frame = requestAnimationFrame(draw)
    }
    // Draws in this frame, for a change of page: waiting a frame would show the old picture's place.
    const now = () => {
      cancelAnimationFrame(frame)
      draw(performance.now())
    }
    redraw.current = (immediately) => (immediately && signature ? now() : request())

    const move = (event) => {
      // No repulsion on touch screens or with reduced motion.
      pointer = stillRef.current || event.pointerType === 'touch' ? null : { x: event.clientX, y: event.clientY }
      request()
    }
    const leave = () => {
      pointer = null
    }
    // Any press or key ends the entrance at once.
    const skip = () => {
      if (tween?.path !== 'stream') return
      tween.animation.progress(1)
      window.dispatchEvent(new Event(SKIP_EVENT))
      request()
    }
    const events = { pointermove: move, pointerdown: skip, keydown: skip, scroll: request, resize: request }
    Object.entries(events).forEach(([name, handler]) => window.addEventListener(name, handler, { passive: true }))
    root.addEventListener('pointerleave', leave)
    const changes = new MutationObserver(request)
    changes.observe(document.body, {
      subtree: true,
      childList: true,
      attributeFilter: ['data-items', 'data-progress', 'data-still', 'data-tree', 'data-soft'],
    })
    const resizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(request)
    resizes?.observe(document.body)
    const unwatch = watchVisibility(canvas, (onScreen) => {
      visible = onScreen
      if (visible) return request()
      cancelAnimationFrame(frame)
      frame = null
      last = null
    })
    request()

    return () => {
      cancelAnimationFrame(frame)
      tween?.animation.kill()
      redraw.current = () => {}
      Object.entries(events).forEach(([name, handler]) => window.removeEventListener(name, handler))
      root.removeEventListener('pointerleave', leave)
      changes.disconnect()
      resizes?.disconnect()
      unwatch()
      if (!dead) delete root.dataset.particles
      renderer.destroy()
    }
  }, [])

  if (lost) return null
  return <canvas ref={canvasRef} data-stage aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5] size-full" />
}
