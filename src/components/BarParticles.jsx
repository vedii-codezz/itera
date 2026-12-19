import { useEffect, useRef } from 'react'
import { barFrame, isJump, travelMs } from './barsParticles.js'
import { layoutBars } from './barsLayout.js'
import { createParticleRenderer, cssColor, watchVisibility } from './particleRenderer.js'

const PHONE_SHARE = 0.5

/**
 * The particles behind the SVG of `Bars`. It draws only while particles travel.
 *
 * @param {{snapshot: object, width: number, height: number, hasAux: boolean, speed: number,
 *          budget: number, onReady: () => void, onError: () => void}} props
 */
export default function BarParticles({ snapshot, width, height, hasAux, speed, budget, onReady, onError }) {
  const canvasRef = useRef(null)
  const stage = useRef(null)
  const drawn = useRef(null)
  const speedRef = useRef(speed)
  useEffect(() => {
    speedRef.current = speed
  }, [speed])

  useEffect(() => {
    const canvas = canvasRef.current
    const renderer = createParticleRenderer(canvas, { onLost: onError })
    if (!renderer) return onError()
    const colors = {}
    const state = { renderer, color: (name) => (colors[name] ??= cssColor(name)), visible: true, frame: null }
    state.draw = (morph) => {
      // Phones get smaller dots.
      if (state.visible) renderer.draw({ morph, size: window.innerWidth < 640 ? 1.8 : 2 })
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
    // A step that arrives mid-travel ends the old one at once, so nothing queues up.
    state.stop()
    const layout = (shot) => ({ snapshot: shot, view: layoutBars(shot, width, { hasAux }) })
    const moved = drawn.current && drawn.current !== snapshot
    const previous = moved ? layout(drawn.current) : null
    const share = window.innerWidth < 640 ? PHONE_SHARE : 1
    const { from, to } = barFrame(previous, layout(snapshot), { budget: budget * share, hasAux, color: state.color })
    state.renderer.set(from, to)
    drawn.current = snapshot

    const duration = previous && !isJump(previous.snapshot, snapshot) ? travelMs(speedRef.current) : 0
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
  }, [snapshot, width, height, hasAux, budget, onReady])

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute top-0 left-0" style={{ width, height }} />
}
