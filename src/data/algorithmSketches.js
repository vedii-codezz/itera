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
  selection: sketch(
    { ...bars([8, 12, 34, 22, 14, 30, 26]), pick: line([14 + 4 * 12 - 6, 57], [14 + 4 * 12 + 6, 57]) },
    ['b4', 'pick'],
    'Two sorted bars at the start; the smallest of the rest is marked, ready to swap into the next place.',
  ),
  'heap-sort': sketch(
    {
      a: { type: 'node', x: 50, y: 10, r: 6 },
      b: { type: 'node', x: 30, y: 28, r: 5 },
      c: { type: 'node', x: 70, y: 28, r: 5 },
      d: { type: 'node', x: 20, y: 48, r: 4 },
      e: { type: 'node', x: 40, y: 48, r: 4 },
      f: { type: 'node', x: 60, y: 48, r: 4 },
      ab: line([46, 14], [33, 25]),
      ac: line([54, 14], [67, 25]),
      bd: line([28, 33], [22, 44]),
      be: line([32, 33], [38, 44]),
      cf: line([68, 33], [62, 44]),
    },
    ['a'],
    'A heap drawn as a tree; the largest value is at the top, ready to move to the end.',
  ),
  'counting-sort': sketch(
    { ...bars([8, 24, 16, 8, 32], { x: 26, step: 12, floor: 46 }), shelf: line([18, 50], [82, 50]) },
    ['b1', 'b4'],
    'One column for each value in the range; a taller column means the value occurs more often.',
  ),
  stack: sketch(
    {
      floor: line([34, 54], [66, 54]),
      a: box(50, 48, 26, 9),
      b: box(50, 37, 26, 9),
      c: box(50, 26, 26, 9),
      d: box(50, 9, 26, 9),
    },
    ['d'],
    'Three blocks stacked on the floor, with one more above them being pushed on top.',
  ),
  queue: sketch(
    { a: box(20, 30, 12, 16), b: box(36, 30, 12, 16), c: box(52, 30, 12, 16), d: box(68, 30, 12, 16), in: box(90, 30, 12, 16) },
    ['a', 'in'],
    'Blocks in a row: the front one is about to leave and a new one is joining at the back.',
  ),
  'singly-linked-list': sketch(
    {
      a: { type: 'node', x: 14, y: 30, r: 7 },
      b: { type: 'node', x: 38, y: 30, r: 7 },
      c: { type: 'node', x: 62, y: 30, r: 7 },
      d: { type: 'node', x: 86, y: 30, r: 7 },
      ab: line([22, 30], [30, 30]),
      bc: line([46, 30], [54, 30]),
      cd: line([70, 30], [78, 30]),
    },
    ['a'],
    'Four nodes in a chain, each pointing to the next; the first one is the head.',
  ),
  'hash-chaining': sketch(
    {
      ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => [`h${i}`, line([14 + i * 18, 12], [26 + i * 18, 12])])),
      a: box(20, 24, 12, 8),
      b: box(56, 24, 12, 8),
      c: box(56, 38, 12, 8),
      d: box(56, 52, 12, 8),
      e: box(92, 24, 12, 8),
    },
    ['b', 'c', 'd'],
    'Five buckets as columns; three keys that landed in the same bucket hang in one chain.',
  ),
  'two-sum': sketch(
    {
      ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => [`a${i}`, box(22 + i * 14, 14, 10, 10)])),
      table: { type: 'area', x: 50, y: 44, w: 68, h: 18 },
      seen: box(36, 44, 10, 10),
      link: line([36, 38], [64, 20]),
    },
    ['a3', 'seen', 'link'],
    'A row of values above a table of values seen; one value finds its partner in the table.',
  ),
  fibonacci: sketch(
    Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [`f${i}`, box(15 + i * 14, 30, 11, 14)])),
    ['f3', 'f4', 'f5'],
    'A row of cells; the newest one is built from the two just before it.',
  ),
  'knapsack-01': sketch(
    Object.fromEntries([0, 1, 2].flatMap((r) => [0, 1, 2, 3, 4].map((c) => [`c${r}${c}`, box(22 + c * 14, 14 + r * 16, 11, 11)]))),
    ['c23', 'c13', 'c11'],
    'A table of items against capacities; one cell chooses between two cells in the row above.',
  ),
  lcs: sketch(
    Object.fromEntries([0, 1, 2].flatMap((r) => [0, 1, 2, 3, 4].map((c) => [`c${r}${c}`, box(22 + c * 14, 14 + r * 16, 11, 11)]))),
    ['c00', 'c11', 'c22', 'c23', 'c24'],
    'A table of two words; the walk back runs from the far corner through the matching letters.',
  ),
  'tree-traversals': sketch(
    {
      a: { type: 'node', x: 50, y: 10, r: 6 },
      b: { type: 'node', x: 30, y: 30, r: 6 },
      c: { type: 'node', x: 70, y: 30, r: 6 },
      d: { type: 'node', x: 18, y: 50, r: 5 },
      e: { type: 'node', x: 42, y: 50, r: 5 },
      ab: line([45, 14], [34, 26]),
      ac: line([55, 14], [66, 26]),
      bd: line([27, 35], [21, 45]),
      be: line([33, 35], [39, 45]),
    },
    ['a', 'b', 'd'],
    'A binary tree; the path from the root down the left side is marked, where a traversal begins.',
  ),
  'bst-insert': sketch(
    {
      a: { type: 'node', x: 50, y: 10, r: 6 },
      b: { type: 'node', x: 30, y: 30, r: 6 },
      c: { type: 'node', x: 70, y: 30, r: 6 },
      d: { type: 'node', x: 18, y: 50, r: 5 },
      e: { type: 'node', x: 42, y: 50, r: 5 },
      ab: line([45, 14], [34, 26]),
      ac: line([55, 14], [66, 26]),
      bd: line([27, 35], [21, 45]),
      be: line([33, 35], [39, 45]),
    },
    ['a', 'ab', 'b', 'be', 'e'],
    'A search tree; the path a new value took, left and then right, ends at the node it was attached as.',
  ),
  bfs: sketch(
    {
      a: { type: 'node', x: 16, y: 30, r: 6 },
      b: { type: 'node', x: 42, y: 12, r: 6 },
      c: { type: 'node', x: 42, y: 48, r: 6 },
      d: { type: 'node', x: 70, y: 12, r: 6 },
      e: { type: 'node', x: 84, y: 40, r: 6 },
      ab: line([21, 26], [37, 15]),
      ac: line([21, 34], [37, 45]),
      bd: line([48, 12], [64, 12]),
      cd: line([47, 44], [65, 16]),
      de: line([73, 17], [81, 35]),
    },
    ['b', 'c', 'ab', 'ac'],
    'A graph; the start and the ring of vertices one edge away from it are marked.',
  ),
  dfs: sketch(
    {
      a: { type: 'node', x: 16, y: 30, r: 6 },
      b: { type: 'node', x: 42, y: 12, r: 6 },
      c: { type: 'node', x: 42, y: 48, r: 6 },
      d: { type: 'node', x: 70, y: 12, r: 6 },
      e: { type: 'node', x: 84, y: 40, r: 6 },
      ab: line([21, 26], [37, 15]),
      ac: line([21, 34], [37, 45]),
      bd: line([48, 12], [64, 12]),
      cd: line([47, 44], [65, 16]),
      de: line([73, 17], [81, 35]),
    },
    ['ab', 'b', 'bd', 'd', 'de', 'e'],
    'A graph; one long path leading away from the start is marked.',
  ),
  dijkstra: sketch(
    {
      a: { type: 'node', x: 16, y: 30, r: 6 },
      b: { type: 'node', x: 42, y: 12, r: 6 },
      c: { type: 'node', x: 42, y: 48, r: 6 },
      d: { type: 'node', x: 70, y: 12, r: 6 },
      e: { type: 'node', x: 84, y: 40, r: 6 },
      ab: line([21, 26], [37, 15]),
      ac: line([21, 34], [37, 45]),
      bd: line([48, 12], [64, 12]),
      cd: line([47, 44], [65, 16]),
      de: line([73, 17], [81, 35]),
    },
    ['ac', 'c', 'cd', 'd'],
    'A graph with a cheaper route marked, going around rather than straight across.',
  ),
}
