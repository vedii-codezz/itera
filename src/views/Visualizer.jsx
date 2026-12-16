import { Pause, Play, RotateCcw, StepBack, StepForward } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import Bars from '../components/Bars.jsx'
import ThemeToggle from '../components/ThemeToggle.jsx'
import { presets } from '../data/presets.js'
import { buildRun } from '../engine/buildRun.js'
import { algorithms } from '../engine/registry.js'
import { usePlayback } from '../playback/usePlayback.js'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'
const iconButton = `grid size-10 place-items-center rounded-lg border border-border disabled:opacity-40 ${focusRing}`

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

// Temporary, minimal screen. Playback Controls, the panels and Input Studio are later tasks.
export default function Visualizer() {
  const [algorithmId, setAlgorithmId] = useState(algorithms[0].id)
  const [presetId, setPresetId] = useState(presets[0].id)

  // The same array between renders: a new one would reset playback.
  const snapshots = useMemo(() => {
    const entry = algorithms.find((a) => a.id === algorithmId)
    const preset = presets.find((p) => p.id === presetId)
    return buildRun(entry.run(preset.values, entry.needsTarget ? preset.target : undefined)).snapshots
  }, [algorithmId, presetId])
  const hasAux = useMemo(() => snapshots.some((s) => s.aux), [snapshots])

  const { snapshot, index, length, isPlaying, done, play, pause, stepForward, stepBack, restart } =
    usePlayback(snapshots)
  const PlayIcon = isPlaying ? Pause : Play

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col gap-4 px-4 py-4">
      <header className="flex items-center justify-between">
        <Link to="/" className={`font-semibold tracking-widest ${focusRing}`}>
          ITERA
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex flex-col gap-4">
        <h1 className="sr-only">Visualizer</h1>
        <div className="flex flex-wrap gap-4">
          <Select label="Algorithm" value={algorithmId} onChange={setAlgorithmId} options={algorithms} />
          <Select label="Input" value={presetId} onChange={setPresetId} options={presets} />
        </div>

        <Bars snapshot={snapshot} hasAux={hasAux} />

        <p className="min-h-12 font-mono text-sm">{snapshot.explanation}</p>

        <div className="flex items-center gap-2">
          <button type="button" aria-label="Restart" onClick={restart} disabled={index === 0} className={iconButton}>
            <RotateCcw size={18} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Step back" onClick={stepBack} disabled={index === 0} className={iconButton}>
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
          <span className="ml-2 font-mono text-sm tabular-nums">
            step {index + 1} / {length}
          </span>
        </div>
      </main>
    </div>
  )
}
