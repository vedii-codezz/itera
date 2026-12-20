import { lazy, Suspense, useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router'
import LandingBackground from '../components/LandingBackground.jsx'
import HeroSort from '../components/HeroSort.jsx'
import MetallicButton from '../components/MetallicButton.jsx'
import { heldParticles } from '../components/handoff.js'
import { hasFastWebGL, hasWebGL } from '../components/particleRenderer.js'
import { algorithms as all, featured as algorithms } from '../engine/registry.js'

// Decoration, so it is fetched after the page has been painted.
const ParticleOrb = lazy(() => import('../components/ParticleOrb.jsx'))

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const button = 'inline-flex min-h-11 items-center justify-center rounded-lg px-6'
// Keeps text readable whatever the shader draws behind it.
const panel = 'rounded-xl border border-line bg-surface p-4'
const section = 'flex min-h-[calc(100svh-4rem)] flex-col justify-center gap-6 px-6 py-8'

// The sorts stand as bars: the heights (wide screens) and widths (phones) of their blocks.
const BARS = ['w-3/5 md:h-44', 'w-5/6 md:h-72', 'w-2/3 md:h-56', 'w-full md:h-80']

// One section after the sorts for each shape the shader forms.
const STAGES = [
  { morph: 'search', title: 'Searching', id: 'binary-search' },
  { morph: 'sum', title: 'Array', id: 'kadane' },
  { morph: 'graph', title: 'Graphs', id: 'bfs' },
  { morph: 'tree', title: 'Trees', id: 'tree-traversals' },
]

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

function subscribeToMotion(onChange) {
  const media = window.matchMedia(reducedMotionQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

export default function Landing() {
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => true,
  )
  const [shader, setShader] = useState(() => (hasWebGL() ? 'loading' : 'failed'))
  const onReady = useCallback(() => setShader('ready'), [])
  const onError = useCallback(() => setShader('failed'), [])
  // Stops everything that moves by itself: the drift and the hero's sort.
  const [paused, setPaused] = useState(false)
  // Coming from the Splash page, the text fades in while the name turns into bars.
  const [fromSplash] = useState(() => heldParticles() !== null)
  const [painted, setPainted] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setPainted(true))
    return () => cancelAnimationFrame(frame)
  }, [])
  // Not with reduced motion, nor where WebGL is missing or only runs in software.
  const orb = painted && shader === 'ready' && !reducedMotion && hasFastWebGL()
  const edge = shader === 'ready' ? '' : 'border border-line'
  const stage = shader === 'failed' ? 'hidden' : 'block h-56 w-full max-w-3xl md:h-72'

  return (
    <div className="flex flex-1 flex-col text-text">
      <LandingBackground {...{ reducedMotion, shader, paused, setPaused, onReady, onError }} />

      <section data-morph="live" data-ripple aria-labelledby="hero-title" className={`${section} max-md:gap-3 max-md:py-4`}>
        <HeroSort running={shader === 'ready' && !reducedMotion && !paused} visible={shader !== 'failed'}>
          <div className={`flex min-w-0 flex-col items-start gap-3 md:gap-6 ${fromSplash ? 'enter-fade' : ''}`}>
            {/* The orb is as tall as the headline and pitch, so it never reaches the buttons. */}
            <div className="relative isolate flex w-full flex-col gap-3 md:gap-6">
              {orb && (
                <Suspense fallback={null}>
                  <ParticleOrb paused={paused} />
                </Suspense>
              )}
              <h1 id="hero-title" className="font-display text-4xl leading-tight font-semibold md:text-7xl">
                See algorithms think.
              </h1>
              {/* TODO: final pitch copy (docs/SPEC.md) */}
              <p className="md:text-2xl">Watch algorithms run step by step, synced with pseudocode.</p>
            </div>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:gap-3">
              <MetallicButton to="/visualizer" size="lg">
                Open visualizer
              </MetallicButton>
              <Link to="/library" className={`${button} ${ring} border border-muted font-semibold text-text`}>
                Browse algorithms
              </Link>
            </div>
          </div>
        </HeroSort>
      </section>

      <section data-morph="bars" aria-labelledby="sorting-title" className={`${section} items-center`}>
        <h2 id="sorting-title" className={`${panel} text-3xl font-semibold text-text`}>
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
                  <span className="rounded-md bg-surface px-3 py-1 text-center">{name}</span>
                </Link>
              </li>
            ))}
        </ul>
      </section>

      {STAGES.map(({ morph, title, id }) => {
        const entry = all.find((a) => a.id === id)
        // The first six open the Visualizer; later ones their Library page.
        const href = algorithms.includes(entry) ? '/visualizer' : `/library/${id}`
        return (
          <section key={morph} data-morph={morph} aria-labelledby={`${morph}-title`} className={`${section} items-center text-center`}>
            <div className={`${panel} max-w-xl`}>
              <h2 id={`${morph}-title`} className="text-3xl font-semibold text-text">
                {title}
              </h2>
              <p className="mt-2">{entry.summary}</p>
            </div>
            {/* The shader draws in the empty `data-block` space; for an algorithm, the shape is its link. */}
            <Link to={href} className={`flex w-full max-w-3xl flex-col items-center gap-3 rounded-lg p-1 ${ring} ${edge}`}>
              <span data-block aria-hidden="true" className={stage} />
              <span className="rounded-md bg-surface px-3 py-2 underline underline-offset-4">{entry.name}</span>
            </Link>
          </section>
        )
      })}

      <section aria-label="Start" className="flex justify-center px-6 py-8">
        <MetallicButton to="/visualizer" size="lg">
          Open visualizer
        </MetallicButton>
      </section>

      <footer className="flex flex-col gap-2 border-t border-line bg-surface px-6 py-4 pr-20 text-sm text-text sm:flex-row sm:justify-between">
        <a href="https://github.com/vedii-codezz/itera" className={ring}>
          GitHub
        </a>
        {/* TODO: author and license */}
      </footer>
    </div>
  )
}
