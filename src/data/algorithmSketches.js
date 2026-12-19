// One still drawing per algorithm, for the Library. Same shapes and stage (100 by 60) as patterns.js.

const box = (x, y, w, h) => ({ type: 'box', x, y, w, h })
const line = (from, to) => ({ type: 'line', from, to })

// Bars standing on the floor, keyed by position.
const bars = (heights, { x = 14, step = 12, floor = 52, id = 'b' } = {}) =>
  Object.fromEntries(heights.map((h, i) => [`${id}${i}`, box(x + i * step, floor - h / 2, 8, h)]))

const sketch = (items, highlight, label) => ({ items, highlight, label })

export const algorithmSketches = {
  bubble: sketch(
    { ...bars([14, 22, 10, 28, 20, 34, 40]), pair: line([14 + 12, 57], [14 + 24, 57]) },
    ['b1', 'b2', 'pair'],
    'Seven bars; two neighbours in the wrong order are marked, and the largest bar has reached the end.',
  ),
  insertion: sketch(
    { ...bars([12, 20, 30, 38]), key: box(66, 12, 8, 16), ...bars([34, 8], { x: 78, id: 'r' }) },
    ['key'],
    'A sorted run of bars on the left, and one value lifted out above, waiting to be placed.',
  ),
  merge: sketch(
    {
      ...bars([8, 16, 22], { x: 14, step: 11, floor: 28, id: 'l' }),
      ...bars([11, 14, 20], { x: 64, step: 11, floor: 28, id: 'r' }),
      ...bars([4, 6, 8, 9, 11, 13], { x: 23, step: 11, floor: 56, id: 'm' }),
    },
    ['m0', 'm1', 'm2', 'm3', 'm4', 'm5'],
    'Two small sorted groups of bars above, merged into one sorted group below.',
  ),
  quick: sketch(
    { ...bars([12, 8, 16, 26, 40, 32, 36]), split: line([50, 6], [50, 57]) },
    ['b3', 'split'],
    'A pivot bar in the middle, with smaller bars on its left and larger bars on its right.',
  ),
  'binary-search': sketch(
    { ...bars([8, 14, 20, 26, 32, 38, 44]), mid: line([68, 57], [80, 57]), half: { type: 'area', x: 74, y: 29, w: 34, h: 50 } },
    ['b5', 'mid'],
    'Sorted bars; the half that can still hold the target is shaded and its middle bar is marked.',
  ),
  kadane: sketch(
    {
      zero: line([6, 32], [94, 32]),
      ...Object.fromEntries(
        [8, -10, 14, -4, 18, -16, 6].map((v, i) => [`b${i}`, box(14 + i * 12, 32 - v / 2, 8, Math.abs(v))]),
      ),
      best: line([34, 56], [66, 56]),
    },
    ['b2', 'b3', 'b4', 'best'],
    'Gains above a zero line and losses below it; the run with the largest sum is marked.',
  ),
}
