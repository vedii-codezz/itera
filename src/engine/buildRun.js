export const SNAPSHOT_CAP = 20000

function deepFreeze(value) {
  for (const child of Object.values(value)) {
    if (child && typeof child === 'object') deepFreeze(child)
  }
  return Object.freeze(value)
}

/**
 * Drains a generator into a frozen run, stopping at SNAPSHOT_CAP.
 * Each snapshot is cloned first, so a generator may reuse its own objects.
 *
 * @param {Generator<import('./types.js').Snapshot>} generator
 * @returns {import('./types.js').RunResult}
 */
export function buildRun(generator) {
  const snapshots = []
  let step = generator.next()
  while (!step.done && snapshots.length < SNAPSHOT_CAP) {
    snapshots.push(deepFreeze(structuredClone(step.value)))
    step = generator.next()
  }
  const truncated = !step.done
  if (truncated) generator.return()
  return { snapshots: Object.freeze(snapshots), truncated }
}
