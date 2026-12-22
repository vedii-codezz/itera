# Itera: Data Model

Client-side only. All data is in memory; nothing is stored.

## Relationships
```
Preset --fills--> input --+
                          +--> buildRun --> { snapshots, truncated }
                          |                 snapshots <--indexes-- PlaybackState
AlgorithmEntry -----------+

RaceSession: 1 input, 2-3 AlgorithmEntry, 1 run per lane, played by 1 PlaybackState
```

## AlgorithmEntry (static, in the registry)
| Field | Type | Notes |
|---|---|---|
| `id` | string | `bubble`, `insertion`, `merge`, `quick`, `binary-search`, `kadane`, `selection`, `heap-sort`, `counting-sort`, `stack`, `queue`, `singly-linked-list`, `hash-chaining`, `two-sum`, `fibonacci`, `knapsack-01`, `lcs`, `tree-traversals`, `bst-insert`, `bfs`, `dfs`, `dijkstra` |
| `name` | string | Display name |
| `category` | `'sorting' \| 'searching' \| 'array' \| 'structure' \| 'dp' \| 'tree' \| 'graph'` | Race Mode accepts `sorting` only |
| `input` | string, optional | A kind in `data/structureInputs.js`. Absent means a plain array; present, `run` takes the parsed value of that kind |
| `summary` | string | One-line idea, for the Algorithm Library |
| `about` | string | Plain-language explanation, for the detail page |
| `useWhen`, `avoidWhen` | string | When to use it, and when not to |
| `stable`, `inPlace` | boolean | Sorts only. Quick Sort counts as in place: only its call stack grows |
| `complexity` | `{ best, average, worst, space }` | Strings |
| `pseudocode` | string[] | `Snapshot.line` indexes into this |
| `code` | object (optional) | Real code, only for Bubble, Insertion, Merge, Quick, Binary Search and Kadane. One key per language id in `data/codeLanguages.js`; each is `{source: string, map: (number\|null)[]}`. `map[i]` is the 0-based line of `source` that pseudocode line `i` points at; `null` means the nearest mapped line is shown (`engine/codeLine.js`) |
| `metrics` | string[] | Keys this algorithm reports |
| `needsTarget` | boolean | True for Binary Search |
| `requiresSorted` | boolean | True for Binary Search; its generator sorts its own copy if needed |
| `run` | `function*(values, target?)` | Yields Snapshot; works on a copy of `values` |

## CatalogEntry (static, `data/catalog.js`)
| Field | Type | Notes |
|---|---|---|
| `id` | string | Unique; a visualized entry has its `AlgorithmEntry` id |
| `name`, `idea` | string | Display name and one line |
| `category`, `subcategory` | string | From the taxonomy; subcategory equals category where it is not divided |
| `alsoIn` | string[] | Other categories that list it |
| `time` | `{ best, average, worst }` | Strings |
| `space` | string | |
| `difficulty` | `'beginner' \| 'intermediate' \| 'advanced'` | |
| `prerequisites` | string[] | Catalog ids; no loops |
| `status` | `'visualized' \| 'sketch' \| 'planned'` | `visualized` is exactly the registry |
| `problems` | string[] | 2 to 4 names, no problem text |
| `stable`, `inPlace` | boolean | Sorts only |

## StructureSnapshot (anything but an array)
Same `line`, `explanation`, `metrics` and `done` as a Snapshot; `kind` and `data` replace `array`. Highlights are `{ role, ids, label? }`, and ids stay with their item from step to step.

| `kind` | `data` |
|---|---|
| `stack`, `queue` | `{ nodes: {id, value}[], size }` (`size`: the most it ever holds) |
| `list` | `{ nodes: {id, value, next}[], head, size }` |
| `hash` | `{ buckets: {id, value}[][], size, row? }` (`row`: the array of Two Sum) |
| `table` | `{ rows, cols, cells }`: names, and numbers or null. Cell ids are `c{row}-{col}` |
| `tree` | `{ root, nodes: {value, left, right}[], order, depth, out }`: values are unique and name their node; `order` and `depth` fix the drawing |
| `graph` | `{ vertices, edges: {a, b, weight?}[], order }` plus `queue`, `stack` or `dist` (null is infinity). Undirected |

Roles: `compare`, `swap`, `sorted`, `pivot`, `found`, plus `visit`, `enqueue`, `push`, `pop`, `collision`, `fill`, `path`, `relax`.

## Snapshot (immutable, one per step)
| Field | Type | Notes |
|---|---|---|
| `array` | number[] | State at this step |
| `highlights` | Highlight[] | See below |
| `line` | number | 0-based pseudocode line |
| `explanation` | string | One plain sentence |
| `metrics` | object | Running totals, keys from `AlgorithmEntry.metrics` |
| `done` | boolean | True only on the last Snapshot of a finished run |
| `aux` | AuxBuffer[]? | Values held outside `array`; omitted when there are none |

**AuxBuffer**: `{ label, values, start, next }`
- `label`: `key`, `left` or `right`.
- `values`: the lifted key, or one temporary half.
- `start`: array position the values were taken from.
- `next`: index in `values` of the first one not yet placed (the one being compared or placed next); `values.length` when all are placed.
- Insertion Sort sets it from "take the key" through the last compare or shift; not on the snapshot that places the key.
- Merge Sort sets it from "copy both halves" through the last write of that merge.
- No other algorithm sets it.

**Highlight**: `{ role, indices?: number[], range?: [start, end], gap?: number }` (range is inclusive)
Roles: `compare`, `swap`, `write`, `pivot`, `pointer`, `range`, `sorted`, `found`, `best`, `target`. `pointer` also has `label` (`low`, `mid`, `high`).
`target` has either `indices` or `gap`; `gap: i` means "before position `i`", from 0 to `array.length` (after the last value).

| Algorithm | Metric keys |
|---|---|
| Bubble Sort, Insertion Sort, Merge Sort, Quick Sort | `comparisons`, `writes` |
| Binary Search | `comparisons` |
| Kadane | `comparisons`, `currentSum`, `bestSum` |

### Algorithm variants
- Bubble Sort: early exit after a pass with no swaps; the inner loop shrinks each pass.
- Quick Sort: Lomuto partition, last element as pivot; `a[j] <= pivot` goes to the small side. Not stable.
- Merge Sort: top-down; `mid = floor((lo + hi) / 2)`, so the left half takes the extra element.
- Insertion Sort: shifts, not swaps.

### Binary Search rules
- A target is required (`needsTarget`). Without a finite number the generator throws, so `buildRun` throws.
- Unsorted input is sorted by the generator, on a copy; the first Snapshot then reads "Input sorted for Binary Search". Sorted input (duplicates allowed) has no notice.
- `mid = floor((low + high) / 2)`; one comparison per mid check.
- The last Snapshot says found (with a `found` highlight) or not found. With duplicates, any matching position is valid.
- Every Snapshot has one `target` highlight: all matching positions, or the `gap` where the target would be inserted. Working it out is not counted.

### Counting convention
- `comparisons` and `writes` are counted separately and both are shown.
- A write is one assignment into `array`; one swap = 2 writes.
- Assumed edge cases:
  - A swap of an index with itself is skipped (0 writes); Quick Sort still yields a snapshot for that step.
  - Insertion Sort: each shift is 1 write; placing the key is 1 write, or 0 if it did not move.
  - Insertion Sort: a value equal to the key is not shifted (stable).
  - Merge Sort: only writes back into `array` count, not copies into temporary buffers.
  - Merge Sort: every element of a merged segment is written back, including leftovers; ties take from the left half (stable).
  - Binary Search: the initial sort is not counted.
  - Comparisons count element values only, not index or loop checks.
  - Kadane: each "extend or restart" and "new best" check is 1 comparison.
  - Kadane starts with `current = best = a[0]` and loops from index 1, so comparisons are 2(n - 1). It restarts only if `a[i] > current + a[i]`, and a new best must be strictly larger.
  - Kadane on empty input (assumed; Input Studio never sends it): one done Snapshot with both sums 0.

## PlaybackState
| Field | Type | Notes |
|---|---|---|
| `index` | number | `0 .. length-1` |
| `length` | number | Snapshots in the run (longest lane in Race Mode) |
| `isPlaying` | boolean | False at the end |
| `done` | boolean | True when `index` is the last one |
| `speed` | `0.25 \| 0.5 \| 1 \| 1.5 \| 2 \| 4` | Multiplier |

Step duration at 1x: 710 ms in the Visualizer and Race Mode, 2400 ms in Approach Sketch, and `STEP_MS` = 600 ms (the default, used by the Landing page's demo). A step takes that time divided by `speed`.

Behavior (assumed, please confirm):
- Reaching the last Snapshot pauses. `play` then does nothing; use `restart` first.
- `stepForward`, `stepBack` and `restart` pause.
- `seek` clamps to the run and keeps playing, unless it lands on the end.
- A speed change while playing restarts the current step at the new duration.

## RaceSession
| Field | Type | Notes |
|---|---|---|
| `input` | number[] | Same for all lanes |
| `lanes` | `{ algorithmId, run: Snapshot[] }[]` | 2-3 different comparison sorts |
| `timeline` | Snapshot[] | The longest run. One `PlaybackState` over it is the shared clock; its `index` is the tick |

## Preset (static)
| Field | Type | Notes |
|---|---|---|
| `id` | string | |
| `name` | string | |
| `values` | number[] | 2 to 18 integers from -99 to 99 |
| `target` | number | Used by Binary Search; same range as values |

The 8 presets (fixed values, so runs are repeatable):

| `name` | `values` | `target` |
|---|---|---|
| Random | 64, 36, 82, 48, 95, 59, 26, 72, 42, 88, 54, 32 | 26 |
| Sorted | 3, 7, 11, 15, 19, 23, 27, 31, 35, 39, 43, 47 | 31 |
| Reversed | 47, 43, 39, 35, 31, 27, 23, 19, 15, 11, 7, 3 | 11 |
| Nearly sorted | 4, 8, 15, 12, 19, 23, 27, 35, 31, 39, 42, 46 | 23 |
| Few unique | 5, 20, 12, 5, 20, 12, 5, 12, 20, 5, 12, 20 | 12 |
| All equal | 15, 15, 15, 15, 15, 15, 15, 15, 15, 15 | 15 |
| Mixed signs | -2, 11, -4, 13, -5, 2, -8, 6, -1, 9, -7, 4 | 13 |
| Small | 9, 4, 17, 2, 12 | 8 (not found) |

## Schema (JSDoc)
```js
/** @typedef {'compare'|'swap'|'write'|'pivot'|'pointer'|'range'|'sorted'|'found'|'best'|'target'} Role */
/** @typedef {{role: Role, indices?: number[], range?: [number, number], label?: string, gap?: number}} Highlight */
/** @typedef {{label: 'key'|'left'|'right', values: number[], start: number, next: number}} AuxBuffer */
/** @typedef {{array: readonly number[], highlights: readonly Highlight[], line: number,
 *             explanation: string, metrics: Readonly<Record<string, number>>, done: boolean,
 *             aux?: readonly AuxBuffer[]}} Snapshot */
/** @typedef {{id: string, name: string, category: 'sorting'|'searching'|'array', summary: string,
 *             about: string, useWhen: string, avoidWhen: string, stable?: boolean, inPlace?: boolean,
 *             complexity: {best: string, average: string, worst: string, space: string},
 *             pseudocode: string[], metrics: string[], needsTarget: boolean, requiresSorted: boolean,
 *             run: (values: number[], target?: number) => Generator<Snapshot>}} AlgorithmEntry */
/** @typedef {{snapshots: readonly Snapshot[], truncated: boolean}} RunResult */
/** @typedef {{index: number, length: number, isPlaying: boolean, speed: 0.25|0.5|1|1.5|2|4, done: boolean}} PlaybackState */
/** @typedef {{input: number[], lanes: {algorithmId: string, run: readonly Snapshot[]}[],
 *             timeline: readonly Snapshot[]}} RaceSession */
/** @typedef {{id: string, name: string, values: number[], target: number}} Preset */
```

## Rules
- A Snapshot is never changed after it is yielded (copy the array, then freeze).
- Cap: 20,000 Snapshots per run (`SNAPSHOT_CAP`). A longer run is cut off and returns `truncated: true`.
- Input validation (integers, count, range) happens in Input Studio, before `buildRun`.
