import { Pencil } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import Bars from '../components/Bars.jsx'
import Dialog from '../components/Dialog.jsx'
import InputStudio from '../components/InputStudio.jsx'
import MetricsPanel from '../components/MetricsPanel.jsx'
import PlaybackControls from '../components/PlaybackControls.jsx'
import PseudocodePanel from '../components/PseudocodePanel.jsx'
import StructureInput from '../components/StructureInput.jsx'
import StructureView from '../components/StructureView.jsx'
import { buildRun } from '../engine/buildRun.js'
import { algorithms } from '../engine/registry.js'
import { usePlayback } from '../playback/usePlayback.js'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

function Select({ label, value, onChange, options }) {
  return (
    <label className="flex max-w-full items-center gap-2 text-sm">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`h-10 min-w-0 rounded-lg border border-line bg-bg px-2 text-text ${focusRing}`}
      >
        {options.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  )
}

const STEP_MS = 710 // at 1x (the Redesign Guide)

// `input` and `structures` hold the applied inputs. Input Studio replaces the object, which builds a new run.
export default function Visualizer({ algorithmId, setAlgorithmId, input, setInput, structures, setStructure }) {
  const [editing, setEditing] = useState(false)

  const entry = algorithms.find((a) => a.id === algorithmId)
  const applied = entry.input ? structures[entry.input] : input
  // The same array between renders: a new one would reset playback.
  const snapshots = useMemo(() => {
    const run = entry.input
      ? entry.run(applied.value)
      : entry.run(applied.values, entry.needsTarget ? applied.target : undefined)
    return buildRun(run).snapshots
  }, [entry, applied])
  const close = () => setEditing(false)
  const hasAux = useMemo(() => snapshots.some((s) => s.aux), [snapshots])

  const playback = usePlayback(snapshots, { stepMs: STEP_MS })
  const { snapshot, setSpeed, pause } = playback
  const edit = useCallback(() => {
    pause()
    setEditing(true)
  }, [pause])
  // Kept here, so that it survives a new run (which starts at 1x).
  const [speed, chooseSpeed] = useState(1)
  useEffect(() => setSpeed(speed), [setSpeed, speed])

  return (
    <div className="lab-width lab-page">
      <div className="flex flex-col gap-5 max-[720px]:gap-3.5">
        <h1 className="sr-only">Visualizer</h1>
        <div className="flex flex-wrap items-center gap-4">
          <Select label="Algorithm" value={algorithmId} onChange={setAlgorithmId} options={algorithms} />
          <p className="text-sm">Input: {applied.name}</p>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={edit}
            className={`inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-3 text-sm ${focusRing}`}
          >
            <Pencil size={16} aria-hidden="true" />
            Edit input
          </button>
        </div>
        {editing && (
          <Dialog title="Edit input" onClose={close}>
            {entry.input ? (
              <StructureInput
                key={entry.input}
                kind={entry.input}
                applied={applied}
                onApply={(next) => {
                  setStructure(entry.input, next)
                  close()
                }}
              />
            ) : (
              <InputStudio
                applied={input}
                entry={entry}
                onCancel={close}
                onApply={(next) => {
                  setInput(next)
                  close()
                }}
              />
            )}
          </Dialog>
        )}

        {/* DOM order is the mobile order in docs/DESIGN.md; wide screens place the panels on the right. */}
        <div className="grid gap-5 max-[720px]:gap-3.5 min-[941px]:grid-cols-[2fr_minmax(335px,1fr)] min-[941px]:grid-rows-[auto_1fr_auto]">
          <div className="min-w-0 min-[941px]:row-span-2">
            {entry.input ? (
              <StructureView key={entry.id} snapshots={snapshots} index={playback.index} speed={speed} />
            ) : (
              <Bars snapshot={snapshot} hasAux={hasAux} speed={speed} />
            )}
            {/* Announced when stepping, not on every tick of playback. */}
            <p aria-live={playback.isPlaying ? 'off' : 'polite'} className="mt-2 min-h-12 font-mono text-[14px]">
              {snapshot.explanation}
            </p>
          </div>
          <div className="min-w-0 min-[941px]:col-span-2 min-[941px]:row-start-3">
            <PlaybackControls playback={playback} speed={speed} onSpeedChange={chooseSpeed} onEdit={edit} />
          </div>
          <div className="min-w-0 min-[941px]:col-start-2 min-[941px]:row-start-2">
            <MetricsPanel entry={entry} snapshot={snapshot} index={playback.index} length={playback.length} />
          </div>
          <div className="min-w-0 min-[941px]:col-start-2 min-[941px]:row-start-1">
            <PseudocodePanel lines={entry.pseudocode} snapshots={snapshots} index={playback.index} />
          </div>
        </div>
      </div>
    </div>
  )
}
