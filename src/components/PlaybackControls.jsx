import { Pause, Play, RotateCcw, StepBack, StepForward } from 'lucide-react'
import { useId } from 'react'
import { SPEEDS } from '../playback/playbackController.js'
import { useShortcuts } from '../playback/useShortcuts.js'
import MetallicButton from './MetallicButton.jsx'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const iconButton = `grid size-10 place-items-center rounded-lg border border-line disabled:opacity-40 ${focusRing}`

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

  useShortcuts(playback)

  return (
    <div role="group" aria-label="Playback controls" className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <div className="flex gap-2">
        <button type="button" aria-label="Restart" onClick={restart} disabled={atStart} className={iconButton}>
          <RotateCcw size={18} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Step back" onClick={stepBack} disabled={atStart} className={iconButton}>
          <StepBack size={18} aria-hidden="true" />
        </button>
        <MetallicButton
          size="icon"
          aria-label={isPlaying ? 'Pause' : 'Play'}
          onClick={isPlaying ? pause : play}
          disabled={done}
        >
          <PlayIcon size={18} aria-hidden="true" />
        </MetallicButton>
        <button type="button" aria-label="Step forward" onClick={stepForward} disabled={done} className={iconButton}>
          <StepForward size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="flex min-w-64 flex-1 items-center gap-3">
        <span className="font-mono text-[14px] whitespace-nowrap tabular-nums">{position}</span>
        <input
          type="range"
          min="0"
          max={length - 1}
          value={index}
          onChange={(event) => seek(Number(event.target.value))}
          aria-label="Seek"
          aria-valuetext={position}
          className={`h-10 min-w-0 flex-1 accent-accent ${focusRing}`}
        />
      </div>

      <fieldset className="flex rounded-lg border border-line">
        <legend className="sr-only">Speed</legend>
        {SPEEDS.map((value) => (
          <label
            key={value}
            className="grid h-10 min-w-11 cursor-pointer place-items-center rounded-lg px-2 font-mono text-[14px] has-checked:bg-text has-checked:font-bold has-checked:text-bg has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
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
