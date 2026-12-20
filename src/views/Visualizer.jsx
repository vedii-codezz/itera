import { Maximize2, Minimize2, Pencil, Shuffle } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import AlgorithmPicker from '../components/AlgorithmPicker.jsx'
import Bars from '../components/Bars.jsx'
import Dialog from '../components/Dialog.jsx'
import InputStudio from '../components/InputStudio.jsx'
import Inspector from '../components/Inspector.jsx'
import PlaybackControls from '../components/PlaybackControls.jsx'
import StructureInput from '../components/StructureInput.jsx'
import StructureView from '../components/StructureView.jsx'
import { randomSearch, shuffled } from '../data/shuffle.js'
import { buildRun } from '../engine/buildRun.js'
import { algorithms } from '../engine/registry.js'
import { usePlayback } from '../playback/usePlayback.js'
import NotFound from './NotFound.jsx'

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const action = `inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-sm font-semibold ${ring}`
const STEP_MS = 710 // at 1x (the Redesign Guide)
const LEGEND = [
  ['bg-muted', 'Waiting'],
  ['bg-active', 'Looking or moving'],
  ['bg-accent', 'In place'],
]

/** `/visualizer` shows the last algorithm; `/visualizer/:id` the one named. */
export default function Visualizer({ algorithmId, setAlgorithmId, ...props }) {
  const { id } = useParams()
  const entry = algorithms.find((a) => a.id === (id ?? algorithmId))

  // Remembered, for Input Studio and for the next visit.
  useEffect(() => {
    if (entry) setAlgorithmId(entry.id)
  }, [entry, setAlgorithmId])

  if (!entry) {
    return (
      <NotFound
        title="Algorithm not found"
        message="There is no visualizer at that address."
        links={[['/library', 'Back to the Algorithm Library']]}
      />
    )
  }
  return <Lab entry={entry} {...props} />
}

// `input` and `structures` hold the applied inputs. A new object builds a new run.
function Lab({ entry, input, setInput, structures, setStructure }) {
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [full, setFull] = useState(false)

  const applied = entry.input ? structures[entry.input] : input
  // The same array between renders: a new one would reset playback.
  const snapshots = useMemo(() => {
    const run = entry.input
      ? entry.run(applied.value)
      : entry.run(applied.values, entry.needsTarget ? applied.target : undefined)
    return buildRun(run).snapshots
  }, [entry, applied])
  const hasAux = useMemo(() => snapshots.some((s) => s.aux), [snapshots])

  const playback = usePlayback(snapshots, { stepMs: STEP_MS })
  const { snapshot, setSpeed, pause } = playback
  // Kept here, so that it survives a new run (which starts at 1x).
  const [speed, chooseSpeed] = useState(1)
  useEffect(() => setSpeed(speed), [setSpeed, speed])
  const edit = useCallback(() => {
    pause()
    setEditing(true)
  }, [pause])

  // Esc leaves full screen. A dialog takes its own Esc first.
  useEffect(() => {
    if (!full) return
    const leave = (event) => event.key === 'Escape' && !document.querySelector('dialog[open]') && setFull(false)
    window.addEventListener('keydown', leave)
    return () => window.removeEventListener('keydown', leave)
  }, [full])

  const search = entry.id === 'binary-search'
  const shuffle = () =>
    setInput(
      search
        ? { name: 'Random', ...randomSearch() }
        : { ...input, name: 'Shuffled', values: shuffled(input.values) },
    )
  const FullIcon = full ? Minimize2 : Maximize2

  return (
    <div className="lab-width lab-page">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <AlgorithmPicker entry={entry} onPick={(id) => navigate(`/visualizer/${id}`, { replace: true })} />
        <div className="flex flex-wrap items-center gap-2">
          <p className="mr-2 text-sm text-muted">Input: {applied.name}</p>
          {!entry.input && (
            <button type="button" onClick={shuffle} className={action}>
              <Shuffle size={16} aria-hidden="true" />
              {search ? 'Randomize' : 'Shuffle'}
            </button>
          )}
          <button type="button" aria-haspopup="dialog" onClick={edit} className={action}>
            <Pencil size={16} aria-hidden="true" />
            Edit input
          </button>
        </div>
      </div>

      {editing && (
        <Dialog title="Edit input" onClose={() => setEditing(false)}>
          {entry.input ? (
            <StructureInput
              key={entry.input}
              kind={entry.input}
              applied={applied}
              onApply={(next) => {
                setStructure(entry.input, next)
                setEditing(false)
              }}
            />
          ) : (
            <InputStudio
              applied={input}
              entry={entry}
              onCancel={() => setEditing(false)}
              onApply={(next) => {
                setInput(next)
                setEditing(false)
              }}
            />
          )}
        </Dialog>
      )}

      {/* The chart about two thirds; up to 940px the inspector comes after the player. */}
      <div className="grid items-start gap-5 max-[720px]:gap-3.5 min-[941px]:grid-cols-[2fr_minmax(335px,1fr)]">
        <div
          data-full={full || undefined}
          className={`flex min-w-0 flex-col gap-3 border border-line bg-surface p-4 ${full ? 'fixed inset-0 z-30 overflow-auto' : 'rounded-xl'}`}
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 max-[390px]:gap-x-2">
            {!entry.input && (
              <ul aria-label="Legend" className="flex flex-wrap gap-x-4 gap-y-1 text-sm max-[390px]:gap-x-2">
                {LEGEND.map(([color, label]) => (
                  <li key={label} className="flex items-center gap-1.5">
                    <span aria-hidden="true" className={`size-3 rounded-sm ${color}`} />
                    {label}
                  </li>
                ))}
              </ul>
            )}
            <button type="button" aria-pressed={full} onClick={() => setFull(!full)} className={`${action} ml-auto`}>
              <FullIcon size={16} aria-hidden="true" />
              {full ? 'Exit full screen' : 'Full screen'}
            </button>
          </div>
          {search && <p className="font-mono text-sm text-muted">Sorted copy of the input, target {input.target}</p>}
          {entry.input ? (
            <StructureView key={entry.id} snapshots={snapshots} index={playback.index} speed={speed} />
          ) : (
            <Bars
              snapshot={snapshot}
              hasAux={hasAux}
              speed={speed}
              input={input.values}
              plot={full ? Math.max(240, window.innerHeight - 420) : 240}
              dimOutside={search}
            />
          )}
          {/* Announced when stepping, not on every tick of playback. */}
          <p data-action aria-live={playback.isPlaying ? 'off' : 'polite'} className="min-h-12">
            {snapshot.explanation}
          </p>
          <PlaybackControls playback={playback} speed={speed} onSpeedChange={chooseSpeed} onEdit={edit} />
        </div>
        <Inspector entry={entry} snapshots={snapshots} index={playback.index} target={input.target} />
      </div>
    </div>
  )
}
