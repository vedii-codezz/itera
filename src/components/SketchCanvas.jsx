import { useEffect, useRef, useState } from 'react'
import { createParticleRenderer, cssColor, hasWebGL, watchVisibility } from './particleRenderer.js'
import { shares, sketchFrame } from './sketchParticles.js'

// The most particles, and how wide each one is in CSS pixels. Phones draw fewer, with straight paths.
const DESKTOP = { budget: 7000, size: 2.5, detail: 1 }
const PHONE = { budget: 2800, size: 2.2, detail: 0 }
const TWEEN_MS = 500

// Where an item's label sits, on the 100 by 60 stage: past the end of a line, in the direction it points.
const anchor = ({ type, x, y, from, to }) =>
  type === 'line' ? [to[0], to[1] + (to[1] < from[1] ? -5 : 5)] : [x, y]

/**
 * One keyframe as particles, with DOM labels. Changing `index` moves the particles; without WebGL2 the
 * plain panel stays and the text around the canvas tells the story.
 */
export default function SketchCanvas({ keyframes, index, reducedMotion, label }) {
  const canvasRef = useRef(null)
  const stage = useRef(null)
  const shown = useRef(null)
  const [failed, setFailed] = useState(() => !hasWebGL())
  const [width, setWidth] = useState(0)

  useEffect(() => {
    if (failed) return
    const canvas = canvasRef.current
    const renderer = createParticleRenderer(canvas, { onLost: () => setFailed(true) })
    if (!renderer) return setFailed(true)
    const state = { renderer, bg: cssColor('bg'), line: cssColor('line'), muted: cssColor('muted'), accent: cssColor('state-compare'), visible: true, frame: null }
    state.draw = (morph) => {
      const { size, detail } = window.innerWidth < 640 ? PHONE : DESKTOP
      if (state.visible) renderer.draw({ morph, size, detail })
    }
    state.stop = () => cancelAnimationFrame(state.frame)
    const unwatch = watchVisibility(canvas, (visible) => {
      state.visible = visible
      state.stop()
      state.draw(1) // back on screen: show the end state
    })
    const resizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => setWidth(canvas.clientWidth))
    resizes?.observe(canvas)
    stage.current = state
    shown.current = null
    return () => {
      state.stop()
      unwatch()
      resizes?.disconnect()
      renderer.destroy()
      stage.current = null
    }
  }, [failed])

  useEffect(() => {
    const state = stage.current
    if (!state) return
    state.stop()
    const next = keyframes[index]
    // Only a step within the same pattern travels; a new pattern or a resize appears at once.
    const last = shown.current
    const travels = last && last.keyframes === keyframes && last.index !== index && !reducedMotion
    const { budget } = window.innerWidth < 640 ? PHONE : DESKTOP
    const { from, to } = sketchFrame(travels ? keyframes[last.index] : null, next, {
      slots: shares(keyframes, budget),
      scale: canvasRef.current.clientWidth / 100,
      bg: state.bg,
      line: state.line,
      muted: state.muted,
      accent: state.accent,
    })
    state.renderer.set(from, to)
    shown.current = { keyframes, index }
    if (!travels || !state.visible) return state.draw(1)
    let start = null
    const tick = (now) => {
      start ??= now
      const t = Math.min((now - start) / TWEEN_MS, 1)
      state.draw(t * t * (3 - 2 * t))
      if (t < 1) state.frame = requestAnimationFrame(tick)
    }
    state.draw(0)
    state.frame = requestAnimationFrame(tick)
  }, [keyframes, index, reducedMotion, width, failed])

  const { items, highlight = [] } = keyframes[index]

  return (
    <div role="img" aria-label={label} className={`relative aspect-[5/3] w-full rounded-xl border border-line ${failed ? 'bg-surface' : ''}`}>
      {!failed && (
        <>
          <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full rounded-xl" />
          {Object.entries(items).map(([id, item]) => {
            if (!item.label?.trim()) return null
            const [x, y] = anchor(item)
            return (
              <span
                key={id}
                data-label={id}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded bg-bg px-1 font-mono text-[12px] leading-4 sm:text-[14px] sm:leading-5 ${highlight.includes(id) ? 'font-bold text-text underline' : 'text-text'}`}
                style={{ left: `${x}%`, top: `${(y / 60) * 100}%` }}
              >
                {item.label}
              </span>
            )
          })}
        </>
      )}
    </div>
  )
}
