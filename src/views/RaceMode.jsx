import { CircleCheck, Pencil, Trophy } from 'lucide-react'
import { useCallback, useEffect, useId, useMemo, useState } from 'react'
import Bars from '../components/Bars.jsx'
import Dialog from '../components/Dialog.jsx'
import InputStudio from '../components/InputStudio.jsx'
import { LABELS } from '../components/metricLabels.js'
import PlaybackControls from '../components/PlaybackControls.jsx'
import { createRaceSession, laneAt, MIN_LANES, racers, winners } from '../engine/raceSession.js'
import { usePlayback } from '../playback/usePlayback.js'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
// Particles for all lanes together; each lane gets an equal share, so four lanes draw fewer each.
const RACE_PARTICLES = 24000
const STEP_MS = 710 // at 1x (the Redesign Guide)

function Lane({ lane, tick, won, hasAux, speed, budget }) {
  const titleId = useId()
  const entry = racers.find((a) => a.id === lane.algorithmId)
  const { index, snapshot, finished } = laneAt(lane, tick)
  const rows = [
    ...entry.metrics.map((key) => [LABELS[key] ?? key, snapshot.metrics[key]]),
    ['Step', `${index + 1} / ${lane.run.length}`],
  ]

  return (
    <section
      aria-labelledby={titleId}
      data-winner={won || undefined}
      className={`flex min-w-0 flex-col gap-2 rounded-xl border bg-surface p-4 ${won ? 'border-accent' : 'border-line'}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={titleId} className="font-semibold">
          {entry.name}
        </h2>
        {won && (
          <p className="flex items-center gap-1 text-sm font-bold">
            <Trophy size={16} aria-hidden="true" />
            Fewest steps
          </p>
        )}
      </div>
      {/* The particle canvas is opaque in the page colour, so the plot gets that background. */}
      <div className="rounded-lg bg-bg">
        <Bars snapshot={snapshot} hasAux={hasAux} speed={speed} budget={budget} />
      </div>
      <dl className="mt-auto text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-muted">{label}</dt>
            <dd className="font-mono text-[14px] tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="flex items-center gap-1 text-sm font-semibold">
        {finished ? (
          <>
            <CircleCheck size={16} aria-hidden="true" />
            Finished in {lane.run.length} steps
          </>
        ) : (
          'Not finished'
        )}
      </p>
    </section>
  )
}

// `ids` is held by App, so that the Algorithm Library can add a lane.
export default function RaceMode({ input, setInput, ids, setIds }) {
  const [editing, setEditing] = useState(false)

  // The same session between renders: a new one would reset playback.
  const session = useMemo(() => createRaceSession(input.values, ids), [input, ids])
  // One value for every lane, so that their baselines line up.
  const hasAux = useMemo(() => session.lanes.some(({ run }) => run.some((s) => s.aux)), [session])
  const playback = usePlayback(session.timeline, { stepMs: STEP_MS })
  const { setSpeed, pause } = playback
  const edit = useCallback(() => {
    pause()
    setEditing(true)
  }, [pause])
  // Kept here, so that it survives a new session (which starts at 1x).
  const [speed, chooseSpeed] = useState(1)
  useEffect(() => setSpeed(speed), [setSpeed, speed])

  const won = winners(session, playback.index)
  const wonNames = racers.filter((a) => won.includes(a.id)).map((a) => a.name)

  // Rebuilt from the registry, so that lanes keep its order.
  const toggle = (id) =>
    setIds(racers.map((a) => a.id).filter((other) => (other === id ? !ids.includes(id) : ids.includes(other))))

  return (
    <div className="lab-width lab-page">
      <h1 className="sr-only">Race Mode</h1>
      <div className="flex flex-wrap items-center gap-4">
        <fieldset className="flex flex-wrap items-center gap-x-4 text-sm">
          <legend className="sr-only">Lanes</legend>
          {racers.map(({ id, name }) => (
            <label key={id} className="flex min-h-10 items-center gap-2">
              <input
                type="checkbox"
                checked={ids.includes(id)}
                disabled={ids.includes(id) && ids.length === MIN_LANES}
                onChange={() => toggle(id)}
                className={`size-4 accent-accent ${focusRing}`}
              />
              {name}
            </label>
          ))}
        </fieldset>
        <p className="text-sm">Input: {input.name}</p>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={edit}
          className={`inline-flex min-h-10 items-center gap-2 rounded-lg border border-line px-3 text-sm ${focusRing}`}
        >
          <Pencil size={16} aria-hidden="true" />
          Edit input
        </button>
      </div>
      <p className="text-sm text-muted">
        Pick at least {MIN_LANES}. Only the sorting algorithms are offered: Race Mode compares sorts.
      </p>
      {editing && (
        <Dialog title="Edit input" onClose={() => setEditing(false)}>
          <InputStudio
            applied={input}
            // A sorting entry, so there is no target field.
            entry={racers[0]}
            onCancel={() => setEditing(false)}
            onApply={(next) => {
              setInput(next)
              setEditing(false)
            }}
          />
        </Dialog>
      )}

      <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(17rem,100%),1fr))]">
        {session.lanes.map((lane) => (
          <Lane key={lane.algorithmId} lane={lane} tick={playback.index} won={won.includes(lane.algorithmId)}
            hasAux={hasAux}
            speed={speed}
            budget={Math.floor(RACE_PARTICLES / session.lanes.length)}
          />
        ))}
      </div>

      {/* Always in the page, so that screen readers notice the result appearing. */}
      <p aria-live="polite" className="min-h-6 font-semibold">
        {won.length > 0 && `${won.length > 1 ? 'Tie' : 'Winner'}: ${wonNames.join(' and ')}, with the fewest steps.`}
      </p>
      <p className="text-sm text-muted">
        A step is one snapshot, not equal CPU time: compare the counts, not only who finishes first.
      </p>
      <PlaybackControls playback={playback} speed={speed} onSpeedChange={chooseSpeed} onEdit={edit} />
    </div>
  )
}
