import { Pause, Play } from 'lucide-react'
import { Component, lazy, Suspense, useState } from 'react'
import { hasFastWebGL } from './particleRenderer.js'
import ShaderBackground from './ShaderBackground.jsx'

// Loaded on its own, being large.
const GradientBackground = lazy(() => import('./GradientBackground.jsx'))

/** The gradient is decoration: if it cannot load or throws, the page stays plain behind the particles. */
class Optional extends Component {
  // A class, because React has no hook that catches a child's error.
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/**
 * One fixed layer behind the whole Landing page: a gradient with the particle shader over it, or the plain
 * page without WebGL.
 *
 * @param {{reducedMotion: boolean, shader: 'loading'|'ready'|'failed', paused: boolean,
 *          setPaused: (paused: boolean) => void, onReady: () => void, onError: () => void}} props
 */
export default function LandingBackground({ reducedMotion, shader, paused, setPaused, onReady, onError }) {
  const Icon = paused ? Play : Pause
  const [fast] = useState(hasFastWebGL)

  return (
    <>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-bg">
        {shader === 'ready' && fast && (
          <Optional>
            <Suspense fallback={null}>
              <div className="enter-fade absolute inset-0">
                <GradientBackground animate={!paused && !reducedMotion} />
              </div>
            </Suspense>
          </Optional>
        )}
        {shader !== 'failed' && (
          <ShaderBackground
            animate={!paused && !reducedMotion}
            morph={!reducedMotion}
            onReady={onReady}
            onError={onError}
          />
        )}
      </div>
      {shader === 'ready' && !reducedMotion && (
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          aria-label={paused ? 'Play background animation' : 'Pause background animation'}
          className="fixed right-4 bottom-4 z-10 grid size-10 place-items-center rounded-lg border border-muted bg-surface text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Icon size={18} aria-hidden="true" />
        </button>
      )}
    </>
  )
}
