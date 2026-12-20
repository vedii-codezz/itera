import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { createPlayback } from './playbackController.js'

/**
 * Playback over a run, for views. A new `snapshots` array starts a new, paused playback.
 *
 * @param {readonly import('../engine/types.js').Snapshot[]} snapshots
 * @param {{scheduler?: {setTimeout: Function, clearTimeout: Function}, stepMs?: number}} [options]
 */
export function usePlayback(snapshots, { scheduler, stepMs } = {}) {
  const controller = useMemo(() => createPlayback(snapshots, { scheduler, stepMs }), [snapshots, scheduler, stepMs])
  const state = useSyncExternalStore(controller.subscribe, controller.getState, controller.getState)

  // Pause rather than destroy: StrictMode runs this cleanup and then reuses the controller.
  useEffect(() => () => controller.pause(), [controller])

  const { play, pause, stepForward, stepBack, restart, seek, setSpeed } = controller
  return { ...state, snapshot: snapshots[state.index], play, pause, stepForward, stepBack, restart, seek, setSpeed }
}
