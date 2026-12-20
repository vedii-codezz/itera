// The one WebGL2 particle renderer: the Landing background and the bar views both draw with it.
// Each particle is [x, y, r, g, b] in CSS pixels, and travels from its `from` to its `to` entry.

const VERTEX = `#version 300 es
layout(location = 0) in vec2 aFrom;
layout(location = 1) in vec3 aFromColor;
layout(location = 2) in vec2 aTo;
layout(location = 3) in vec3 aToColor;
uniform float uMorph, uTime, uDrift, uDetail, uPointSize;
uniform vec2 uView;
uniform vec4 uPointer; // x, y, radius, strength from 0 to 1
uniform vec3 uRipple; // x, y, age in seconds; none below 0
uniform vec3 uTint;
uniform vec3 uLight; // x, y, radius; off when the radius is 0
uniform vec3 uMuted, uText;
out vec3 vColor;

void main() {
  float i = float(gl_VertexID);
  float n = fract(i * 0.618034);
  // With detail on, particles leave one after another; without it, all together.
  float t = mix(uMorph, smoothstep(n * 0.35, 0.65 + n * 0.35, uMorph), uDetail);
  vec2 p = mix(aFrom, aTo, t);
  // A curved path on the way, so the travel is easy to follow.
  vec2 way = aTo - aFrom;
  p += uDetail * vec2(-way.y, way.x) * sin(t * 3.14159) * (n - 0.5) * 0.3;
  p += uDrift * vec2(sin(uTime * 0.9 + i), cos(uTime * 0.7 + i * 1.7));
  // Particles make way for the pointer.
  vec2 off = p - uPointer.xy;
  float near = uPointer.w * max(0.0, 1.0 - length(off) / max(uPointer.z, 1.0));
  p += off / max(length(off), 0.001) * near * uPointer.z * 0.6;
  // A ripple: a front moving outwards, behind which each particle swings and settles back.
  vec2 out_ = p - uRipple.xy;
  float since = uRipple.z - length(out_) / 900.0;
  float front = 0.0;
  if (uRipple.z >= 0.0 && since > 0.0) {
    front = step(since, 0.12) * step(length(out_), 500.0);
    p += out_ / max(length(out_), 0.001) * 70.0 * exp(-length(out_) / 500.0) * exp(-5.0 * since) * sin(14.0 * since);
  }
  gl_Position = vec4(p.x / uView.x * 2.0 - 1.0, 1.0 - p.y / uView.y * 2.0, 0.0, 1.0);
  gl_PointSize = uPointSize;
  vColor = mix(mix(aFromColor, aToColor, t), uTint, max(step(0.15, near), front));
  // Muted particles near the light turn towards the text colour, where they are. Other colours keep theirs.
  if (uLight.z > 0.0 && distance(vColor, uMuted) < 0.01) {
    vColor = mix(vColor, uText, 1.0 - smoothstep(uLight.z * 0.5, uLight.z, distance(p, uLight.xy)));
  }
}`

// Opaque, hard-edged dots: no blending, so nothing adds up into a glow.
const FRAGMENT = `#version 300 es
precision mediump float;
in vec3 vColor;
out vec4 color;

void main() {
  if (length(gl_PointCoord - 0.5) > 0.5) discard;
  color = vec4(vColor, 1.0);
}`

export function hasWebGL() {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'))
  } catch {
    return false
  }
}

let fast
/** False when WebGL would run in software: too slow for the heavier animations. */
export function hasFastWebGL() {
  // Asked once: every probe is a new WebGL context, and a browser allows only a few.
  return (fast ??= probe())
}

function probe() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    if (!gl) return false
    // A browser can pass that check and still draw in software, so ask for the renderer's name too.
    const info = gl.getExtension?.('WEBGL_debug_renderer_info')
    return !/swiftshader|llvmpipe|software/i.test(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '')
  } catch {
    return false
  }
}

/** A palette colour from the CSS variables, as three numbers from 0 to 1. */
export function cssColor(name) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`)
  const context = document.createElement('canvas').getContext('2d')
  // The canvas turns any CSS colour (the build may shorten the hex) into #rrggbb.
  context.fillStyle = value
  return [1, 3, 5].map((i) => parseInt(context.fillStyle.slice(i, i + 2), 16) / 255)
}

/** Calls `onChange(visible)` when the canvas leaves or enters the screen, or the tab is hidden. */
export function watchVisibility(canvas, onChange) {
  let onScreen = true
  const report = () => onChange(onScreen && !document.hidden)
  const observer =
    typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver(([entry]) => {
          onScreen = entry.isIntersecting
          report()
        })
  observer?.observe(canvas)
  document.addEventListener('visibilitychange', report)
  return () => {
    observer?.disconnect()
    document.removeEventListener('visibilitychange', report)
  }
}

/** @returns {null | object} null without WebGL2, or if the shader does not link. */
export function createParticleRenderer(canvas, { onLost, transparent = false }) {
  const gl = canvas.getContext('webgl2', { alpha: transparent, antialias: false, powerPreference: 'low-power' })
  if (!gl) return null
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
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  if (transparent) gl.clearColor(0, 0, 0, 0)
  else gl.clearColor(...cssColor('bg'), 1)
  const at = (name) => gl.getUniformLocation(program, name)
  gl.uniform3f(at('uTint'), ...cssColor('accent'))
  gl.uniform3f(at('uMuted'), ...cssColor('muted'))
  gl.uniform3f(at('uText'), ...cssColor('text'))

  const vertices = gl.createVertexArray()
  gl.bindVertexArray(vertices)
  const buffers = [0, 2].map((location) => {
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.enableVertexAttribArray(location)
    gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 20, 0)
    gl.enableVertexAttribArray(location + 1)
    gl.vertexAttribPointer(location + 1, 3, gl.FLOAT, false, 20, 8)
    return buffer
  })
  canvas.addEventListener('webglcontextlost', onLost)
  let count = 0

  return {
    /** @param {Float32Array} from @param {Float32Array} to the same length */
    set(from, to) {
      count = from.length / 5
      ;[from, to].forEach((data, i) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers[i])
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW)
      })
    },
    /** `size` is the dot width in CSS pixels. The canvas is drawn at device resolution, up to 2x. */
    draw({ morph, size, time = 0, drift = 0, detail = 0, pointer = [0, 0, 1, 0], ripple = [0, 0, -1], light = [0, 0, 0] }) {
      const scale = Math.min(window.devicePixelRatio || 1, 2)
      const { clientWidth, clientHeight } = canvas
      const width = Math.round(clientWidth * scale)
      const height = Math.round(clientHeight * scale)
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
      gl.uniform1f(at('uMorph'), morph)
      gl.uniform1f(at('uTime'), time)
      gl.uniform1f(at('uDrift'), drift)
      gl.uniform1f(at('uDetail'), detail)
      gl.uniform1f(at('uPointSize'), size * scale)
      gl.uniform2f(at('uView'), clientWidth, clientHeight)
      gl.uniform4f(at('uPointer'), ...pointer)
      gl.uniform3f(at('uRipple'), ...ripple)
      gl.uniform3f(at('uLight'), ...light)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.POINTS, 0, count)
    },
    destroy() {
      canvas.removeEventListener('webglcontextlost', onLost)
      buffers.forEach((buffer) => gl.deleteBuffer(buffer))
      gl.deleteVertexArray(vertices)
      gl.deleteProgram(program)
      // Free the context once the canvas is gone. StrictMode reuses a canvas that stays.
      setTimeout(() => {
        if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext()
      })
    },
  }
}
