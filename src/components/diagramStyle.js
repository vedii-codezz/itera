// What every diagram shares: one stroke width, one corner radius, one label size, and one colour and
// cue for each state. The colours are the --color-state-* tokens in styles/index.css.

export const STROKE_W = 2
export const RADIUS = 3
export const LABEL = 'fill-state-ink font-mono text-[11px]'

// Written out in full so Tailwind can find the class names. `tint` is the fill opacity of a bar;
// `dots` is the colour of the particle dots drawn on it.
export const STATES = {
  rest: { fill: 'fill-state-rest', stroke: 'stroke-state-rest', dots: 'fill-state-rest', tint: 0.14 },
  compare: { fill: 'fill-state-compare', stroke: 'stroke-state-compare', dots: 'fill-state-compare', tint: 0.14 },
  swap: { fill: 'fill-state-swap', stroke: 'stroke-state-swap', dots: 'fill-state-swap', tint: 0.14 },
  sorted: { fill: 'fill-state-sorted', stroke: 'stroke-state-sorted', dots: 'fill-state-sorted', tint: 0.4 },
  // Red is under 3:1 on Black, so a Milky outline carries the edge.
  pivot: { fill: 'fill-state-pivot', stroke: 'stroke-state-ink', dots: 'fill-state-ink', tint: 0.85 },
  pointer: { fill: 'fill-state-ink', stroke: 'stroke-state-ink', dots: 'fill-state-ink', tint: 0.14 },
}

/** The state of a highlight role (a bar with several roles is decided in barsLayout.js). */
export const STATE_OF = {
  default: 'rest',
  compare: 'compare',
  swap: 'swap',
  write: 'swap',
  pivot: 'pivot',
  pointer: 'pointer',
  sorted: 'sorted',
  found: 'sorted',
}

// Shapes in a 10x10 box: the cue that goes with each state, so colour is never the only sign.
export const SHAPES = {
  triangle: 'M0 1H10L5 9Z', // compare: points down at the value
  diamond: 'M5 0L10 5L5 10L0 5Z', // swap, write
  check: 'M0 5L2 3L4 5L8 1L10 3L4 9Z', // sorted, found
}

/** Seconds that a move takes at a playback speed: shorter than one step (710 ms at 1x) at every speed. */
export const moveSeconds = (speed) => Math.min(0.25, 0.4 / speed)

/** Easing of every move: slow out, so a swap settles instead of stopping. */
export const EASE = [0.4, 0, 0.2, 1]
