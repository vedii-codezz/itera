import { Menu, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router'

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint'
const link = `inline-flex min-h-11 items-center font-medium text-ivory ${ring}`

/** The Landing page's own top bar. On phones the links other than "Open lab" sit behind a menu button. */
export default function HeroNav() {
  const [open, setOpen] = useState(false)
  const Icon = open ? X : Menu
  const close = () => setOpen(false)
  const menu = useRef(null)
  return (
    <header
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return
        close()
        menu.current.focus()
      }}
      className="absolute inset-x-0 top-0 z-20 flex flex-wrap items-center gap-x-6 px-[6vw] py-4"
    >
      <Link to="/home" className={`mr-auto font-display text-2xl font-bold tracking-wide text-ivory ${ring}`}>
        ITERA
      </Link>
      <nav
        aria-label="Main"
        id="hero-nav"
        className={`gap-x-6 max-sm:order-last max-sm:basis-full max-sm:flex-col sm:flex ${open ? 'flex' : 'max-sm:hidden'}`}
      >
        <Link to="/home" onClick={close} className={`${link} sm:hidden`}>
          Home
        </Link>
        <a href="#sorting" onClick={close} className={link}>
          Algorithms
        </a>
        <Link to="/library" className={link}>
          Library
        </Link>
      </nav>
      <Link to="/visualizer" className={`inline-flex min-h-11 items-center rounded-full border border-mint bg-deep px-5 text-sm font-medium text-mint ${ring}`}>
        Open lab
      </Link>
      <button ref={menu} type="button" aria-label="Menu" aria-expanded={open} aria-controls="hero-nav" onClick={() => setOpen(!open)} className={`grid size-11 place-items-center rounded-full border border-deep text-ivory sm:hidden ${ring}`}>
        <Icon size={18} aria-hidden="true" />
      </button>
    </header>
  )
}
