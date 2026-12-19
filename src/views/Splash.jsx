import { useCallback, useRef, useState, useSyncExternalStore } from 'react'
import { Link, useNavigate } from 'react-router'
import SplashWord from '../components/SplashWord.jsx'
import { holdParticles } from '../components/handoff.js'
import { hasWebGL } from '../components/particleRenderer.js'

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'
const subscribe = (onChange) => {
  const media = window.matchMedia(reducedMotionQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

/** The first screen: the name as particles. A click anywhere, or the Enter link, leads to /home. */
export default function Splash() {
  const reducedMotion = useSyncExternalStore(subscribe, () => window.matchMedia(reducedMotionQuery).matches)
  const [failed, setFailed] = useState(() => !hasWebGL())
  const onError = useCallback(() => setFailed(true), [])
  const navigate = useNavigate()
  const positions = useRef(null)

  return (
    <main
      // Every way in (the link, a click, the keyboard) passes here. Reduced motion gets a plain cut.
      onClickCapture={() => holdParticles(reducedMotion || failed ? null : positions.current)}
      // The link navigates by itself: doing it twice would break the Back button.
      onClick={(event) => !event.target.closest('a') && navigate('/home')}
      className="relative grid h-svh touch-none cursor-pointer place-items-center overflow-hidden bg-bg select-none"
    >
      {!failed && <SplashWord {...{ reducedMotion, onError, positions }} />}
      <h1 className={failed ? 'font-display text-[24vw] font-semibold text-muted' : 'sr-only'}>Itera</h1>
      <Link
        to="/home"
        className="absolute bottom-8 rounded-lg px-4 py-2 text-muted underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Enter
      </Link>
    </main>
  )
}
