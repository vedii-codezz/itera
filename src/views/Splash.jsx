import { gsap } from 'gsap'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { Link, useNavigate } from 'react-router'
import MetallicButton from '../components/MetallicButton.jsx'
import { markEntrance } from '../components/handoff.js'

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'
const subscribe = (onChange) => {
  const media = window.matchMedia(reducedMotionQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

/**
 * The first screen: the name, which the particle canvas draws. A click anywhere, or the Enter link, leads
 * to /home; "Open lab" goes straight to the Visualizer.
 */
export default function Splash() {
  const reducedMotion = useSyncExternalStore(subscribe, () => window.matchMedia(reducedMotionQuery).matches)
  const navigate = useNavigate()
  const button = useRef(null)
  const leaving = useRef(null)

  // Gone before the button has given way (the Back button): no late jump to /home.
  useEffect(() => () => leaving.current?.kill(), [])

  const go = () => {
    markEntrance()
    navigate('/home')
  }
  // The entrance's first 0.3 s: the button gives way. A second click skips it.
  const enter = (event) => {
    if (event.target.closest('[data-lab]')) return
    event.preventDefault()
    if (reducedMotion) return navigate('/home')
    if (leaving.current) return leaving.current.progress(1)
    leaving.current = gsap.to(button.current, { scale: 0.94, opacity: 0, duration: 0.3, onComplete: go })
  }

  return (
    <main
      // Every way in (the link, a click, the keyboard) passes here.
      onClickCapture={enter}
      data-scene="word"
      className="relative grid h-svh touch-none cursor-pointer place-items-center overflow-hidden select-none"
    >
      <h1 className="particle-fallback font-serif text-[24vw] leading-none text-ivory">Itera</h1>
      <div ref={button} className="absolute bottom-20">
        <MetallicButton to="/home">Enter</MetallicButton>
      </div>
      <Link data-lab to="/visualizer" className="absolute bottom-6 inline-flex min-h-11 items-center text-sm text-silver underline underline-offset-4">
        Open lab
      </Link>
    </main>
  )
}
