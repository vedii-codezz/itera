// The Approach Sketch patterns, as data. Positions are on a stage 100 wide and 60 high.
// An item id is a slot: the same id keeps the same particles from one keyframe to the next.

/**
 * @typedef {{type: 'box', x: number, y: number, w: number, h: number, label?: string}
 *   | {type: 'node', x: number, y: number, r: number, label?: string}
 *   | {type: 'line', from: number[], to: number[], label?: string}
 *   | {type: 'area', x: number, y: number, w: number, h: number}} Item  x and y are the centre
 * @typedef {{caption: string, items: Object<string, Item>, highlight?: string[]}} Keyframe
 * @typedef {{name: string, keywords: string[], keyframes: Keyframe[]}} Example
 * @typedef {{id: string, name: string, when: string, keywords: string[], strong?: string[], weak?: string[],
 *   examples: Example[]}} Pattern  `examples[0]` is shown when no example matches the text
 *   (a generic one may have no keywords)
 */

const box = (x, y, w, h, label) => ({ type: 'box', x, y, w, h, label })
const line = (from, to, label) => ({ type: 'line', from, to, label })
const node = (x, y, label) => ({ type: 'node', x, y, r: 4.5, label })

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

// Hash map: the numbers on top, four buckets underneath.
const nums = row([8, 11, 2, 15, 7, 4], 13)
const bucket = (i, value) => box(23 + i * 18, 46, 15, 11, value)
const map = (at, ...stored) => ({
  ...nums,
  ...Object.fromEntries([0, 1, 2, 3].map((i) => [`b${i}`, bucket(i, stored[i])])),
  ...(at === undefined ? {} : { i: pointer(at, 6, 'now', 21, 27) }),
})

const ranked = row([2, 5, 8, 12, 16, 23, 38, 56])
const search = (lo, hi, mid) => ({
  ...ranked,
  lo: pointer(lo, 8, 'lo'),
  hi: pointer(hi, 8, 'hi'),
  ...(mid === undefined ? {} : { mid: pointer(mid, 8, 'mid', 20, 12) }),
})

// Next greater element: the numbers, the answers under them, and a stack on the right.
const heights = [4, 2, 1, 5, 3, 6]
const stacked = (at, stack, answers = []) => ({
  ...Object.fromEntries(heights.map((v, i) => [`c${i}`, box(8 + i * 11.6, 18, 9.6, 11, String(v))])),
  ...Object.fromEntries(answers.map((v, i) => [`a${i}`, box(8 + i * 11.6, 40, 9.6, 9, String(v))])),
  floor: line([96, 52], [80, 52], 'stack'),
  ...Object.fromEntries(stack.map((v, i) => [`s${i}`, box(88, 45.5 - i * 12, 12, 10, String(v))])),
  ...(at === undefined ? {} : { i: line([8 + at * 11.6, 3], [8 + at * 11.6, 10]) }),
})

const values = row([3, -1, 4, 2, -3, 5], 14)
const sums = (count) => ({ ...values, ...row([3, 2, 6, 8, 5, 10].slice(0, count), 38, 'p') })

// Climbing stairs: ways to reach each step, one or two at a time.
const table = (...filled) => row(Array.from({ length: 7 }, (_, i) => filled[i] ?? ' '))
const uses = (i) => ({
  one: line([cellX(i - 1, 7), 20], [cellX(i, 7), 20]),
  two: line([cellX(i - 2, 7), 14], [cellX(i, 7), 14]),
})

const spots = { A: [10, 24], B: [34, 8], C: [34, 40], D: [62, 8], E: [62, 40], F: [90, 24] }
const graph = {
  ...Object.fromEntries(
    ['AB', 'AC', 'BD', 'CE', 'BC', 'DF', 'EF'].map((edge) => [edge, line(spots[edge[0]], spots[edge[1]])]),
  ),
  ...Object.fromEntries(Object.entries(spots).map(([name, [x, y]]) => [name, node(x, y, name)])),
}
// The nodes waiting to be visited, under the graph.
const waiting = (...names) => ({
  ...graph,
  ...Object.fromEntries(names.map((name, i) => [`q${i}`, box(40 + i * 10, 54, 8, 8, name)])),
})

// Container with most water: bars standing on a floor, and the water held between bars l and r.
const walls = [2, 7, 5, 1, 6, 3, 8, 4]
const columns = Object.fromEntries(walls.map((v, i) => [`c${i}`, box(cellX(i, 8), 46 - v * 2.5, 4.4, v * 5, String(v))]))
const water = (l, r) => {
  const [x0, x1, h] = [cellX(l, 8), cellX(r, 8), Math.min(walls[l], walls[r]) * 5]
  return {
    ...columns,
    water: { type: 'area', x: (x0 + x1) / 2, y: 46 - h / 2, w: x1 - x0, h },
    L: pointer(l, 8, 'L', 48, 51),
    R: pointer(r, 8, 'R', 48, 51),
  }
}

// Two Sum: the numbers, the partner being looked up, and a map of value and position.
const scan = (at, need, ...stored) => ({
  ...row([3, 8, 11, 5, 6], 11),
  ...Object.fromEntries([0, 1, 2, 3].map((i) => [`b${i}`, bucket(i, stored[i])])),
  ...(at === undefined ? {} : { i: pointer(at, 5, 'now', 19, 23), need: box(50, 35, 24, 7, need) }),
})

// Longest substring: a window over the letters, and the best length so far.
const word = row('xyzxwy')
const view = (a, b, best) => ({ ...word, ...frame(a, b, 6), best: box(50, 48, 26, 9, `best ${best}`) })

// Rotated search: the bar under the row marks the half that is in order.
const turned = row([14, 18, 23, 31, 2, 5, 8, 11])
const probe = (lo, hi, mid, a, b) => ({
  ...turned,
  lo: pointer(lo, 8, 'lo'),
  hi: pointer(hi, 8, 'hi'),
  ...(mid === undefined ? {} : { mid: pointer(mid, 8, 'mid', 20, 12) }),
  ...(a === undefined
    ? {}
    : { sorted: box((cellX(a, 8) + cellX(b, 8)) / 2, 55, cellX(b, 8) - cellX(a, 8) + 9.6, 7, 'sorted') }),
})

// Valid Parentheses: the text on top, what is happening under it, and a stack on the right.
const match = (at, stack, note) => ({
  ...Object.fromEntries([...'{[()]]'].map((v, i) => [`c${i}`, box(8 + i * 11.6, 18, 9.6, 11, v)])),
  floor: line([96, 52], [80, 52], 'stack'),
  ...Object.fromEntries(stack.map((v, i) => [`s${i}`, box(88, 45.5 - i * 12, 12, 10, v)])),
  ...(at === undefined ? {} : { i: line([8 + at * 11.6, 3], [8 + at * 11.6, 10]), note: box(37, 36, 26, 9, note) }),
})

// Subarray Sum Equals K: the numbers, then the running totals seen so far, starting from 0.
const total = (seen, need, count) => ({
  ...row([3, 4, -2, 5, 1], 11),
  ...row([0, 3, 7, 5, 10, 11].slice(0, seen), 30, 'p'),
  ...(need === undefined ? {} : { need: box(30, 50, 26, 9, `need ${need}`) }),
  count: box(70, 50, 26, 9, `count ${count}`),
})

// House Robber: the houses, then the best haul up to each one.
const street = (filled, i) => ({
  ...row([2, 7, 9, 3, 1], 15),
  ...row(Array.from({ length: 5 }, (_, n) => filled[n] ?? ' '), 50, 'best'),
  ...(i === undefined
    ? {}
    : {
        // Drawn right to left, so each label sits at the cell it takes from.
        skip: line([cellX(i, 5), 35], [cellX(i - 1, 5), 35], 'skip'),
        rob: line([cellX(i, 5), 27], [cellX(i - 2, 5), 27], 'rob'),
      }),
})

// Number of Islands: a grid of land (1) and water (0). Visited land gets a tick.
const islands = (...visited) =>
  Object.fromEntries(
    [...'110001001100010'].map((v, i) => [
      `g${i}`,
      box(cellX(i % 5, 5), 12 + Math.floor(i / 5) * 18, 9.6, 13, visited.includes(i) ? `${v} ✓` : v),
    ]),
  )
const land = (...ids) => ids.map((i) => `g${i}`)

/** @type {Pattern[]} */
export const patterns = [
  {
    id: 'two-pointers',
    name: 'Two pointers',
    when: 'A sorted list, or two ends that close in on an answer.',
    keywords: ['sorted', 'sorted array', 'pair', 'palindrome', 'in place', 'two pointers', 'two lines', 'container'],
    examples: [
      {
        name: 'Sorted pair sum',
        keywords: ['sorted', 'sorted array', 'pair', 'add up', 'target'],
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
        name: 'Container with most water',
        keywords: ['container', 'water', 'two lines', 'area', 'height'],
        keyframes: [
          { caption: 'Each bar is a wall. We want the two walls that hold the most water.', items: columns },
          { caption: 'Start with the widest pair: 7 wide and 2 tall holds 14.', items: water(0, 7), highlight: ['L', 'R', 'c0', 'c7'] },
          { caption: 'The left wall is shorter, so move it inward. Now 6 wide and 4 tall holds 24.', items: water(1, 7), highlight: ['L', 'c1'] },
          { caption: 'The right wall is shorter now, so move it. 5 wide and 7 tall holds 35.', items: water(1, 6), highlight: ['R', 'c6'] },
          { caption: 'Move the shorter left wall again. 4 wide and 5 tall holds only 20.', items: water(2, 6), highlight: ['L', 'c2'] },
          {
            caption: 'Keep moving the shorter wall until the markers meet. The best seen, 35, is the answer.',
            // The markers have closed in; the water shown is still the best pair.
            items: { ...water(1, 6), L: pointer(5, 8, 'L', 48, 51), R: pointer(6, 8, 'R', 48, 51) },
            highlight: ['water', 'c1', 'c6'],
          },
        ],
      },
    ],
  },
  {
    id: 'sliding-window',
    name: 'Sliding window',
    when: 'The best or shortest stretch of neighbouring items.',
    keywords: ['substring', 'subarray', 'subarray of size k', 'longest', 'window', 'consecutive', 'sliding window'],
    examples: [
      {
        name: 'Longest stretch without a repeat',
        keywords: [],
        keyframes: [
          { caption: 'We want the longest stretch with no repeated letter.', items: letters },
          { caption: 'Open a window at the first letter.', items: span(0, 0), highlight: ['c0'] },
          { caption: 'Grow the window to the right while every letter in it is new.', items: span(0, 2), highlight: cells(0, 2) },
          { caption: 'The next letter repeats, so the window would hold two of them.', items: span(0, 3), highlight: ['c0', 'c3'] },
          { caption: 'Shrink from the left until the repeat drops out.', items: span(1, 3), highlight: ['left'] },
          { caption: 'Keep growing, and remember the widest window seen: five letters.', items: span(3, 7), highlight: cells(3, 7) },
        ],
      },
      {
        name: 'Longest Substring Without Repeating Characters',
        keywords: ['substring', 'longest substring', 'repeating', 'repeating characters', 'characters'],
        keyframes: [
          { caption: 'Grow a window on the right while its letters are all different.', items: view(0, 2, 3), highlight: cells(0, 2) },
          { caption: 'The next letter is another x, so the window now holds a repeat.', items: view(0, 3, 3), highlight: ['c0', 'c3'] },
          { caption: 'Shrink from the left until the old x is gone.', items: view(1, 3, 3), highlight: ['left', 'c3'] },
          { caption: 'Grow again with a new letter. Four different letters is a new best.', items: view(1, 4, 4), highlight: ['best', ...cells(1, 4)] },
          { caption: 'Now y repeats.', items: view(1, 5, 4), highlight: ['c1', 'c5'] },
          { caption: 'Shrink past the old y. The longest window seen holds four letters.', items: view(2, 5, 4), highlight: ['best', 'left'] },
        ],
      },
    ],
  },
  {
    id: 'hash-map',
    name: 'Hash map',
    when: 'Counting, spotting duplicates, or finding a partner value quickly.',
    keywords: ['frequency', 'duplicate', 'anagram', 'two sum', 'hash map', 'occurrences'],
    examples: [
      {
        name: 'Two numbers that add up',
        keywords: [],
        keyframes: [
          { caption: 'We want two numbers that add up to 9.', items: nums },
          { caption: 'Keep an empty map of the numbers already seen.', items: map() },
          { caption: 'At 8, look in the map for its partner, 1. It is not there.', items: map(0), highlight: ['c0', 'i'] },
          { caption: 'Remember 8, move on, and remember 11 the same way.', items: map(1, '8', '11'), highlight: ['b0', 'b1'] },
          { caption: '2 needs a 7. Not seen yet, so remember 2 as well.', items: map(2, '8', '11', '2'), highlight: ['c2', 'b2'] },
          { caption: '15 finds no partner either, so it goes into the map.', items: map(3, '8', '11', '2', '15'), highlight: ['b3'] },
          { caption: '7 needs a 2, and the map has it. That is the pair.', items: map(4, '8', '11', '2', '15'), highlight: ['c2', 'c4', 'b2'] },
        ],
      },
      {
        name: 'Two Sum',
        keywords: ['two sum', 'two numbers', 'add up', 'target', 'indices'],
        keyframes: [
          { caption: 'We want the positions of two numbers that add up to 13.', items: scan() },
          { caption: 'At 3 the partner is 10. The map is empty, so remember 3 and its position.', items: scan(0, 'need 10', '3 at 0'), highlight: ['c0', 'need', 'b0'] },
          { caption: 'At 8 the partner is 5. Not seen yet, so remember 8.', items: scan(1, 'need 5', '3 at 0', '8 at 1'), highlight: ['c1', 'need', 'b1'] },
          { caption: 'At 11 the partner is 2. Not there either, so remember 11.', items: scan(2, 'need 2', '3 at 0', '8 at 1', '11 at 2'), highlight: ['c2', 'need', 'b2'] },
          { caption: 'At 5 the partner is 8, and the map has it. Answer with positions 1 and 3.', items: scan(3, 'need 8', '3 at 0', '8 at 1', '11 at 2'), highlight: ['c1', 'c3', 'need', 'b1'] },
        ],
      },
    ],
  },
  {
    id: 'binary-search',
    name: 'Binary search',
    when: 'Sorted data, or an answer where one side is always too small.',
    keywords: ['sorted', 'sorted array', 'rotated', 'minimum largest', 'binary search', 'log n'],
    examples: [
      {
        name: 'Find a value in a sorted row',
        keywords: [],
        keyframes: [
          { caption: 'The row is sorted. We are looking for 23.', items: ranked },
          { caption: 'Mark the lowest and highest places it could be.', items: search(0, 7), highlight: ['lo', 'hi'] },
          { caption: 'Look at the middle value, 12. It is smaller than 23.', items: search(0, 7, 3), highlight: ['mid', 'c3'] },
          { caption: 'So 23 cannot be in the left half. Drop it.', items: search(4, 7), highlight: ['lo', ...cells(4, 7)] },
          { caption: 'The new middle is 23. Found it.', items: search(4, 7, 5), highlight: ['mid', 'c5'] },
        ],
      },
      {
        name: 'Search in Rotated Sorted Array',
        keywords: ['rotated', 'rotated sorted', 'pivot', 'target', 'search'],
        keyframes: [
          { caption: 'A sorted row was rotated. We want 8, with a low and a high marker.', items: probe(0, 7), highlight: ['lo', 'hi'] },
          { caption: 'At the middle, 31, the left half runs in order from 14 up to 31.', items: probe(0, 7, 3, 0, 3), highlight: ['mid', 'sorted'] },
          { caption: '8 is not inside that ordered range, so drop the left half.', items: probe(4, 7), highlight: ['lo', ...cells(4, 7)] },
          { caption: 'New middle, 5. The part from 2 to 5 is in order, and 8 is not in it.', items: probe(4, 7, 5, 4, 5), highlight: ['mid', 'sorted'] },
          { caption: 'Keep only what is right of the middle. The next middle is 8. Found it.', items: probe(6, 7, 6, 6, 7), highlight: ['mid', 'c6'] },
        ],
      },
    ],
  },
  {
    id: 'stack',
    name: 'Stack',
    when: 'The most recent unfinished item is the one to deal with next.',
    keywords: ['next greater', 'parentheses', 'bracket', 'undo', 'stack'],
    examples: [
      {
        name: 'Next greater number',
        keywords: ['next greater', 'warmer'],
        keyframes: [
          { caption: 'For each number, we want the next bigger number to its right.', items: stacked(undefined, []) },
          { caption: 'Put 4 on the stack. It is waiting for something bigger.', items: stacked(0, [4]), highlight: ['s0', 'c0'] },
          { caption: '2 and 1 are not bigger, so they wait on top.', items: stacked(2, [4, 2, 1]), highlight: ['s1', 's2'] },
          { caption: '5 is bigger than the top, so 1 gets its answer and leaves.', items: stacked(3, [4, 2], [' ', ' ', 5]), highlight: ['a2', 'c3'] },
          { caption: 'Keep removing while 5 is bigger: 2 and 4 get answers too.', items: stacked(3, [], [5, 5, 5]), highlight: ['a0', 'a1', 'a2'] },
          { caption: 'Now 5 waits on the stack, and the same rule carries on.', items: stacked(3, [5], [5, 5, 5]), highlight: ['s0', 'c3'] },
        ],
      },
      {
        name: 'Valid Parentheses',
        keywords: ['parentheses', 'bracket', 'valid', 'closing', 'open brackets'],
        keyframes: [
          { caption: 'Every closing bracket must match the latest one still open.', items: match(undefined, []) },
          { caption: 'Three opening brackets arrive. Push each one.', items: match(2, ['{', '[', '('], 'push'), highlight: ['s0', 's1', 's2'] },
          { caption: 'A round closing bracket matches the top, so pop it.', items: match(3, ['{', '['], 'pop'), highlight: ['c3', 's1'] },
          { caption: 'A square closing bracket matches the new top. Pop again.', items: match(4, ['{'], 'pop'), highlight: ['c4', 's0'] },
          { caption: 'Another square one, but the top is a curly brace. Mismatch, so the text is not valid.', items: match(5, ['{'], 'mismatch'), highlight: ['c5', 's0', 'note'] },
        ],
      },
    ],
  },
  {
    id: 'prefix-sum',
    name: 'Prefix sum',
    when: 'Many questions about the total of a stretch.',
    keywords: ['prefix sum', 'range sum', 'subarray sum', 'subarray sum equals', 'running sum', 'cumulative'],
    examples: [
      {
        name: 'Totals of a stretch',
        keywords: ['range sum', 'running sum', 'prefix sum'],
        keyframes: [
          { caption: 'We will be asked for the total of different stretches.', items: values },
          { caption: 'Walk along once, keeping a running total.', items: sums(1), highlight: ['c0', 'p0'] },
          { caption: 'Each total is the one before it plus the new value.', items: sums(3), highlight: ['p1', 'c2', 'p2'] },
          { caption: 'Finish the row. Each total covers everything up to that place.', items: sums(6), highlight: ['p5'] },
          { caption: 'A stretch is the total at its end minus the total before it: 5 minus 2 is 3.', items: sums(6), highlight: ['c2', 'c3', 'c4', 'p1', 'p4'] },
        ],
      },
      {
        name: 'Subarray Sum Equals K',
        keywords: ['subarray sum', 'sum equals', 'equals k', 'subarray', 'count'],
        keyframes: [
          { caption: 'Count the stretches that total 7. Keep every running total seen, starting with 0.', items: total(1, undefined, 0), highlight: ['p0'] },
          { caption: 'The total is 3. An earlier total of 3 minus 7 was never seen.', items: total(2, -4, 0), highlight: ['c0', 'p1', 'need'] },
          { caption: 'The total is 7. We need 0, which is there, so count one stretch.', items: total(3, 0, 1), highlight: ['p0', 'need', 'count'] },
          { caption: 'The total drops to 5. No earlier total of -2.', items: total(4, -2, 1), highlight: ['c2', 'p3', 'need'] },
          { caption: 'The total is 10. We need 3, seen after the first number. Count another.', items: total(5, 3, 2), highlight: ['p1', 'need', 'count'] },
          { caption: 'The total is 11 and 4 was never seen. The answer is 2 stretches.', items: total(6, 4, 2), highlight: ['count'] },
        ],
      },
    ],
  },
  {
    id: 'dp',
    name: 'DP',
    when: 'A big answer is built from smaller answers that repeat.',
    keywords: ['ways to', 'climb', 'minimum cost', 'can reach', 'dynamic programming'],
    // Outweighs a general word such as "longest".
    strong: ['subsequence'],
    // Too common to count alone: they only break a tie.
    weak: ['maximum', 'minimum'],
    examples: [
      {
        name: 'Climbing stairs',
        keywords: ['climb', 'stairs'],
        keyframes: [
          { caption: 'Count the ways to climb 6 stairs, taking 1 or 2 at a time.', items: table() },
          { caption: 'The smallest cases are known: one way to stand still, one way up 1.', items: table(1, 1), highlight: ['c0', 'c1'] },
          { caption: 'To reach stair 2, come from stair 1 or stair 0. Add their ways.', items: { ...table(1, 1, 2), ...uses(2) }, highlight: ['c2', 'one', 'two'] },
          { caption: 'Every later stair uses the two before it.', items: { ...table(1, 1, 2, 3, 5), ...uses(4) }, highlight: ['c4', 'one', 'two'] },
          { caption: 'The last cell is the answer: 13 ways.', items: table(1, 1, 2, 3, 5, 8, 13), highlight: ['c6'] },
        ],
      },
      {
        name: 'House Robber',
        keywords: ['house', 'rob', 'robber', 'robbing', 'adjacent'],
        keyframes: [
          { caption: 'Rob houses for the most money, never two that are next to each other.', items: street([]) },
          { caption: 'With only the first house, the best is 2.', items: street([2]), highlight: ['c0', 'best0'] },
          { caption: 'At the second house, take the larger of skipping it, 2, or robbing it, 7.', items: street([2, 7]), highlight: ['c1', 'best1'] },
          { caption: 'Third: skip keeps 7. Rob adds 9 to the best two back, giving 11.', items: street([2, 7, 11], 2), highlight: ['rob', 'c2', 'best2'] },
          { caption: 'Fourth: skip keeps 11, which beats robbing for 10.', items: street([2, 7, 11, 11], 3), highlight: ['skip', 'best3'] },
          { caption: 'Fifth: robbing gives 12 and beats 11. The last cell is the answer.', items: street([2, 7, 11, 11, 12], 4), highlight: ['rob', 'c4', 'best4'] },
        ],
      },
    ],
  },
  {
    id: 'bfs-dfs',
    name: 'BFS / DFS',
    when: 'Exploring a grid, tree or graph. Breadth first finds the fewest steps.',
    keywords: ['grid', 'island', 'shortest path', 'tree', 'connected', 'graph', 'neighbor'],
    examples: [
      {
        name: 'Shortest route in a graph',
        keywords: ['shortest path'],
        keyframes: [
          { caption: 'Places are dots, and links show where you can go from each.', items: graph },
          { caption: 'Start at A and put it in the waiting line.', items: waiting('A'), highlight: ['A', 'q0'] },
          { caption: 'Visit A, then add its unseen neighbours, B and C.', items: waiting('B', 'C'), highlight: ['AB', 'AC', 'B', 'C'] },
          { caption: 'Breadth first takes the oldest: B adds D, then C adds E.', items: waiting('D', 'E'), highlight: ['BD', 'CE', 'D', 'E'] },
          { caption: 'F is reached in three steps, the fewest possible.', items: waiting('F'), highlight: ['AB', 'BD', 'DF', 'F'] },
          { caption: 'Depth first instead follows one path as far as it goes, then backs up.', items: graph, highlight: ['AB', 'BD', 'DF', 'EF', 'CE'] },
        ],
      },
      {
        name: 'Number of Islands',
        keywords: ['island', 'number of islands', 'grid', 'water', 'land'],
        keyframes: [
          { caption: 'A 1 is land and a 0 is water. Count the separate pieces of land.', items: islands() },
          { caption: 'Start at one unvisited land cell. That is island number one.', items: islands(0), highlight: land(0) },
          { caption: 'Spread to the land beside it, above, below, left and right.', items: islands(0, 1, 5), highlight: land(0, 1, 5) },
          { caption: 'Nothing else touches it. Find the next unvisited land: island number two.', items: islands(0, 1, 5, 8), highlight: land(8) },
          { caption: 'Spread from there across its neighbors.', items: islands(0, 1, 5, 8, 9, 13), highlight: land(8, 9, 13) },
          { caption: 'No unvisited land is left, so there are 2 islands.', items: islands(0, 1, 5, 8, 9, 13), highlight: land(0, 1, 5, 8, 9, 13) },
        ],
      },
    ],
  },
]
