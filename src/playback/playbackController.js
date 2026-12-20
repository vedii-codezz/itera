/** Duration of one step at 1x, in milliseconds. TODO: tune. */
export const STEP_MS = 600
export const SPEEDS = [0.25, 0.5, 1, 1.5, 2, 4]

// Wrapped, because browsers reject setTimeout called as another object's method.
const timers = {
  setTimeout: (fn, ms) => setTimeout(fn, ms),
  clearTimeout: (id) => clearTimeout(id),
}

/**
 * Moves an index over a finished run. Holds no algorithm logic and no React.
 *
 * @param {readonly import('../engine/types.js').Snapshot[]} snapshots at least one
 * @param {{scheduler?: {setTimeout: Function, clearTimeout: Function}, stepMs?: number}} [options]
 */
export function createPlayback(snapshots, { scheduler = timers, stepMs = STEP_MS } = {}) {
  const length = snapshots.length
  if (length === 0) throw new Error('Playback needs at least one snapshot.')

  const listeners = new Set()
  let timer = null
  const freeze = (index, isPlaying, speed) =>
    Object.freeze({ index, length, isPlaying, speed, done: index === length - 1 })
  let state = freeze(0, false, 1)

  // The state object is replaced only when something changes.
  function update(changes) {
    const { index, isPlaying, speed } = { ...state, ...changes }
    if (index === state.index && isPlaying === state.isPlaying && speed === state.speed) return
    state = freeze(index, isPlaying, speed)
    listeners.forEach((listener) => listener())
  }

  function cancel() {
    if (timer !== null) scheduler.clearTimeout(timer)
    timer = null
  }

  function schedule(speed = state.speed) {
    cancel()
    timer = scheduler.setTimeout(tick, stepMs / speed)
  }

  function tick() {
    timer = null
    const index = state.index + 1
    const isPlaying = index < length - 1
    if (isPlaying) schedule()
    update({ index, isPlaying })
  }

  const clamp = (index) => Math.min(Math.max(Math.trunc(index), 0), length - 1)

  function jump(index) {
    cancel()
    update({ index: clamp(index), isPlaying: false })
  }

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    play() {
      if (state.done || state.isPlaying) return
      schedule()
      update({ isPlaying: true })
    },
    pause() {
      cancel()
      update({ isPlaying: false })
    },
    stepForward: () => jump(state.index + 1),
    stepBack: () => jump(state.index - 1),
    restart: () => jump(0),
    /** Keeps playing from the new position, unless it is the end. */
    seek(index) {
      if (!Number.isFinite(index)) return
      const target = clamp(index)
      if (!state.isPlaying || target === length - 1) return jump(target)
      schedule()
      update({ index: target })
    },
    setSpeed(speed) {
      if (!SPEEDS.includes(speed)) throw new Error(`Speed must be one of ${SPEEDS.join(', ')}.`)
      if (speed === state.speed) return
      if (state.isPlaying) schedule(speed)
      update({ speed })
    },
  }
}
