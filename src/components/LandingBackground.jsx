import { useState } from 'react'
import { Pause, Play } from 'lucide-react'
import ShaderBackground from './ShaderBackground.jsx'

/**
 * One fixed layer behind the whole Landing page: the shader, or the CSS gradient without WebGL.
 *
 * @param {{reducedMotion: boolean, shader: 'loading'|'ready'|'failed',
 *          onReady: () => void, onError: () => void}} props
 */
export default function LandingBackground({ reducedMotion, shader, onReady, onError }) {
  const [paused, setPaused] = useState(false)
  const Icon = paused ? Play : Pause

  return (
    <>
      <div aria-hidden="true" className="hero-gradient pointer-events-none fixed inset-0 -z-10">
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
          className="fixed right-4 bottom-4 z-10 grid size-10 place-items-center rounded-lg border border-fog bg-ink/70 text-fog focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-snow"
        >
          <Icon size={18} aria-hidden="true" />
        </button>
      )}
    </>
  )
}
