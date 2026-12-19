import { useCallback, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router'
import LandingBackground from '../components/LandingBackground.jsx'
import { algorithms } from '../engine/registry.js'

// The page is dark in both themes, so it uses the palette directly.
const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-snow'
const button = 'inline-flex min-h-11 items-center justify-center rounded-lg px-6'
// Keeps text readable whatever the shader draws behind it.
const panel = 'rounded-xl bg-ink/70 p-4'
const section = 'flex min-h-[calc(100svh-4rem)] flex-col justify-center gap-6 px-6 py-12'

// The sorts stand as bars: the heights (wide screens) and widths (phones) of their blocks.
const BARS = ['w-3/5 md:h-44', 'w-5/6 md:h-72', 'w-2/3 md:h-56', 'w-full md:h-80']

// One section after the sorts for each shape the shader forms. The last two are not built yet.
const STAGES = [
  { morph: 'search', title: 'Searching', id: 'binary-search' },
  { morph: 'sum', title: 'Array', id: 'kadane' },
  { morph: 'graph', title: 'Graphs' },
  { morph: 'tree', title: 'Trees' },
]

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

function subscribeToMotion(onChange) {
  const media = window.matchMedia(reducedMotionQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

// WebGL2 missing: start on the CSS fallback.
function initialShader() {
  try {
    return document.createElement('canvas').getContext('webgl2') ? 'loading' : 'failed'
  } catch {
    return 'failed'
  }
}

export default function Landing() {
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => true,
  )
  const [shader, setShader] = useState(initialShader)
  const onReady = useCallback(() => setShader('ready'), [])
  const onError = useCallback(() => setShader('failed'), [])
  const edge = shader === 'ready' ? '' : 'border border-sage'
  const stage = shader === 'failed' ? 'hidden' : 'block h-56 w-full max-w-3xl md:h-72'

  return (
    <div data-landing className="flex flex-1 flex-col text-fog">
      <LandingBackground {...{ reducedMotion, shader, onReady, onError }} />

      <section data-morph="field" className={`${section} items-center text-center`}>
        <div className={`${panel} flex w-full max-w-xl flex-col items-center gap-6 sm:w-auto`}>
          <h1 className="text-4xl font-semibold text-snow md:text-5xl">Itera</h1>
          {/* TODO: final pitch copy (docs/SPEC.md) */}
          <p className="text-lg md:text-xl">Watch algorithms run step by step, synced with pseudocode.</p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link to="/visualizer" className={`${button} ${ring} border border-sand bg-wine font-semibold text-snow`}>
              Open visualizer
            </Link>
            <Link to="/library" className={`${button} ${ring} border border-fog font-semibold text-snow`}>
              Browse algorithms
            </Link>
          </div>
        </div>
      </section>

      <section data-morph="bars" aria-labelledby="sorting-title" className={`${section} items-center`}>
        <h2 id="sorting-title" className={`${panel} text-3xl font-semibold text-snow`}>
          Sorting
        </h2>
        <ul aria-label="Sorting algorithms" className="flex w-full max-w-3xl flex-col gap-4 md:flex-row md:items-end">
          {algorithms
            .filter((a) => a.category === 'sorting')
            .map(({ id, name }, i) => (
              <li key={id} className="md:flex-1">
                {/* TODO: pass the chosen algorithm once the Visualizer exists */}
                {/* The shader draws the block; the border stands in until it does. */}
                <Link
                  to="/visualizer"
                  data-block
                  className={`flex min-h-14 items-center rounded-lg p-2 md:w-full md:items-end md:justify-center ${BARS[i]} ${ring} ${edge}`}
                >
                  <span className="rounded-md bg-ink/70 px-3 py-1 text-center">{name}</span>
                </Link>
              </li>
            ))}
        </ul>
      </section>

      {STAGES.map(({ morph, title, id }) => {
        const entry = algorithms.find((a) => a.id === id)
        return (
          <section key={morph} data-morph={morph} aria-labelledby={`${morph}-title`} className={`${section} items-center text-center`}>
            <div className={`${panel} max-w-xl`}>
              <h2 id={`${morph}-title`} className="text-3xl font-semibold text-snow">
                {title}
              </h2>
              <p className="mt-2">{entry?.summary ?? 'Coming soon.'}</p>
            </div>
            {/* The shader draws in the empty `data-block` space; for an algorithm, the shape is its link. */}
            {entry ? (
              <Link to="/visualizer" className={`flex w-full max-w-3xl flex-col items-center gap-3 rounded-lg p-1 ${ring} ${edge}`}>
                <span data-block aria-hidden="true" className={stage} />
                <span className="rounded-md bg-ink/70 px-3 py-2 underline underline-offset-4">{entry.name}</span>
              </Link>
            ) : (
              <div data-block aria-hidden="true" className={stage} />
            )}
          </section>
        )
      })}

      <footer className="flex flex-col gap-2 bg-ink px-6 py-4 pr-20 text-sm text-sage sm:flex-row sm:justify-between">
        <a href="https://github.com/vedii-codezz/itera" className={ring}>
          GitHub
        </a>
        {/* TODO: author and license */}
      </footer>
    </div>
  )
}
