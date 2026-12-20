import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import PlaybackControls from '../components/PlaybackControls.jsx'
import SketchCanvas from '../components/SketchCanvas.jsx'
import { pickExample, suggest } from '../data/patternHint.js'
import { patterns } from '../data/patterns.js'
import { usePlayback } from '../playback/usePlayback.js'
import { useSettings } from '../settings/useSettings.js'

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const button = `inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 disabled:opacity-40 ${ring}`
const STEP_MS = 2400 // at 1x: time to read a caption

export default function Sketch() {
  const [problem, setProblem] = useState('')
  // A Library card names its pattern in the address.
  const [params] = useSearchParams()
  const asked = params.get('pattern')
  const [patternId, setPatternId] = useState(patterns.some((p) => p.id === asked) ? asked : patterns[0].id)
  const { reducedMotion } = useSettings()
  const pattern = patterns.find((p) => p.id === patternId)
  const { name, when } = pattern
  const { example, generic } = pickExample(pattern, problem)
  const { keyframes } = example
  const playback = usePlayback(keyframes, { stepMs: STEP_MS })
  const { index, length, pause, seek, setSpeed } = playback
  const [speed, chooseSpeed] = useState(1)
  useEffect(() => setSpeed(speed), [setSpeed, speed])
  // EXTENSION POINT (V2, "draw as I type code", not built): a code box and a cue detector go here. The
  // detector maps the typed text to a keyframe index and calls `seek`. See docs/APPROACH_SKETCH.md, part 3.

  const suggested = suggest(problem).map((id) => patterns.find((p) => p.id === id))

  return (
    <div className="lab-width lab-page">
      <h1>Approach Sketch</h1>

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
          <PlaybackControls playback={playback} speed={speed} onSpeedChange={chooseSpeed} />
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
                  onClick={() => {
                    pause()
                    seek(i)
                  }}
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
