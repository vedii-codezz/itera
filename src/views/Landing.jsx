import { Link } from 'react-router'
import HeroBackground from '../components/HeroBackground.jsx'
import ThemeToggle from '../components/ThemeToggle.jsx'
import { algorithms } from '../engine/registry.js'

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2'
const focusRing = `${ring} focus-visible:outline-focus`
// The hero stays dark in both themes, so it uses palette colors, not theme tokens.
const heroRing = `${ring} focus-visible:outline-milky`
const button = 'inline-flex min-h-11 items-center justify-center rounded-lg px-6'

export default function Landing() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between px-6 py-4">
        <Link to="/" className={`font-semibold tracking-widest ${focusRing}`}>
          ITERA
        </Link>
        <div className="flex items-center gap-4">
          <Link to="/library" className={`inline-flex min-h-10 items-center ${focusRing}`}>
            Library
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex flex-1 flex-col">
        <section className="relative flex flex-1 flex-col items-center justify-center px-6 py-20 text-center text-milky">
          <HeroBackground />
          <div className="relative z-10 flex w-full flex-col items-center gap-6">
            <h1 className="text-4xl font-semibold md:text-5xl">Itera</h1>
            {/* TODO: final pitch copy (docs/SPEC.md) */}
            <p className="max-w-xl text-lg md:text-xl">
              Watch algorithms run step by step, synced with pseudocode.
            </p>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link to="/visualizer" className={`${button} ${heroRing} bg-mint font-semibold text-black`}>
                Open visualizer
              </Link>
              <Link to="/library" className={`${button} ${heroRing} border border-milky font-semibold`}>
                Browse algorithms
              </Link>
            </div>
          </div>
        </section>

        <ul
          aria-label="Algorithms"
          className="flex flex-col gap-3 px-6 py-6 sm:flex-row sm:flex-wrap sm:justify-center"
        >
          {algorithms.map(({ id, name }) => (
            <li key={id}>
              {/* TODO: pass the chosen algorithm once the Visualizer exists */}
              <Link
                to="/visualizer"
                className={`${button} ${focusRing} w-full border border-border`}
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </main>

      <footer className="flex flex-col gap-2 px-6 py-4 text-sm text-text-muted sm:flex-row sm:justify-between">
        <a href="https://github.com/vedii-codezz/itera" className={focusRing}>
          GitHub
        </a>
        {/* TODO: author and license */}
      </footer>
    </div>
  )
}
