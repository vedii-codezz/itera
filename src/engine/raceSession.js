import { buildRun } from './buildRun.js'
import { algorithms } from './registry.js'

export const MIN_LANES = 2
export const MAX_LANES = 3
// The six comparison sorts. Counting Sort never compares two values, so its counts would not be comparable.
const RACER_IDS = ['bubble', 'insertion', 'merge', 'quick', 'selection', 'heap-sort']
export const racers = algorithms.filter((a) => RACER_IDS.includes(a.id))

/**
 * One finished run per lane, on the same input. The shared clock is playback over `timeline`,
 * the longest run: its index is the tick that every lane reads.
 *
 * @param {number[]} input
 * @param {string[]} algorithmIds two or three different sorts
 * @returns {import('./types.js').RaceSession}
 */
export function createRaceSession(input, algorithmIds) {
  if (algorithmIds.length < MIN_LANES || algorithmIds.length > MAX_LANES || new Set(algorithmIds).size < algorithmIds.length) {
    throw new Error(`A race needs ${MIN_LANES} to ${MAX_LANES} different lanes.`)
  }
  const lanes = algorithmIds.map((algorithmId) => {
    const entry = racers.find((a) => a.id === algorithmId)
    if (!entry) throw new Error(`Not a sorting algorithm: ${algorithmId}`)
    return { algorithmId, run: buildRun(entry.run([...input])).snapshots }
  })
  const timeline = lanes.reduce((longest, { run }) => (run.length > longest.length ? run : longest), lanes[0].run)
  return { input, lanes, timeline }
}

/** Where a lane is at a shared tick. A finished lane stays on its last snapshot. */
export function laneAt({ run }, tick) {
  const index = Math.min(tick, run.length - 1)
  return { index, snapshot: run[index], finished: index === run.length - 1 }
}

/**
 * The lanes tied for the fewest comparisons and for the fewest writes, once every lane has finished.
 *
 * @returns {Record<'comparisons'|'writes', {count: number, ids: string[]}> | null}
 */
export function fewest({ lanes, timeline }, tick) {
  if (tick < timeline.length - 1) return null
  const least = (key) => {
    const counts = lanes.map(({ algorithmId, run }) => [algorithmId, run.at(-1).metrics[key]])
    const count = Math.min(...counts.map(([, value]) => value))
    return { count, ids: counts.filter(([, value]) => value === count).map(([id]) => id) }
  }
  return { comparisons: least('comparisons'), writes: least('writes') }
}
