import { CircleCheck, ListChecks, Pencil } from 'lucide-react'
import { useCallback, useEffect, useId, useMemo, useState } from 'react'
import Bars from '../components/Bars.jsx'
import DiagramLegend from '../components/DiagramLegend.jsx'
import Dialog from '../components/Dialog.jsx'
import InputStudio from '../components/InputStudio.jsx'
import PlaybackControls from '../components/PlaybackControls.jsx'
import { createRaceSession, fewest, laneAt, MAX_LANES, MIN_LANES, racers } from '../engine/raceSession.js'
import { usePlayback } from '../playback/usePlayback.js'

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const action = `inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-sm font-semibold ${ring}`
const STEP_MS = 710 // at 1x (the Redesign Guide)
// Written out in full so Tailwind can find the class names.
const COLUMNS = { 2: 'min-[721px]:grid-cols-2', 3: 'min-[721px]:grid-cols-3' }
const nameOf = (id) => racers.find((a) => a.id === id).name
const list = new Intl.ListFormat('en')

function Lane({ lane, tick, hasAux, speed, input }) {
  const titleId = useId()
  const { index, snapshot, finished } = laneAt(lane, tick)
  const rows = [
    ['Comparisons', snapshot.metrics.comparisons],
    ['Writes', snapshot.metrics.writes],
    ['Steps', index + 1],
  ]

  return (
    <section
      aria-labelledby={titleId}
      className="flex min-w-0 flex-col gap-2 rounded-xl border border-line bg-surface p-4"
    >
      <div className="flex min-h-14 flex-wrap content-start items-baseline justify-between gap-x-2">
        <h2 id={titleId} className="!font-sans font-semibold">
          {nameOf(lane.algorithmId)}
        </h2>
        <p className="font-mono text-sm text-muted">{lane.run.length} steps</p>
        {finished && (
          <p data-finished className="flex w-full items-center gap-1 text-sm font-semibold text-state-sorted">
            <CircleCheck size={16} aria-hidden="true" />
            Finished
          </p>
        )}
      </div>
      <Bars snapshot={snapshot} hasAux={hasAux} speed={speed} input={input} plot={140} />
      {/* Room for two lines, so that the counts of all lanes stay level. */}
      <p data-action className="min-h-12 text-sm">
        {snapshot.explanation}
      </p>
      <dl className="mt-auto text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-muted">{label}</dt>
            <dd className="font-mono tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/** The choice of lanes: a draft, applied only if it holds two or three. */
function LanePicker({ ids, onApply, onCancel }) {
  const [draft, setDraft] = useState(ids)
  const [error, setError] = useState('')
  const submit = (event) => {
    event.preventDefault()
    if (draft.length < MIN_LANES || draft.length > MAX_LANES) {
      return setError(`Choose ${MIN_LANES} or ${MAX_LANES} algorithms: ${draft.length} chosen.`)
    }
    // In registry order, whatever the order they were ticked in.
    onApply(racers.map((a) => a.id).filter((id) => draft.includes(id)))
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <fieldset className="grid sm:grid-cols-2">
        <legend className="mb-2 text-sm text-muted">
          {MIN_LANES} or {MAX_LANES} of the six comparison sorts.
        </legend>
        {racers.map(({ id, name }) => (
          <label key={id} className="flex min-h-11 items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={draft.includes(id)}
              onChange={() => {
                setError('')
                setDraft(draft.includes(id) ? draft.filter((other) => other !== id) : [...draft, id])
              }}
              className={`size-4 accent-accent ${ring}`}
            />
            {name}
          </label>
        ))}
      </fieldset>
      {error && (
        <p role="alert" className="text-sm font-semibold">
          {error}
        </p>
      )}
      <div className="flex gap-3">
        <button type="submit" className={action}>
          Apply
        </button>
        <button type="button" onClick={onCancel} className={action}>
          Cancel
        </button>
      </div>
    </form>
  )
}

// `ids` is held by App, so that the Algorithm Library can add a lane.
export default function RaceMode({ input, setInput, ids, setIds }) {
  const [dialog, setDialog] = useState(null) // 'lanes' | 'input'

  // The same session between renders: a new one would reset playback.
  const session = useMemo(() => createRaceSession(input.values, ids), [input, ids])
  // One value for every lane, so that their baselines line up.
  const hasAux = useMemo(() => session.lanes.some(({ run }) => run.some((s) => s.aux)), [session])
  const playback = usePlayback(session.timeline, { stepMs: STEP_MS })
  const { setSpeed, pause } = playback
  const open = useCallback(
    (which) => {
      pause()
      setDialog(which)
    },
    [pause],
  )
  const edit = useCallback(() => open('input'), [open])
  const close = () => setDialog(null)
  // Kept here, so that it survives a new session (which starts at 1x).
  const [speed, chooseSpeed] = useState(1)
  useEffect(() => setSpeed(speed), [setSpeed, speed])

  const best = fewest(session, playback.index)
  const summary = (key) => `Fewest ${key}: ${list.format(best[key].ids.map(nameOf))} (${best[key].count}).`

  return (
    <div className="lab-width lab-page">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1>Race Mode</h1>
        <div className="flex flex-wrap items-center gap-2">
          <p className="mr-2 text-sm text-muted">Input: {input.name}</p>
          <button type="button" aria-haspopup="dialog" onClick={() => open('lanes')} className={action}>
            <ListChecks size={16} aria-hidden="true" />
            Choose algorithms
          </button>
          <button type="button" aria-haspopup="dialog" onClick={edit} className={action}>
            <Pencil size={16} aria-hidden="true" />
            Edit input
          </button>
        </div>
      </div>

      {dialog === 'lanes' && (
        <Dialog title="Choose algorithms" onClose={close}>
          <LanePicker
            ids={ids}
            onCancel={close}
            onApply={(next) => {
              setIds(next)
              close()
            }}
          />
        </Dialog>
      )}
      {dialog === 'input' && (
        <Dialog title="Edit input" onClose={close}>
          <InputStudio
            applied={input}
            // A sorting entry, so there is no target field.
            entry={racers[0]}
            onCancel={close}
            onApply={(next) => {
              setInput(next)
              close()
            }}
          />
        </Dialog>
      )}

      {/* The same key as the Visualizer: one colour and one shape for each state. */}
      <DiagramLegend />

      <div className={`grid gap-5 max-[720px]:gap-3.5 ${COLUMNS[session.lanes.length]}`}>
        {session.lanes.map((lane) => (
          <Lane key={lane.algorithmId} lane={lane} tick={playback.index} hasAux={hasAux} speed={speed} input={input.values} />
        ))}
      </div>

      {/* Always in the page, so that screen readers notice the result appearing. */}
      <p aria-live="polite" data-result className="min-h-6 font-semibold">
        {best && `${summary('comparisons')} ${summary('writes')}`}
      </p>
      <p className="text-sm text-muted">Steps are animation events, not CPU time.</p>
      {/* The player stays at the foot of the screen; the result is above it in the page. */}
      <div className="sticky bottom-0 z-10 border-t border-line bg-bg py-2">
        <PlaybackControls playback={playback} speed={speed} onSpeedChange={chooseSpeed} onEdit={edit} />
      </div>
    </div>
  )
}
