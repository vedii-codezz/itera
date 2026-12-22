import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown } from 'lucide-react'
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router'
import { isEntering, SKIP_EVENT } from '../components/handoff.js'
import HeroDemo from '../components/HeroDemo.jsx'
import { SECTION_SCENES } from '../components/heroScenes.js'
import LabButton from '../components/LabButton.jsx'
import StageDiagram from '../components/StageDiagram.jsx'
import { useWidth } from '../components/useWidth.js'

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint'
const reducedMotionQuery = '(prefers-reduced-motion: reduce)'
const subscribe = (onChange) => {
  const media = window.matchMedia(reducedMotionQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

// The design guide's walkthrough, in its order and words.
const SECTIONS = [
  { scene: 'sorting', label: 'Sorting', title: 'Order from chaos.', links: [['Bubble Sort', 'bubble'], ['Insertion Sort', 'insertion'], ['Merge Sort', 'merge'], ['Quick Sort', 'quick']] },
  { scene: 'searching', label: 'Searching', title: 'Find what matters.', links: [['Binary Search', 'binary-search']] },
  { scene: 'arrays', label: 'Arrays', title: 'Discover the pattern.', links: [['Kadane', 'kadane']] },
  { scene: 'graphs', label: 'Graphs', title: 'Follow the connections.', links: [['Breadth-first search', 'bfs']] },
  { scene: 'trees', label: 'Trees', title: 'Explore every branch.', links: [['Tree traversals', 'tree-traversals']] },
]
const DIAGRAM = 260 // px

function Walkthrough({ scene, label, title, links, reducedMotion }) {
  const [measure, width] = useWidth()
  return (
    <section
      id={scene}
      data-scene={scene}
      data-progress={reducedMotion ? 1 : 0}
      aria-labelledby={`${scene}-title`}
      className="flex min-h-svh flex-col justify-center gap-8 px-[6vw] py-16"
    >
      <div className="relative z-10">
        <p className="font-mono text-xs tracking-widest text-mint uppercase">{label}</p>
        <h2 id={`${scene}-title`} className="mt-2 font-serif text-4xl text-ivory md:text-6xl">
          {title}
        </h2>
        <ul aria-label={`${label} algorithms`} className="mt-3 flex flex-wrap gap-x-5">
          {links.map(([name, id]) => (
            <li key={id}>
              <Link to={`/library/${id}`} className={`inline-flex min-h-11 items-center text-silver underline underline-offset-4 ${ring}`}>
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div ref={measure} data-draw className="relative w-full max-w-3xl self-center" style={{ height: DIAGRAM }}>
        <StageDiagram
          items={SECTION_SCENES[scene](1, { x: 0, y: 0, width, height: DIAGRAM })}
          width={width}
          height={DIAGRAM}
          label={`${label}: ${title}`}
        />
      </div>
    </section>
  )
}

/** Scrolling moves each section's picture along. Wide screens pin it briefly; phones scroll as usual. */
function useScrollScenes(page, reducedMotion) {
  useLayoutEffect(() => {
    if (reducedMotion) return
    gsap.registerPlugin(ScrollTrigger)
    const media = gsap.matchMedia(page)
    media.add({ wide: '(min-width: 1024px) and (min-height: 600px)', narrow: '(max-width: 1023px), (max-height: 599px)' }, ({ conditions }) => {
      for (const section of page.current.querySelectorAll('section[data-progress]')) {
        ScrollTrigger.create({
          trigger: section,
          ...(conditions.wide ? { start: 'top top', end: '+=45%', pin: true } : { start: 'top 60%', end: 'center center' }),
          onUpdate: ({ progress }) => (section.dataset.progress = progress.toFixed(3)),
        })
      }
    })
    return () => media.revert()
  }, [page, reducedMotion])
}

/** Coming from the Splash page: the canvas moves the particles; this brings the words in (times are the hero guide's, less 0.42 s). */
function useEntrance(page, entering) {
  useLayoutEffect(() => {
    if (!entering) return
    let timeline
    const context = gsap.context(() => {
      timeline = gsap
        .timeline()
        .from('[data-line]', { opacity: 0, y: 24, duration: 0.4, stagger: 0.1 }, 0.78)
        .from('[data-after]', { opacity: 0, y: 12, duration: 0.4, stagger: 0.05 }, 1.08)
    }, page)
    const skip = () => timeline.progress(1)
    window.addEventListener(SKIP_EVENT, skip)
    return () => {
      window.removeEventListener(SKIP_EVENT, skip)
      context.revert()
    }
  }, [page, entering])
}

export default function Landing() {
  const reducedMotion = useSyncExternalStore(subscribe, () => window.matchMedia(reducedMotionQuery).matches, () => true)
  const [entering] = useState(() => isEntering() && !window.matchMedia(reducedMotionQuery).matches)
  const page = useRef(null)
  useScrollScenes(page, reducedMotion)
  useEntrance(page, entering)

  return (
    <div ref={page} className="landing flex flex-1 flex-col text-ivory">
      {/* The guide's background, fixed behind the canvas. */}
      <div aria-hidden="true" className="hero-background fixed inset-0 -z-10" />

      <section
        data-scene="demo"
        aria-labelledby="hero-title"
        className="hero relative flex min-h-svh flex-col justify-center gap-8 px-[6vw] pt-24 pb-6"
      >
        <div className="grid flex-1 content-center items-center gap-8 lg:grid-cols-[45fr_55fr]">
          <div className="relative z-10 flex min-w-0 flex-col items-start gap-5">
            <h1 id="hero-title" className="hero-title">
              <span data-line className="block">
                See
              </span>{' '}
              <span data-line className="block">
                algorithms
              </span>{' '}
              <span data-line className="hero-think block">
                think.
              </span>
            </h1>
            <p data-after className="max-w-[22rem] text-[17px] text-silver lg:text-[19px]">
              Watch each comparison and swap as it happens.
            </p>
            <div data-after className="flex w-full flex-col items-center gap-4 sm:w-auto sm:flex-row sm:gap-6">
              <LabButton />
              <a href="#sorting" className={`explore inline-flex min-h-11 items-center gap-2 text-ivory ${ring}`}>
                Explore
                <ArrowDown size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
          <HeroDemo reducedMotion={reducedMotion} startDelay={entering ? 1580 : 0} />
        </div>
        <p className="relative z-10 font-mono text-xs tracking-widest text-silver uppercase">Scroll to explore</p>
      </section>

      {SECTIONS.map((section) => (
        <Walkthrough key={section.scene} {...section} reducedMotion={reducedMotion} />
      ))}

      <section data-scene="word" aria-labelledby="final-title" className="flex min-h-svh flex-col items-center justify-center gap-6 px-[6vw] py-16 text-center">
        <div data-draw className="h-[36svh] w-full" />
        <span aria-hidden="true" className="particle-fallback -mt-[36svh] grid h-[36svh] place-items-center font-display font-bold text-[20vw] leading-none">
          Itera
        </span>
        <h2 id="final-title" className="relative z-10 font-serif text-4xl md:text-6xl">
          Now, make it think.
        </h2>
        <div className="relative z-10">
          <LabButton />
        </div>
      </section>

      <footer className="relative z-10 flex flex-col gap-2 border-t border-deep bg-obsidian px-[6vw] py-4 text-sm text-silver">
        <a href="https://github.com/vedii-codezz/itera" className={`inline-flex min-h-11 items-center self-start ${ring}`}>
          GitHub
        </a>
        {/* TODO: author and license */}
      </footer>
    </div>
  )
}
