import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { buildRun } from '../engine/buildRun.js'
import { featured as algorithms } from '../engine/registry.js'
import { usePlayback } from '../playback/usePlayback.js'
import { watchVisibility } from './particleRenderer.js'

const SIZE = 16
const SPEED = 4 // a step every 150 ms
const REST_MS = 1500 // the sorted bars stay this long before the next shuffle
const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const bubble = algorithms.find((a) => a.id === 'bubble')

/** The numbers 1 to SIZE in a random order. */
function shuffled() {
  const values = Array.from({ length: SIZE }, (_, i) => i + 1)
  for (let i = SIZE - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[values[i], values[j]] = [values[j], values[i]]
  }
  return values
}

/**
 * The hero's live field: Bubble Sort, over and over. This draws nothing itself. It tells the background
 * canvas what to show through `data-` attributes on the field, as the other sections do with their boxes.
 */
export default function HeroSort({ running, visible: drawable, children }) {
  const [values, setValues] = useState(shuffled)
  const [shape, setShape] = useState(null) // an algorithm whose name is hovered or focused
  const snapshots = useMemo(() => buildRun(bubble.run(values)).snapshots, [values])
  const { snapshot, done, play, pause, setSpeed } = usePlayback(snapshots)

  const field = useRef(null)
  const [onScreen, setOnScreen] = useState(true)
  useEffect(() => watchVisibility(field.current, setOnScreen), [])

  const active = running && onScreen && !shape
  useEffect(() => {
    setSpeed(SPEED)
    if (active) play()
    else pause()
  }, [active, play, pause, setSpeed])
  useEffect(() => {
    if (!active || !done) return
    const timer = setTimeout(() => setValues(shuffled()), REST_MS)
    return () => clearTimeout(timer)
  }, [active, done])

  const compared = snapshot.highlights.filter((h) => h.role === 'compare' || h.role === 'swap').flatMap((h) => h.indices)
  const entry = algorithms.find((a) => a.id === shape)

  return (
    <>
      <div className="grid flex-1 content-center items-center gap-3 md:grid-cols-2 md:gap-6">
        {children}
        <div className={`flex min-w-0 flex-col gap-1 md:gap-2 ${drawable ? '' : 'hidden'}`}>
          {/* Empty: the background canvas draws here. */}
          <button
            ref={field}
            type="button"
            data-block
            data-values={snapshot.array.join(',')}
            data-compare={compared.join(',')}
            data-shape={shape ?? undefined}
            aria-label="Shuffle and restart the sort"
            onClick={() => setValues(shuffled())}
            className={`h-36 w-full cursor-pointer rounded-lg md:h-[55svh] ${ring}`}
          />
          {/* Not announced: it changes several times a second. */}
          <p data-caption className="min-h-18 font-mono text-[14px] md:min-h-14">
            {entry ? `${entry.name}: ${entry.summary}` : snapshot.explanation}
          </p>
          <p className="text-sm text-muted">Click to shuffle</p>
        </div>
      </div>
      <ul aria-label="Algorithms" className="flex flex-wrap justify-center gap-x-4 max-md:pr-14 md:gap-x-6 md:gap-y-2">
        {algorithms.map(({ id, name }) => (
          <li key={id}>
            <Link
              to={`/library/${id}`}
              onPointerEnter={() => setShape(id)}
              onPointerLeave={() => setShape(null)}
              onFocus={() => setShape(id)}
              onBlur={() => setShape(null)}
              className={`inline-flex min-h-10 items-center underline underline-offset-4 ${ring}`}
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
