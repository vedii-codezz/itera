import { ArrowDownNarrowWide, Search, Shuffle } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { presets } from '../data/presets.js'
import { randomValues } from '../data/randomValues.js'
import { buildRun } from '../engine/buildRun.js'
import { algorithms } from '../engine/registry.js'
import { usePlayback } from '../playback/usePlayback.js'
import Bars from './Bars.jsx'
import { watchVisibility } from './particleRenderer.js'

const SIZE = 10 // few enough for a whole sort to stay short
const SPEED = 2
const PARTICLES = 6000 // half below 640px (BarParticles)
const run = (id) => algorithms.find((a) => a.id === id).run
const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const button = `inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-4 ${ring}`

/** The Landing page's live demo: the real generators, drawn by the same bars as the Visualizer. */
export default function Playground({ reducedMotion }) {
  const [demo, setDemo] = useState(() => ({ kind: null, values: presets[0].values.slice(0, SIZE) }))
  const snapshots = useMemo(() => {
    const { kind, values, target } = demo
    if (kind) return buildRun(run(kind)(values, target)).snapshots
    return [{ array: values, highlights: [], explanation: 'Shuffle the bars, then sort or search them.' }]
  }, [demo])
  const { snapshot, isPlaying, length, play, pause, seek, setSpeed } = usePlayback(snapshots)

  useEffect(() => {
    if (!demo.kind) return
    setSpeed(SPEED)
    // With reduced motion the answer is simply there.
    if (reducedMotion) seek(length - 1)
    else play()
  }, [demo, reducedMotion, length, play, seek, setSpeed])

  // Off screen or in a hidden tab the run waits, and carries on when it is back.
  const root = useRef(null)
  const playing = useRef(false)
  const waiting = useRef(false)
  useEffect(() => {
    playing.current = isPlaying
  }, [isPlaying])
  useEffect(
    () =>
      watchVisibility(root.current, (visible) => {
        if (!visible && playing.current) {
          waiting.current = true
          pause()
        } else if (visible && waiting.current) {
          waiting.current = false
          play()
        }
      }),
    [play, pause],
  )

  // The next action starts from the bars as they are now.
  function start(kind, values = [...snapshot.array]) {
    waiting.current = false
    const target = values[Math.floor(Math.random() * values.length)]
    setDemo({ kind, values, target })
  }

  return (
    <div ref={root} className="flex w-full max-w-3xl flex-col gap-4 rounded-xl border border-line bg-surface p-4">
      <h2 id="playground-title" className="text-3xl font-semibold">
        Try it
      </h2>
      {/* The particle canvas is opaque in the page colour, so the plot gets that background. */}
      <div className="rounded-lg bg-bg">
        <Bars snapshot={snapshot} speed={SPEED} budget={PARTICLES} />
      </div>
      <p aria-live={isPlaying ? 'off' : 'polite'} data-demo-status className="min-h-12 text-center">
        {snapshot.explanation}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => start(null, randomValues().slice(0, SIZE))} className={`${button} border-muted`}>
          <Shuffle size={16} aria-hidden="true" />
          Shuffle
        </button>
        <button type="button" onClick={() => start('bubble')} className={`${button} border-muted`}>
          <ArrowDownNarrowWide size={16} aria-hidden="true" />
          Sort
        </button>
        <button type="button" onClick={() => start('binary-search')} className={`${button} border-muted`}>
          <Search size={16} aria-hidden="true" />
          Search
        </button>
        <Link to="/visualizer" className={`${button} border-accent bg-accent font-semibold text-bg`}>
          Open visualizer
        </Link>
      </div>
    </div>
  )
}
