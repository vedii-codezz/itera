import { useEffect, useRef } from 'react'
import { palette } from '../styles/palette.js'
import { morphAt, SHAPES, target } from './morphTargets.js'

const VERTEX = `#version 300 es
void main() {
  // One triangle that covers the screen.
  gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2.0 - 1.0, 0.0, 1.0);
}`

const FRAGMENT = `#version 300 es
precision highp float;
#define SHAPES ${SHAPES}
uniform vec4 uFromA[SHAPES], uFromB[SHAPES], uToA[SHAPES], uToB[SHAPES];
uniform float uMorph, uSoftFrom, uSoftTo, uTime, uScale, uHeight, uDetail;
uniform vec3 uBlack, uMint, uFlashlight;
out vec4 color;

float box(vec2 p, vec2 a, vec2 b, float half_, float radius) {
  float len = length(b - a);
  vec2 dir = len > 0.0 ? (b - a) / len : vec2(1.0, 0.0);
  vec2 q = p - (a + b) * 0.5;
  q = vec2(dot(q, dir), dot(q, vec2(-dir.y, dir.x)));
  float r = min(radius, min(half_, len * 0.5));
  vec2 d = abs(q) - vec2(len * 0.5, half_) + r;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y) / uScale;
  float fill = 0.0, glow = 0.0, rim = 0.0, tones = 0.0, weight = 0.0;
  for (int i = 0; i < SHAPES; i++) {
    float n = float(i) / float(SHAPES);
    // With detail on, shapes leave one after another; without it, all together.
    float t = mix(uMorph, smoothstep(n * 0.3, 0.7 + n * 0.3, uMorph), uDetail);
    vec4 a = mix(uFromA[i], uToA[i], t);
    vec4 b = mix(uFromB[i], uToB[i], t);
    float soft = mix(uSoftFrom, uSoftTo, t);
    float crisp = 1.0 - smoothstep(2.0, 60.0, soft);
    // Soft shapes drift and flow; both stop as they condense.
    float loose = soft * (1.0 - crisp);
    vec2 p = px + uDetail * loose * 0.35 * sin(px.yx * 0.006 + uTime * 0.5 + n * 6.0);
    p += loose * 0.3 * vec2(sin(uTime * 0.3 + n * 17.0), cos(uTime * 0.23 + n * 11.0));
    float d = box(p, a.xy, a.zw, b.x, b.y);
    float c = (1.0 - smoothstep(-soft, soft, d)) * b.w;
    fill = max(fill, c);
    glow = max(glow, exp(-max(d, 0.0) / 16.0) * b.w * crisp);
    rim = max(rim, (1.0 - smoothstep(0.5, 2.0, abs(d))) * b.w * crisp);
    tones += b.z * c * c;
    weight += c * c;
  }
  vec3 tone = mix(uMint, uFlashlight, weight > 0.0 ? tones / weight : 0.0);
  // Fills stay at 30% of the palette, so Milky text stays readable on them.
  vec3 col = mix(uBlack, tone, fill * 0.3) + tone * (glow * 0.18 + rim * 0.75);
  color = vec4(col, 1.0);
}`

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)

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
    const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'low-power' })
    const program = gl && compile(gl)
    if (!program) return onError()
    gl.useProgram(program)
    const at = (name) => gl.getUniformLocation(program, name)
    gl.uniform3fv(at('uBlack'), rgb(palette.black))
    gl.uniform3fv(at('uMint'), rgb(palette.mint))
    gl.uniform3fv(at('uFlashlight'), rgb(palette.flashlight))

    // Each target is two vec4 arrays.
    const half = (shapes, offset) => shapes.filter((_, i) => i % 8 >= offset && i % 8 < offset + 4)
    const upload = (prefix, { shapes, soft }, softName) => {
      gl.uniform4fv(at(`${prefix}A`), half(shapes, 0))
      gl.uniform4fv(at(`${prefix}B`), half(shapes, 4))
      gl.uniform1f(at(softName), soft)
    }

    let frame = null
    let visible = true
    let time = 0
    let last = null
    let ready = false

    function draw(now) {
      frame = null
      const small = window.innerWidth < 640
      // Phones render fewer pixels and morph without the flow or the stagger.
      const scale = small ? 0.6 : 1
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
      const read = (index) => {
        const section = sections[index]
        const rects = [...section.querySelectorAll('[data-block]')].map((el) => el.getBoundingClientRect())
        return target(section.dataset.morph, { vw: canvas.clientWidth, vh: canvas.clientHeight, rects })
      }
      upload('uFrom', read(from), 'uSoftFrom')
      upload('uTo', read(to), 'uSoftTo')
      gl.uniform1f(at('uMorph'), amount)
      gl.uniform1f(at('uTime'), time)
      gl.uniform1f(at('uScale'), scale)
      gl.uniform1f(at('uHeight'), height)
      gl.uniform1f(at('uDetail'), small ? 0 : 1)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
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
      gl.deleteProgram(program)
    }
  }, [onReady, onError])

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" />
}
