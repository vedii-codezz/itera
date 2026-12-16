import { Pencil } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import Bars from '../components/Bars.jsx'
import InputStudio from '../components/InputStudio.jsx'
import MetricsPanel from '../components/MetricsPanel.jsx'
import PlaybackControls from '../components/PlaybackControls.jsx'
import PseudocodePanel from '../components/PseudocodePanel.jsx'
import ThemeToggle from '../components/ThemeToggle.jsx'
import { presets } from '../data/presets.js'
import { buildRun } from '../engine/buildRun.js'
import { algorithms } from '../engine/registry.js'
import { usePlayback } from '../playback/usePlayback.js'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'

function Select({ label, value, onChange, options }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`h-10 rounded-lg border border-border bg-bg px-2 text-text ${focusRing}`}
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

export default function Visualizer() {
  const [algorithmId, setAlgorithmId] = useState(algorithms[0].id)
  // The applied input. Input Studio replaces the object, which builds a new run.
  const [input, setInput] = useState(presets[0])
  const [editing, setEditing] = useState(false)
  const editButton = useRef(null)
  const studioId = useId()

  const entry = algorithms.find((a) => a.id === algorithmId)
  // The same array between renders: a new one would reset playback.
  const snapshots = useMemo(
    () => buildRun(entry.run(input.values, entry.needsTarget ? input.target : undefined)).snapshots,
    [entry, input],
  )
  const hasAux = useMemo(() => snapshots.some((s) => s.aux), [snapshots])

  const playback = usePlayback(snapshots)
  const { snapshot, setSpeed } = playback
  // Kept here, so that it survives a new run (which starts at 1x).
  const [speed, chooseSpeed] = useState(1)
  useEffect(() => setSpeed(speed), [setSpeed, speed])

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-4 px-4 py-4">
      <header className="flex items-center justify-between">
        <Link to="/" className={`font-semibold tracking-widest ${focusRing}`}>
          ITERA
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex flex-col gap-4">
        <h1 className="sr-only">Visualizer</h1>
        <div className="flex flex-wrap items-center gap-4">
          <Select label="Algorithm" value={algorithmId} onChange={setAlgorithmId} options={algorithms} />
          <p className="text-sm">Input: {input.name}</p>
          <button
            type="button"
            ref={editButton}
            aria-expanded={editing}
            aria-controls={studioId}
            onClick={() => setEditing(!editing)}
            className={`inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm ${focusRing}`}
          >
            <Pencil size={16} aria-hidden="true" />
            Edit input
          </button>
        </div>
        <div id={studioId} hidden={!editing}>
          {editing && (
            <InputStudio
              applied={input}
              entry={entry}
              onApply={(next) => {
                setInput(next)
                setEditing(false)
                editButton.current.focus()
              }}
            />
          )}
        </div>

        {/* DOM order is the mobile order in docs/DESIGN.md; wide screens place the panels on the right. */}
        <div className="grid gap-4 min-[900px]:grid-cols-[2fr_1fr] min-[900px]:grid-rows-[auto_1fr_auto]">
          <div className="min-w-0 min-[900px]:row-span-2">
            <Bars snapshot={snapshot} hasAux={hasAux} />
            {/* Announced when stepping, not on every tick of playback. */}
            <p aria-live={playback.isPlaying ? 'off' : 'polite'} className="mt-2 min-h-12 font-mono text-sm">
              {snapshot.explanation}
            </p>
          </div>
          <div className="min-w-0 min-[900px]:col-span-2 min-[900px]:row-start-3">
            <PlaybackControls playback={playback} speed={speed} onSpeedChange={chooseSpeed} />
          </div>
          <div className="min-w-0 min-[900px]:col-start-2 min-[900px]:row-start-2">
            <MetricsPanel entry={entry} snapshot={snapshot} index={playback.index} length={playback.length} />
          </div>
          <div className="min-w-0 min-[900px]:col-start-2 min-[900px]:row-start-1">
            <PseudocodePanel lines={entry.pseudocode} snapshots={snapshots} index={playback.index} />
          </div>
        </div>
      </main>
    </div>
  )
}
