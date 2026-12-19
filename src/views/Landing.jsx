import { useCallback, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router'
import LandingBackground from '../components/LandingBackground.jsx'
import { algorithms } from '../engine/registry.js'

// The page stays dark in both themes (the shader is behind it), so it uses palette colors.
const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milky'
const button = 'inline-flex min-h-11 items-center justify-center rounded-lg px-6'
// Keeps text readable whatever the shader draws behind it.
const panel = 'rounded-xl bg-black/70 p-4'
const section = 'flex min-h-[calc(100svh-4rem)] flex-col justify-center gap-6 px-6 py-12'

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

  return (
    <div className="flex flex-1 flex-col text-milky">
      <LandingBackground {...{ reducedMotion, shader, onReady, onError }} />

      <section data-morph="field" className={`${section} items-center text-center`}>
        <div className={`${panel} flex w-full max-w-xl flex-col items-center gap-6 sm:w-auto`}>
          <h1 className="text-4xl font-semibold md:text-5xl">Itera</h1>
          {/* TODO: final pitch copy (docs/SPEC.md) */}
          <p className="text-lg md:text-xl">Watch algorithms run step by step, synced with pseudocode.</p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link to="/visualizer" className={`${button} ${ring} bg-mint font-semibold text-black`}>
              Open visualizer
            </Link>
            <Link to="/library" className={`${button} ${ring} border border-milky font-semibold`}>
              Browse algorithms
            </Link>
          </div>
        </div>
      </section>

      <ul aria-label="Algorithms" className={`${section} items-center`}>
        {algorithms.map(({ id, name }) => (
          <li key={id} className="w-full max-w-sm">
            {/* TODO: pass the chosen algorithm once the Visualizer exists */}
            <Link to="/visualizer" className={`${button} ${ring} w-full border border-milky/40 bg-black/70`}>
              {name}
            </Link>
          </li>
        ))}
      </ul>

      <footer className="flex flex-col gap-2 bg-black px-6 py-4 pr-20 text-sm text-silver sm:flex-row sm:justify-between">
        <a href="https://github.com/vedii-codezz/itera" className={ring}>
          GitHub
        </a>
        {/* TODO: author and license */}
      </footer>
    </div>
  )
}
