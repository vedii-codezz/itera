import { Pencil, Shuffle } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import Cells from '../components/Cells.jsx'
import Dialog from '../components/Dialog.jsx'
import PlaybackControls from '../components/PlaybackControls.jsx'
import SketchCanvas from '../components/SketchCanvas.jsx'
import SketchInput from '../components/SketchInput.jsx'
import { pickExample, suggest } from '../data/patternHint.js'
import { patterns } from '../data/patterns.js'
import { WALKS } from '../data/walks.js'
import { usePlayback } from '../playback/usePlayback.js'
import { useSettings } from '../settings/useSettings.js'

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const action = `inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-sm font-semibold ${ring}`
const STEP_MS = 2400 // at 1x: time to read a caption

export default function Sketch() {
  const [problem, setProblem] = useState('')
  // A Library card names its pattern in the address.
  const [params] = useSearchParams()
  const asked = params.get('pattern')
  const [patternId, setPatternId] = useState(patterns.some((p) => p.id === asked) ? asked : patterns[0].id)
  const [inputs, setInputs] = useState(() => Object.fromEntries(Object.entries(WALKS).map(([id, w]) => [id, w.example])))
  const [editing, setEditing] = useState(false)
  const { reducedMotion } = useSettings()

  const pattern = patterns.find((p) => p.id === patternId)
  const { example, generic } = pickExample(pattern, problem)
  // The four worked patterns walk indexed cells; a named problem and the other patterns keep their sketch.
  const worked = example === pattern.examples[0] ? WALKS[patternId] : undefined
  const input = inputs[patternId]
  // The same run between renders: a new one would reset playback.
  const walk = useMemo(() => worked?.run(input), [worked, input])
  const frames = walk?.frames ?? example.keyframes

  const playback = usePlayback(frames, { stepMs: STEP_MS })
  const { index, length, pause, seek, setSpeed } = playback
  const frame = frames[Math.min(index, frames.length - 1)]
  const [speed, chooseSpeed] = useState(1)
  useEffect(() => setSpeed(speed), [setSpeed, speed])
  // EXTENSION POINT (V2, "draw as I type code", not built): a code box and a cue detector go here. The
  // detector maps the typed text to a keyframe index and calls `seek`. See docs/APPROACH_SKETCH.md, part 3.

  const edit = useCallback(() => {
    pause()
    setEditing(true)
  }, [pause])
  const apply = (next) => {
    setInputs({ ...inputs, [patternId]: next })
    setEditing(false)
  }

  const suggested = suggest(problem).map((id) => patterns.find((p) => p.id === id))

  return (
    <div className="lab-width lab-page">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="min-w-0">
          <span className="sr-only">Approach Sketch: </span>
          <select
            aria-label="Pattern"
            value={patternId}
            onChange={(event) => setPatternId(event.target.value)}
            className={`min-h-11 max-w-full cursor-pointer rounded-lg bg-bg font-serif text-text [field-sizing:content] ${ring}`}
          >
            {patterns.map((p) => (
              <option key={p.id} value={p.id} className="font-sans text-base">
                {p.name}
              </option>
            ))}
          </select>
        </h1>
        {worked && (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => apply(worked.random())} className={action}>
              <Shuffle size={16} aria-hidden="true" />
              New example
            </button>
            <button type="button" aria-haspopup="dialog" onClick={edit} className={action}>
              <Pencil size={16} aria-hidden="true" />
              Edit input
            </button>
          </div>
        )}
      </div>
      <p className="text-muted">When to use it: {pattern.when}</p>

      {editing && worked && (
        <Dialog title="Edit input" onClose={() => setEditing(false)}>
          <SketchInput applied={input} extra={worked.field} onApply={apply} onCancel={() => setEditing(false)} />
        </Dialog>
      )}

      <div className="grid items-start gap-5 max-[720px]:gap-3.5 min-[941px]:grid-cols-[2fr_minmax(335px,1fr)]">
        <div className="flex min-w-0 flex-col gap-3 rounded-xl border border-line bg-surface p-4">
          {walk ? (
            <>
              <p data-question className="font-mono text-sm text-muted uppercase">
                {walk.question}
              </p>
              <Cells values={walk.values} frame={frame} rowName={walk.rowName} />
              <p data-equation className="text-center font-mono text-[16px]">
                {frame.equation}
              </p>
            </>
          ) : (
            <>
              <p data-example>
                <span className="font-semibold">Example: {example.name}</span>
                {generic && <span className="text-muted"> (Showing a generic example)</span>}
              </p>
              <SketchCanvas
                keyframes={frames}
                index={Math.min(index, frames.length - 1)}
                reducedMotion={reducedMotion}
                label={`Particle sketch of ${pattern.name}, ${example.name}, step ${index + 1} of ${length}`}
              />
            </>
          )}
          <p aria-live="polite" data-caption className="min-h-12">
            {frame.caption}
          </p>
          <PlaybackControls playback={playback} speed={speed} onSpeedChange={chooseSpeed} onEdit={worked ? edit : undefined} />
        </div>

        <section aria-labelledby="steps-title" className="rounded-xl border border-line bg-surface p-4">
          <h2 id="steps-title" className="text-2xl">
            Walkthrough
          </h2>
          <ol className="mt-2 flex flex-col gap-1">
            {frames.map(({ title, caption }, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => {
                    pause()
                    seek(i)
                  }}
                  aria-current={i === index ? 'step' : undefined}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-lg border border-transparent p-2 text-left text-sm aria-[current=step]:border-accent aria-[current=step]:font-semibold ${ring}`}
                >
                  <span className="font-mono text-muted">{String(i + 1).padStart(2, '0')}</span>
                  {title ?? caption}
                </button>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section aria-label="Find a pattern" className="flex flex-col gap-2">
        <label className="flex flex-col gap-1">
          Problem (optional, kept only in this tab for reference)
          <textarea
            rows={3}
            value={problem}
            onChange={(event) => setProblem(event.target.value)}
            className={`rounded-lg border border-line bg-bg p-2 ${ring}`}
          />
        </label>
        <div aria-live="polite" className="flex flex-wrap items-center gap-2">
          {suggested.length > 0 && <span>Suggested:</span>}
          {suggested.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={p.id === patternId}
              onClick={() => setPatternId(p.id)}
              className={`${action} aria-pressed:underline`}
            >
              Use {p.name}
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
