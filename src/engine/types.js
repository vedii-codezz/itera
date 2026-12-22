// Shared shapes. Source of truth: docs/DATA_MODEL.md

/** @typedef {'compare'|'swap'|'write'|'pivot'|'pointer'|'range'|'sorted'|'found'|'best'|'target'} Role */
/** @typedef {{role: Role, indices?: number[], range?: [number, number], label?: string, gap?: number}} Highlight */
/** @typedef {{label: 'key'|'left'|'right', values: number[], start: number, next: number}} AuxBuffer */
/** @typedef {{array: readonly number[], highlights: readonly Highlight[], line: number,
 *             explanation: string, metrics: Readonly<Record<string, number>>, done: boolean,
 *             aux?: readonly AuxBuffer[]}} Snapshot */
/** A snapshot of anything but an array: `kind` says what `data` holds, and highlights mark item ids.
 *  `stack` and `queue`: {nodes: {id, value}[], size}. `list`: {nodes: {id, value, next}[], head, size}.
 *  `hash`: {buckets: {id, value}[][], size, row?: {id, value}[]}.
 *  `table`: {rows: string[], cols: string[], cells: (number|null)[][]}.
 *  `tree`: {root, nodes: {value, left, right}[], order: number[], depth, out: number[]}.
 *  `graph`: {vertices: string[], edges: {a, b, weight?}[], order: string[], queue? | stack? | dist?}.
 *  @typedef {{kind: 'stack'|'queue'|'list'|'hash'|'table'|'tree'|'graph', data: object,
 *             highlights: readonly {role: string, ids: string[], label?: string}[], line: number,
 *             explanation: string, metrics: Readonly<Record<string, number>>, done: boolean}} StructureSnapshot */
/** One language of an entry's `code`: `map[i]` is the 0-based line of `source` that pseudocode line `i` points at, or null.
 *  @typedef {{source: string, map: (number|null)[]}} CodeSample */
/** `input` names a kind in data/structureInputs.js; without it the algorithm takes an array. */
/** @typedef {{id: string, name: string, category: 'sorting'|'searching'|'array'|'structure'|'dp'|'tree'|'graph', input?: string, summary: string,
 *             about: string, useWhen: string, avoidWhen: string, stable?: boolean, inPlace?: boolean,
 *             complexity: {best: string, average: string, worst: string, space: string},
 *             pseudocode: string[], metrics: string[], needsTarget: boolean, requiresSorted: boolean,
 *             run: (values: number[], target?: number) => Generator<Snapshot>,
 *             code?: Record<string, CodeSample>}} AlgorithmEntry */
/** @typedef {{snapshots: readonly Snapshot[], truncated: boolean}} RunResult */
/** @typedef {{index: number, length: number, isPlaying: boolean, speed: 0.25|0.5|1|1.5|2|4, done: boolean}} PlaybackState */
/** @typedef {{input: number[], lanes: {algorithmId: string, run: readonly Snapshot[]}[],
 *             timeline: readonly Snapshot[]}} RaceSession */
/** @typedef {{id: string, name: string, values: number[], target: number}} Preset */

export {}
