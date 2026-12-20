import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'

const PULL = 5 // px: the design guide asks for 4 to 6

/** The primary action: an ivory pill that leans towards a mouse. */
export default function LabButton({ to = '/visualizer', children = 'Open Visualizer' }) {
  const move = (event) => {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    event.currentTarget.style.translate = `${x * 2 * PULL}px ${y * 2 * PULL}px`
  }
  return (
    <Link
      to={to}
      onPointerMove={move}
      onPointerLeave={(event) => (event.currentTarget.style.translate = '')}
      className="group inline-flex h-13 items-center justify-center gap-2 rounded-full bg-ivory px-7 font-medium text-obsidian transition-[background-color,translate] duration-200 hover:bg-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
    >
      {children}
      <ArrowUpRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
    </Link>
  )
}
