import { useEffect, useMemo, useRef } from 'react'
import { STEP_MS } from '../playback/playbackController.js'
import { createParticleRenderer, cssColor, watchVisibility } from './particleRenderer.js'
import { shares, sketchFrame } from './sketchParticles.js'

// The most particles on the canvas, and their size in CSS pixels.
const DESKTOP = { budget: 9000, size: 2 }
const PHONE = { budget: 4000, size: 1.8 }
const device = () => (window.innerWidth < 640 ? PHONE : DESKTOP)
const UNIT = 10 // the particle shapes are sized in tens of pixels
/** How long particles travel for one step. At 4x they jump to the end state rather than lag. */
const travelMs = (speed) => (speed >= 4 ? 0 : (STEP_MS / speed) * 0.6)

// A layout in the form `sketchFrame` reads.
function keyframe({ items }) {
  const small = (v) => v / UNIT
  const scaled = {}
  const highlight = []
  for (const [id, item] of Object.entries(items)) {
    if (item.role) highlight.push(id)
    scaled[id] =
      item.type === 'line'
        ? { type: 'line', from: item.from.map(small), to: item.to.map(small) }
        : { type: item.type, dim: item.dim, x: small(item.x), y: small(item.y), w: small(item.w ?? 0), h: small(item.h ?? 0), r: small(item.r ?? 0) }
  }
  return { items: scaled, highlight }
}

/** The particles behind the SVG of `StructureView`. It draws only while particles travel. */
export default function StructureParticles({ layouts, index, width, height, speed, onReady, onError }) {
  const canvasRef = useRef(null)
  const stage = useRef(null)
  const drawn = useRef(null)
  const speedRef = useRef(speed)
  useEffect(() => {
    speedRef.current = speed
  }, [speed])

  const keyframes = useMemo(() => layouts.map(keyframe), [layouts])
  // Fixed over the whole run, so that no particle moves from one item to another.
  const slots = useMemo(() => shares(keyframes, device().budget), [keyframes])

  useEffect(() => {
    const canvas = canvasRef.current
    const renderer = createParticleRenderer(canvas, { onLost: onError })
    if (!renderer) return onError()
    const state = { renderer, visible: true, frame: null }
    state.colors = Object.fromEntries(['bg', 'line', 'muted', 'accent'].map((name) => [name, cssColor(name === 'accent' ? 'state-swap' : name)]))
    state.draw = (morph) => {
      if (state.visible) renderer.draw({ morph, size: device().size })
    }
    state.stop = () => cancelAnimationFrame(state.frame)
    const unwatch = watchVisibility(canvas, (visible) => {
      state.visible = visible
      state.stop()
      state.draw(1) // back on screen: show the end state
    })
    stage.current = state
    drawn.current = null
    return () => {
      state.stop()
      unwatch()
      renderer.destroy()
    }
  }, [onError])

  useEffect(() => {
    const state = stage.current
    if (!state) return
    state.stop()
    // Only the next or the previous step travels; a seek or a new run appears at once.
    const last = drawn.current
    const near = last && last.keyframes === keyframes && Math.abs(last.index - index) === 1
    const previous = near ? keyframes[last.index] : null
    const { from, to } = sketchFrame(previous, keyframes[index], { slots, scale: UNIT, ...state.colors })
    state.renderer.set(from, to)
    drawn.current = { keyframes, index }

    const duration = previous ? travelMs(speedRef.current) : 0
    if (!duration || !state.visible) {
      state.draw(1)
    } else {
      let start = null
      const tick = (now) => {
        start ??= now
        const t = Math.min((now - start) / duration, 1)
        state.draw(t * t * (3 - 2 * t))
        if (t < 1) state.frame = requestAnimationFrame(tick)
      }
      state.draw(0)
      state.frame = requestAnimationFrame(tick)
    }
    onReady()
  }, [keyframes, slots, index, width, height, onReady])

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute top-0 left-0" style={{ width, height }} />
}
