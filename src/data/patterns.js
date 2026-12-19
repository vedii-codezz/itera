// The Approach Sketch patterns, as data. Positions are on a stage 100 wide and 60 high.
// An item id is a slot: the same id keeps the same particles from one keyframe to the next.

/**
 * @typedef {{type: 'box', x: number, y: number, w: number, h: number, label?: string}
 *   | {type: 'node', x: number, y: number, r: number, label?: string}
 *   | {type: 'line', from: number[], to: number[], label?: string}} Item  x and y are the centre
 * @typedef {{caption: string, items: Object<string, Item>, highlight?: string[]}} Keyframe
 * @typedef {{id: string, name: string, when: string, keywords: string[], keyframes: Keyframe[]}} Pattern
 */

const box = (x, y, w, h, label) => ({ type: 'box', x, y, w, h, label })
const line = (from, to, label) => ({ type: 'line', from, to, label })

// Up to eight cells in a row, centred.
const cellX = (i, count) => 50 + (i - (count - 1) / 2) * 11.6
const row = (values, y = 28, id = 'c') =>
  Object.fromEntries([...values].map((v, i) => [`${id}${i}`, box(cellX(i, values.length), y, 9.6, 11, String(v))]))
// A named marker under (or above) cell i.
const pointer = (i, count, label, from = 36, to = 43) => line([cellX(i, count), from], [cellX(i, count), to], label)
// A window around cells a to b, as four edges.
const frame = (a, b, count, y = 28) => {
  const [x0, x1, y0, y1] = [cellX(a, count) - 5.8, cellX(b, count) + 5.8, y - 8, y + 8]
  return {
    top: line([x0, y0], [x1, y0]),
    bottom: line([x0, y1], [x1, y1]),
    left: line([x0, y0], [x0, y1]),
    right: line([x1, y0], [x1, y1]),
  }
}

const sorted = row([1, 3, 4, 6, 8, 9, 11, 13])
const ends = (l, r) => ({ ...sorted, L: pointer(l, 8, 'L'), R: pointer(r, 8, 'R') })

const letters = row('abcadbce')
const span = (a, b) => ({ ...letters, ...frame(a, b, 8) })
const cells = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => `c${a + i}`)

/** @type {Pattern[]} */
export const patterns = [
  {
    id: 'two-pointers',
    name: 'Two pointers',
    when: 'A sorted list, or two ends that close in on an answer.',
    keywords: ['sorted', 'sorted array', 'pair', 'palindrome', 'in place', 'two pointers'],
    keyframes: [
      { caption: 'Start with a sorted row. We want two values that add up to 10.', items: sorted },
      { caption: 'Put one marker on each end of the row.', items: ends(0, 7), highlight: ['L', 'R'] },
      { caption: 'Add the two marked values: 1 and 13 make 14, which is too big.', items: ends(0, 7), highlight: ['c0', 'c7', 'L', 'R'] },
      { caption: 'Too big, so move the right marker inward to a smaller value.', items: ends(0, 6), highlight: ['R', 'c6'] },
      { caption: 'Still too big at 12, so move the right marker inward again.', items: ends(0, 5), highlight: ['R', 'c5'] },
      { caption: '1 and 9 make 10. The markers have found the pair.', items: ends(0, 5), highlight: ['c0', 'c5'] },
    ],
  },
  {
    id: 'sliding-window',
    name: 'Sliding window',
    when: 'The best or shortest stretch of neighbouring items.',
    keywords: ['substring', 'subarray', 'longest', 'window', 'consecutive', 'sliding window'],
    keyframes: [
      { caption: 'We want the longest stretch with no repeated letter.', items: letters },
      { caption: 'Open a window at the first letter.', items: span(0, 0), highlight: ['c0'] },
      { caption: 'Grow the window to the right while every letter in it is new.', items: span(0, 2), highlight: cells(0, 2) },
      { caption: 'The next letter repeats, so the window would hold two of them.', items: span(0, 3), highlight: ['c0', 'c3'] },
      { caption: 'Shrink from the left until the repeat drops out.', items: span(1, 3), highlight: ['left'] },
      { caption: 'Keep growing, and remember the widest window seen: five letters.', items: span(3, 7), highlight: cells(3, 7) },
    ],
  },
]
