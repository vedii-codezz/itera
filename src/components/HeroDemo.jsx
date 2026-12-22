import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { usePlayback } from '../playback/usePlayback.js'
import { SKIP_EVENT } from './handoff.js'
import { assignIds, barRoles, DEMOS, demoInput, demoRun, shuffle, stepText, VALUES } from './heroDemos.js'
import { barPoint, barScene, treePoints, treeScene } from './heroScenes.js'
import { watchVisibility } from './particleRenderer.js'
import StageDiagram from './StageDiagram.jsx'
import { useWidth } from './useWidth.js'

const REST_MS = 1500 // a finished run stays this long before the next shuffle
const HEIGHT = { phone: 200, desktop: 340 }
const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint'
const control = `inline-flex h-11 items-center justify-center gap-2 rounded-full border border-deep bg-deep text-sm text-ivory ${ring}`

/**
 * The hero's live chart. It draws no particles itself: it tells the canvas what to show through `data-`
 * attributes, and places the value labels.
 *
 * @param {{reducedMotion: boolean, startDelay: number}} props `startDelay` in ms holds the first step back
 */
export default function HeroDemo({ reducedMotion, startDelay }) {
  const [small] = useState(() => window.innerWidth < 640)
  const [id, setId] = useState('bubble')
  const [values, setValues] = useState(null) // null: the demo's own starting data
  const [playing, setPlaying] = useState(!reducedMotion)
  const [waiting, setWaiting] = useState(startDelay > 0)
  const [onScreen, setOnScreen] = useState(true)
  const input = useMemo(() => demoInput(id, values, small ? 8 : VALUES.length), [id, values, small])
  const snapshots = useMemo(() => demoRun(id, input), [id, input])
  const { snapshot, done, play, pause, restart } = usePlayback(snapshots)

  const stage = useRef(null)
  const [measure, width] = useWidth()
  const height = small ? HEIGHT.phone : HEIGHT.desktop
  useEffect(() => watchVisibility(stage.current, setOnScreen), [])

  useEffect(() => {
    if (!waiting) return
    const start = () => setWaiting(false)
    const timer = setTimeout(start, startDelay)
    window.addEventListener(SKIP_EVENT, start)
    return () => {
      clearTimeout(timer)
      window.removeEventListener(SKIP_EVENT, start)
    }
  }, [waiting, startDelay])

  const active = playing && onScreen && !waiting
  useEffect(() => {
    if (active) play()
    else pause()
  }, [active, play, pause])
  useEffect(() => {
    if (!active || !done) return
    const timer = setTimeout(() => setValues(shuffle(input.values)), REST_MS)
    return () => clearTimeout(timer)
  }, [active, done, input])

  // A value keeps its id, and so its particles, while it moves. Kept from step to step of one run.
  const tree = snapshot.kind === 'tree'
  const [ids, setIds] = useState({ run: null, values: [], list: [] })
  const array = tree ? input.values : snapshot.array
  if (ids.run !== snapshots || ids.values !== array) {
    const before = ids.run === snapshots || (ids.values.length === array.length && !tree) ? { ids: ids.list, values: ids.values } : null
    setIds({ run: snapshots, values: array, list: assignIds(before, array) })
  }
  const list = ids.list.length === array.length ? ids.list : array.map((_, i) => i)
  const visited = new Set(tree ? snapshot.highlights.flatMap((h) => h.ids) : [])
  const roles = tree ? array.map((value) => (visited.has(`n${value}`) ? 'champagne' : 'mint')) : barRoles(snapshot)
  const items = array.map((value, i) => ({ id: list[i], value, role: roles[i] }))

  const box = { x: 0, y: 0, width, height }
  const scene = tree ? treeScene(items, snapshot.data, box) : barScene(items, box)
  const points = tree ? treePoints(snapshot.data, box) : null
  const demo = DEMOS.find((d) => d.id === id)
  const choose = (next) => {
    setId(next)
    setValues(null)
  }

  return (
    <div
      ref={stage}
      data-still={playing ? undefined : ''}
      data-items={JSON.stringify(items)}
      data-kind={tree ? 'tree' : 'bars'}
      data-tree={tree ? JSON.stringify(snapshot.data) : undefined}
      className="flex min-w-0 flex-col gap-3"
    >
      <div ref={measure} data-draw className="relative" style={{ height }}>
        <StageDiagram items={scene} width={width} height={height} label={`${demo.name}, drawn step by step`} />
      </div>
      {/* The values, under their bars or inside their nodes. */}
      <ul data-after aria-label="Values" className="relative z-10 h-5 font-mono text-sm text-silver">
        {items.map((item, i) => {
          const at = tree ? points.get(item.value) : barPoint(i, items.length, box)
          if (!at) return null
          return (
            <li
              key={item.id}
              data-label={item.id}
              data-role={item.role}
              className={`absolute -translate-x-1/2 ${tree ? 'rounded bg-obsidian px-1 text-ivory' : ''} ${item.role === 'champagne' ? 'font-bold text-state-compare! underline underline-offset-4' : ''}`}
              style={{ left: at.x, top: tree ? at.y - height - 22 : 0 }}
            >
              {item.value}
            </li>
          )
        })}
      </ul>

      <div data-after className="relative z-10 flex flex-col gap-3">
        <div>
          <p className="font-mono text-xs tracking-widest text-mint uppercase">
            {demo.name}
            {input.target !== undefined && <span className="text-state-compare"> · target {input.target}</span>}
          </p>
          {/* Not announced: it changes all the time. */}
          <p data-caption className="min-h-12 text-ivory">
            {stepText(snapshot)}
          </p>
        </div>
        <div role="group" aria-label="Demo" className="flex flex-wrap gap-2">
          {DEMOS.map((d) => (
            <button key={d.id} type="button" aria-pressed={d.id === id} onClick={() => choose(d.id)} className={`min-h-10 rounded-full border px-3 text-sm ${ring} ${d.id === id ? 'border-mint bg-deep text-ivory' : 'border-deep text-silver'}`}>
              {d.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setValues(shuffle(input.values))} className={`${control} px-4`}>
            <Shuffle size={16} aria-hidden="true" />
            Shuffle
          </button>
          <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play'} className={`${control} w-11`}>
            {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          </button>
          <button
            type="button"
            aria-label="Replay"
            onClick={() => {
              restart()
              setIds({ run: null, values: [], list: [] })
              setPlaying(true)
              setWaiting(false)
              if (active) play()
            }}
            className={`${control} w-11`}
          >
            <RotateCcw size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
