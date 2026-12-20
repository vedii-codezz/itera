import { useEffect, useRef } from 'react'
import { createParticleRenderer, cssColor, watchVisibility } from './particleRenderer.js'
import { samplePoints, scatter, step } from './splashParticles.js'

// The orb behind takes the rest of the cap of 7000, or 2800 on a phone.
const DESKTOP = { cap: 5000, radius: 90 }
const PHONE = { cap: 1900, radius: 55 }
const DRIFT = 0.7 // px
const WORD = 'Itera'
const font = (size) => `600 ${size}px "Oswald Variable"`

/** The word drawn in Oswald on a canvas the size of the screen, as pixels. */
function drawWord(width, height) {
  const canvas = Object.assign(document.createElement('canvas'), { width, height })
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return null
  context.font = font(100)
  const size = Math.min((width * 0.82 * 100) / context.measureText(WORD).width, height * 0.45, 480)
  context.font = font(size)
  context.textAlign = 'center'
  const { actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = context.measureText(WORD)
  context.fillText(WORD, width / 2, height / 2 + (up - down) / 2)
  return context.getImageData(0, 0, width, height)
}

/**
 * "Itera" as particle dust. The particles gather on load and make way for the pointer. With reduced
 * motion the word is still. Calls `onError` if it cannot be drawn. `positions` is a ref that gets the
 * particles' places, for the travel into the Landing page.
 */
export default function SplashWord({ reducedMotion, onError, positions: positionsRef }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    let cancelled = false
    let cleanup = () => {}

    async function start() {
      // Sampling before Oswald arrives would draw the word in a fallback font.
      const faces = await document.fonts?.load(font(100), WORD)
      if (cancelled) return
      if (!faces?.length) return onError()
      const renderer = createParticleRenderer(canvas, { onLost: onError, transparent: true })
      if (!renderer) return onError()
      const color = cssColor('text') // brighter than anything in the orb

      let cloud // {positions, velocities, home}
      let buffer
      let dot
      let radius
      let pointer = null
      let moving = !reducedMotion
      let visible = !document.hidden
      let frame = null
      let last = null
      let time = 0

      function upload() {
        const { positions } = cloud
        for (let i = 0; i < positions.length / 2; i++) {
          buffer[i * 5] = positions[i * 2]
          buffer[i * 5 + 1] = positions[i * 2 + 1]
        }
        renderer.set(buffer, buffer)
      }

      function resample(first) {
        const { clientWidth: width, clientHeight: height } = canvas
        const size = window.innerWidth < 640 ? PHONE : DESKTOP
        const image = width && height ? drawWord(width, height) : null
        if (!image) return onError()
        const { points, spacing } = samplePoints(image, size.cap)
        const count = points.length / 2
        // Only the first word gathers; after a resize it is simply there.
        const positions = first && !reducedMotion ? scatter(count, width, height) : points.slice()
        cloud = { positions, velocities: new Float32Array(points.length), home: points }
        if (positionsRef) positionsRef.current = positions
        buffer = new Float32Array(count * 5)
        for (let i = 0; i < count; i++) buffer.set(color, i * 5 + 2)
        dot = Math.min(Math.max(spacing * 0.7, 1.3), 3)
        radius = size.radius
        upload()
      }

      function draw(now) {
        frame = null
        const dt = last === null ? 0 : (now - last) / 1000
        last = now
        time += Math.min(dt, 0.1)
        // The particles are only worked out while something moves; the drift is done by the shader.
        if (moving) {
          moving = step(cloud, dt, pointer, radius)
          upload()
        }
        renderer.draw({ morph: 0, size: dot, time, drift: reducedMotion ? 0 : DRIFT })
        if (!reducedMotion) request()
      }
      function request() {
        if (frame === null && visible) frame = requestAnimationFrame(draw)
      }
      function stop() {
        cancelAnimationFrame(frame)
        frame = null
        last = null
      }

      const move = (event) => {
        const { left, top } = canvas.getBoundingClientRect()
        pointer = { x: event.clientX - left, y: event.clientY - top }
        moving = true
      }
      const leave = () => {
        pointer = null
        moving = true
      }
      // A lifted finger is gone; a mouse stays where it is.
      const up = (event) => event.pointerType !== 'mouse' && leave()
      const events = { pointermove: move, pointerdown: move, pointerup: up, pointercancel: leave }
      if (!reducedMotion) {
        Object.entries(events).forEach(([name, handler]) => window.addEventListener(name, handler))
        document.documentElement.addEventListener('pointerleave', leave)
      }
      const resize = () => {
        resample(false)
        moving = !reducedMotion
        request()
      }
      window.addEventListener('resize', resize)
      const unwatch = watchVisibility(canvas, (shown) => {
        visible = shown
        if (shown) request()
        else stop()
      })
      cleanup = () => {
        stop()
        unwatch()
        window.removeEventListener('resize', resize)
        Object.entries(events).forEach(([name, handler]) => window.removeEventListener(name, handler))
        document.documentElement.removeEventListener('pointerleave', leave)
        renderer.destroy()
      }

      resample(true)
      request()
    }

    start().catch(() => !cancelled && onError())
    return () => {
      cancelled = true
      cleanup()
    }
  }, [reducedMotion, onError, positionsRef])

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
}
