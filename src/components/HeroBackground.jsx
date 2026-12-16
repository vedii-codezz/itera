import { Component, lazy, Suspense, useState, useSyncExternalStore } from 'react'
import { Pause, Play } from 'lucide-react'

const ShaderBackground = lazy(() => import('./ShaderBackground.jsx'))

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

function subscribeToMotion(onChange) {
  const media = window.matchMedia(reducedMotionQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

function hasWebGL() {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'))
  } catch {
    return false
  }
}

// A failed chunk or renderer leaves the CSS gradient in place.
class ShaderBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function HeroBackground() {
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => true,
  )
  const [useShader, setUseShader] = useState(hasWebGL)
  const [paused, setPaused] = useState(false)
  const Icon = paused ? Play : Pause

  return (
    <>
      <div aria-hidden="true" className="hero-gradient pointer-events-none absolute inset-0 overflow-hidden">
        {/* Not rendered under reduced motion, so the chunk is never downloaded. */}
        {useShader && !reducedMotion && (
          <ShaderBoundary onError={() => setUseShader(false)}>
            <Suspense fallback={null}>
              <ShaderBackground animate={!paused} />
            </Suspense>
          </ShaderBoundary>
        )}
        {/* Scrim: keeps Milky text readable even over white (docs/DESIGN.md) */}
        <div className="absolute inset-0 bg-black/70" />
      </div>
      {useShader && !reducedMotion && (
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          aria-label={paused ? 'Play background animation' : 'Pause background animation'}
          className="absolute right-4 bottom-4 z-10 grid size-10 place-items-center rounded-lg border border-milky focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milky"
        >
          <Icon size={18} aria-hidden="true" />
        </button>
      )}
    </>
  )
}
