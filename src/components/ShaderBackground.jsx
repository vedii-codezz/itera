import { useEffect, useRef } from 'react'
import { morphAt, particles, target } from './morphTargets.js'

// How many particles, and how wide each one is in CSS pixels. Phones draw fewer.
const DESKTOP = { count: 7000, size: 2.5 }
const PHONE = { count: 2800, size: 2.2 }

const VERTEX = `#version 300 es
layout(location = 0) in vec3 aFrom; // x, y, alpha
layout(location = 1) in vec3 aTo;
uniform float uMorph, uTime, uDetail, uPointSize;
uniform vec2 uView;
uniform vec3 uInk, uSand;
out vec3 vColor;

void main() {
  float i = float(gl_VertexID);
  float n = fract(i * 0.618034);
  // With detail on, particles leave one after another; without it, all together.
  float t = mix(uMorph, smoothstep(n * 0.35, 0.65 + n * 0.35, uMorph), uDetail);
  vec2 p = mix(aFrom.xy, aTo.xy, t);
  // A curved path on the way, so the travel is easy to follow.
  vec2 way = aTo.xy - aFrom.xy;
  p += uDetail * vec2(-way.y, way.x) * sin(t * 3.14159) * (n - 0.5) * 0.3;
  p += 1.5 * vec2(sin(uTime * 0.9 + i), cos(uTime * 0.7 + i * 1.7));
  gl_Position = vec4(p.x / uView.x * 2.0 - 1.0, 1.0 - p.y / uView.y * 2.0, 0.0, 1.0);
  gl_PointSize = uPointSize;
  // Opaque: a faint particle is mixed with the background here, so nothing adds up into a glow.
  vColor = mix(uInk, uSand, mix(aFrom.z, aTo.z, t));
}`

const FRAGMENT = `#version 300 es
precision mediump float;
in vec3 vColor;
out vec4 color;

void main() {
  if (length(gl_PointCoord - 0.5) > 0.5) discard; // a hard edge
  color = vec4(vColor, 1.0);
}`

/** A palette colour from the CSS variables, as three numbers from 0 to 1. */
function cssColor(name) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`)
  const context = document.createElement('canvas').getContext('2d')
  // The canvas turns any CSS colour (the build may shorten the hex) into #rrggbb.
  context.fillStyle = value
  return [1, 3, 5].map((i) => parseInt(context.fillStyle.slice(i, i + 2), 16) / 255)
}

function compile(gl) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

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
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' })
    const program = gl && compile(gl)
    if (!program) return onError()
    gl.useProgram(program)
    const at = (name) => gl.getUniformLocation(program, name)
    const ink = cssColor('ink')
    gl.uniform3fv(at('uInk'), ink)
    gl.uniform3fv(at('uSand'), cssColor('sand'))
    gl.clearColor(...ink, 1)

    const vertices = gl.createVertexArray()
    gl.bindVertexArray(vertices)
    const buffers = [0, 1].map((location) => {
      const buffer = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.enableVertexAttribArray(location)
      gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 0, 0)
      return buffer
    })
    const upload = (buffer, data) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW)
    }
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
      // Device pixels, so that the particles have sharp edges.
      const scale = Math.min(window.devicePixelRatio || 1, 2)
      const width = Math.round(canvas.clientWidth * scale)
      const height = Math.round(canvas.clientHeight * scale)
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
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
        ends.forEach(({ kind, shapes }, i) => upload(buffers[i], particles(shapes, count, kind === 'field')))
      }
      gl.uniform1f(at('uMorph'), amount)
      gl.uniform1f(at('uTime'), time)
      gl.uniform1f(at('uPointSize'), size * scale)
      gl.uniform2f(at('uView'), view.vw, view.vh)
      gl.uniform1f(at('uDetail'), small ? 0 : 1)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.POINTS, 0, count)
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
    const onVisibility = () => (document.hidden ? stop() : request())
    const onLost = () => {
      stop()
      onError()
    }
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting
            if (visible) request()
            else stop()
          })
    observer?.observe(canvas)
    // The page can change height without a window resize (fonts, fallback borders).
    const resizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(request)
    resizes?.observe(document.body)
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    document.addEventListener('visibilitychange', onVisibility)
    canvas.addEventListener('webglcontextlost', onLost)
    redraw.current = request
    request()

    // The context is not destroyed: StrictMode runs the effect again on the same canvas.
    return () => {
      stop()
      redraw.current = () => {}
      observer?.disconnect()
      resizes?.disconnect()
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      document.removeEventListener('visibilitychange', onVisibility)
      canvas.removeEventListener('webglcontextlost', onLost)
      buffers.forEach((buffer) => gl.deleteBuffer(buffer))
      gl.deleteVertexArray(vertices)
      gl.deleteProgram(program)
    }
  }, [onReady, onError])

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" />
}
