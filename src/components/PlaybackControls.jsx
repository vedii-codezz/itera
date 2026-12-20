import { useEffect } from 'react'
import { SPEEDS } from '../playback/playbackController.js'
import { useShortcuts } from '../playback/useShortcuts.js'

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const button = `min-h-11 min-w-16 rounded-lg border px-3 text-sm font-semibold disabled:opacity-40 ${ring}`
const plain = `${button} border-line bg-bg`

/**
 * The shared player of the Visualizer, Race Mode and Approach Sketch.
 *
 * @param {{playback: ReturnType<typeof import('../playback/usePlayback.js').usePlayback>,
 *          speed: number, onSpeedChange: (speed: number) => void, onEdit?: () => void}} props
 *        `onEdit` opens the input, for the E key.
 */
export default function PlaybackControls({ playback, speed, onSpeedChange, onEdit }) {
  const { index, length, isPlaying, done, play, pause, stepForward, stepBack, restart, seek } = playback
  const atStart = index === 0
  const main = isPlaying ? 'Pause' : done && length > 1 ? 'Replay' : 'Play'

  useShortcuts(playback, { onEdit })

  // A hidden tab does not play on.
  useEffect(() => {
    const hide = () => document.hidden && pause()
    document.addEventListener('visibilitychange', hide)
    return () => document.removeEventListener('visibilitychange', hide)
  }, [pause])

  const act = () => {
    if (isPlaying) return pause()
    if (done) restart()
    play()
  }

  return (
    <div role="group" aria-label="Playback controls" className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={restart} disabled={atStart} className={plain}>
          Reset
        </button>
        <button type="button" onClick={stepBack} disabled={atStart} className={plain}>
          Back
        </button>
        <button type="button" onClick={act} disabled={length < 2} className={`${button} border-accent bg-accent/15 text-accent`}>
          {main}
        </button>
        <button type="button" onClick={stepForward} disabled={done} className={plain}>
          Next
        </button>
      </div>

      {/* Above the buttons on a small screen. */}
      <div className="flex min-w-48 flex-1 items-center gap-3 max-[720px]:order-first max-[720px]:basis-full">
        <input
          type="range"
          min="0"
          max={length - 1}
          value={index}
          onChange={(event) => {
            pause()
            seek(Number(event.target.value))
          }}
          aria-label="Timeline"
          aria-valuetext={`Step ${index + 1} of ${length}`}
          className={`h-11 min-w-0 flex-1 accent-accent ${ring}`}
        />
        <span data-position className="font-mono text-sm whitespace-nowrap tabular-nums">
          {index + 1} / {length}
        </span>
      </div>

      <select
        aria-label="Speed"
        value={speed}
        onChange={(event) => onSpeedChange(Number(event.target.value))}
        className={`min-h-11 rounded-lg border border-line bg-bg px-2 font-mono text-sm ${ring}`}
      >
        {SPEEDS.map((value) => (
          <option key={value} value={value}>
            {value}x
          </option>
        ))}
      </select>
    </div>
  )
}
