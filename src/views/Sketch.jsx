import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { useEffect, useState, useSyncExternalStore } from 'react'
import SketchCanvas from '../components/SketchCanvas.jsx'
import { pickExample, suggest } from '../data/patternHint.js'
import { patterns } from '../data/patterns.js'
import { usePlayback } from '../playback/usePlayback.js'
import { useShortcuts } from '../playback/useShortcuts.js'

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const button = `inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 disabled:opacity-40 ${ring}`
// Slow enough to read a caption during auto-play.
const AUTO_SPEED = 0.25

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'
const subscribe = (onChange) => {
  const media = window.matchMedia?.(reducedMotionQuery)
  media?.addEventListener('change', onChange)
  return () => media?.removeEventListener('change', onChange)
}
const prefersReducedMotion = () => window.matchMedia?.(reducedMotionQuery).matches ?? true

export default function Sketch() {
  const [problem, setProblem] = useState('')
  const [patternId, setPatternId] = useState(patterns[0].id)
  const reducedMotion = useSyncExternalStore(subscribe, prefersReducedMotion)
  const pattern = patterns.find((p) => p.id === patternId)
  const { name, when } = pattern
  const { example, generic } = pickExample(pattern, problem)
  const { keyframes } = example
  const playback = usePlayback(keyframes)
  const { index, length, isPlaying, done, play, pause, stepForward, stepBack, restart, seek, setSpeed } = playback
  useShortcuts(playback)
  useEffect(() => setSpeed(AUTO_SPEED), [setSpeed])
  // EXTENSION POINT (V2, "draw as I type code", not built): a code box and a cue detector go here. The
  // detector maps the typed text to a keyframe index and calls `seek`. See docs/APPROACH_SKETCH.md, part 3.

  const suggested = suggest(problem).map((id) => patterns.find((p) => p.id === id))
  const PlayIcon = isPlaying ? Pause : Play

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4">
      <h1 className="text-2xl font-semibold">Approach Sketch</h1>

      <div className="grid gap-4 min-[900px]:grid-cols-2">
        <label className="flex flex-col gap-1">
          Problem (optional, kept only in this tab for reference)
          <textarea
            rows={3}
            value={problem}
            onChange={(event) => setProblem(event.target.value)}
            className={`rounded-lg border border-line bg-bg p-2 ${ring}`}
          />
        </label>
        <div className="flex flex-col gap-2">
          <label className="flex flex-col gap-1">
            Pattern
            <select
              value={patternId}
              onChange={(event) => setPatternId(event.target.value)}
              className={`min-h-10 rounded-lg border border-line bg-bg px-2 ${ring}`}
            >
              {patterns.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <p className="text-muted">When to use it: {when}</p>
          <div aria-live="polite" className="flex flex-wrap items-center gap-2">
            {suggested.length > 0 && <span>Suggested:</span>}
            {suggested.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={p.id === patternId}
                onClick={() => setPatternId(p.id)}
                className={`${button} border-line aria-pressed:font-bold aria-pressed:underline`}
              >
                Use {p.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 min-[900px]:grid-cols-3">
        <div className="flex flex-col gap-3 min-[900px]:col-span-2">
          <p data-example>
            <span className="font-semibold">Example: {example.name}</span>
            {generic && <span className="text-muted"> (Showing a generic example)</span>}
          </p>
          <SketchCanvas
            {...{ keyframes, index, reducedMotion }}
            label={`Particle sketch of ${name}, ${example.name}, step ${index + 1} of ${length}`}
          />
          <p aria-live="polite" data-caption className="min-h-12">
            {keyframes[index].caption}
          </p>
          <div role="group" aria-label="Step controls" className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={stepBack} disabled={index === 0} className={`${button} border-line`}>
              <ChevronLeft size={18} aria-hidden="true" />
              Previous
            </button>
            <button type="button" onClick={stepForward} disabled={done} className={`${button} border-accent bg-accent font-semibold text-bg`}>
              Next
              <ChevronRight size={18} aria-hidden="true" />
            </button>
            <button type="button" onClick={isPlaying ? pause : play} disabled={done} className={`${button} border-line`}>
              <PlayIcon size={18} aria-hidden="true" />
              {isPlaying ? 'Pause' : 'Auto-play'}
            </button>
            <button type="button" onClick={restart} disabled={index === 0} className={`${button} border-line`}>
              <RotateCcw size={18} aria-hidden="true" />
              Restart
            </button>
            <span className="font-mono text-[14px] tabular-nums">
              Step {index + 1} / {length}
            </span>
          </div>
        </div>

        <section aria-labelledby="steps-title">
          <h2 id="steps-title" className="text-xl font-semibold">
            Steps
          </h2>
          <ol className="mt-2 flex flex-col gap-1">
            {keyframes.map(({ caption }, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => seek(i)}
                  aria-current={i === index ? 'step' : undefined}
                  className={`flex min-h-10 w-full gap-2 rounded-lg border border-transparent p-2 text-left hover:bg-surface aria-[current=step]:border-accent aria-[current=step]:font-semibold ${ring}`}
                >
                  <span className="font-mono text-[14px] leading-[1.8]">{i + 1}.</span>
                  {caption}
                </button>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  )
}
