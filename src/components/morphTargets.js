// What the landing shader draws. A target is SHAPES rounded bars, so any two can be interpolated.
// Each shape is [ax, ay, bx, by, halfThickness, cornerRadius, tone (0 mint, 1 flashlight), alpha],
// in CSS pixels of the viewport.

export const SHAPES = 16

/** The hero gradient: large soft blobs spread over the screen. */
function field(vw, vh) {
  const size = Math.min(vw, vh)
  return Array.from({ length: SHAPES }, (_, i) => {
    const x = (((i * 0.618) % 1) * 1.1 - 0.05) * vw
    const y = ((i + 0.5) / SHAPES) * vh
    const r = size * (0.06 + 0.05 * (i % 3))
    return [x - r, y, x + r, y, r, r, i % 2, i % 4 === 3 ? 0.4 : 1]
  })
}

/** @returns {{shapes: Float32Array, soft: number}} `soft` is the edge blur in pixels. */
export function target(kind, { vw, vh }) {
  const shapes = field(vw, vh)
  return { shapes: Float32Array.from(shapes.flat()), soft: Math.min(vw, vh) * 0.2 }
}
