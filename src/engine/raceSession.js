import { buildRun } from './buildRun.js'
import { algorithms } from './registry.js'

export const MIN_LANES = 2
export const MAX_LANES = 4
/** Race Mode compares sorting algorithms only (docs/SPEC.md). */
export const racers = algorithms.filter((a) => a.category === 'sorting')

/**
 * One finished run per lane, on the same input. The shared clock is playback over `timeline`,
 * the longest run: its index is the tick that every lane reads.
 *
 * @param {number[]} input
 * @param {string[]} algorithmIds 2 to 4 sorting algorithms
 * @returns {import('./types.js').RaceSession}
 */
export function createRaceSession(input, algorithmIds) {
  if (algorithmIds.length < MIN_LANES || algorithmIds.length > MAX_LANES) {
    throw new Error(`A race needs ${MIN_LANES} to ${MAX_LANES} lanes.`)
  }
  const lanes = algorithmIds.map((algorithmId) => {
    const entry = racers.find((a) => a.id === algorithmId)
    if (!entry) throw new Error(`Not a sorting algorithm: ${algorithmId}`)
    return { algorithmId, run: buildRun(entry.run(input)).snapshots }
  })
  const timeline = lanes.reduce((longest, { run }) => (run.length > longest.length ? run : longest), lanes[0].run)
  return { input, lanes, timeline }
}

/** Where a lane is at a shared tick. A finished lane stays on its last snapshot. */
export function laneAt({ run }, tick) {
  const index = Math.min(tick, run.length - 1)
  return { index, snapshot: run[index], finished: index === run.length - 1 }
}

/** The lanes with the fewest steps (more than one on a tie), once every lane has finished. */
export function winners({ lanes, timeline }, tick) {
  if (tick < timeline.length - 1) return []
  const fewest = Math.min(...lanes.map(({ run }) => run.length))
  return lanes.filter(({ run }) => run.length === fewest).map((lane) => lane.algorithmId)
}
