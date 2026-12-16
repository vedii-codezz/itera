import { Pause, Play, RotateCcw, StepBack, StepForward } from 'lucide-react'
import { useEffect, useId } from 'react'
import { SPEEDS } from '../playback/playbackController.js'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'
const iconButton = `grid size-10 place-items-center rounded-lg border border-border disabled:opacity-40 ${focusRing}`

// Where a key already means something else: typing, or a button's or select's own action.
function keyIsTaken(event) {
  const { target, key } = event
  if (!(target instanceof Element)) return false
  if (target.closest('select, textarea, [contenteditable], input:not([type="range"], [type="radio"])')) return true
  // Space clicks a focused button or link. Arrows change a focused radio.
  return key === ' ' ? Boolean(target.closest('button, a')) : target.matches('[type="radio"]')
}

/**
 * @param {{playback: ReturnType<typeof import('../playback/usePlayback.js').usePlayback>,
 *          speed: number, onSpeedChange: (speed: number) => void}} props
 */
export default function PlaybackControls({ playback, speed, onSpeedChange }) {
  const { index, length, isPlaying, done, play, pause, stepForward, stepBack, restart, seek } = playback
  const speedName = useId()
  const atStart = index === 0
  const PlayIcon = isPlaying ? Pause : Play
  const position = `Step ${index + 1} / ${length}`

  // On window, because after page load the focus is on the body.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || keyIsTaken(event)) return
      if (event.key === ' ') {
        if (!event.repeat) (isPlaying ? pause : play)()
      } else if (event.key === 'ArrowLeft') stepBack()
      else if (event.key === 'ArrowRight') stepForward()
      else return
      event.preventDefault() // no page scroll, and no second step from a focused slider
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isPlaying, play, pause, stepBack, stepForward])

  return (
    <div role="group" aria-label="Playback controls" className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <div className="flex gap-2">
        <button type="button" aria-label="Restart" onClick={restart} disabled={atStart} className={iconButton}>
          <RotateCcw size={18} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Step back" onClick={stepBack} disabled={atStart} className={iconButton}>
          <StepBack size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={isPlaying ? 'Pause' : 'Play'}
          onClick={isPlaying ? pause : play}
          disabled={done}
          className={iconButton}
        >
          <PlayIcon size={18} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Step forward" onClick={stepForward} disabled={done} className={iconButton}>
          <StepForward size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="flex min-w-64 flex-1 items-center gap-3">
        <span className="font-mono text-sm whitespace-nowrap tabular-nums">{position}</span>
        <input
          type="range"
          min="0"
          max={length - 1}
          value={index}
          onChange={(event) => seek(Number(event.target.value))}
          aria-label="Seek"
          aria-valuetext={position}
          className={`h-10 min-w-0 flex-1 accent-text ${focusRing}`}
        />
      </div>

      <fieldset className="flex rounded-lg border border-border">
        <legend className="sr-only">Speed</legend>
        {SPEEDS.map((value) => (
          <label
            key={value}
            className="grid h-10 min-w-11 cursor-pointer place-items-center rounded-lg px-2 font-mono text-sm has-checked:bg-text has-checked:font-bold has-checked:text-bg has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus"
          >
            <input
              type="radio"
              name={speedName}
              value={value}
              checked={speed === value}
              onChange={() => onSpeedChange(value)}
              className="sr-only"
            />
            {value}x
          </label>
        ))}
      </fieldset>
    </div>
  )
}
