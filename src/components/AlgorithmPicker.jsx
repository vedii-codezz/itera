import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { featuredFirst } from '../data/featured.js'
import { algorithms } from '../engine/registry.js'
import Dialog from './Dialog.jsx'

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

/** The screen's title: the algorithm's name, which opens the list of every algorithm that runs. */
export default function AlgorithmPicker({ entry, onPick }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <h1>
        <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className={`inline-flex min-h-11 items-center gap-2 text-left ${ring}`}>
          {entry.name}
          <ChevronDown size={28} aria-hidden="true" />
        </button>
      </h1>
      {open && (
        <Dialog title="Choose an algorithm" onClose={() => setOpen(false)}>
          <ul className="grid gap-1 sm:grid-cols-2">
            {featuredFirst(algorithms).map(({ id, name }) => (
              <li key={id}>
                <button
                  type="button"
                  aria-current={id === entry.id || undefined}
                  onClick={() => {
                    setOpen(false)
                    onPick(id)
                  }}
                  className={`min-h-11 w-full rounded-lg border border-line px-3 text-left text-sm aria-[current=true]:border-accent aria-[current=true]:font-bold ${ring}`}
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
          <Link to="/library" className={`mt-3 inline-flex min-h-11 items-center underline underline-offset-4 ${ring}`}>
            Every topic is in the Library
          </Link>
        </Dialog>
      )}
    </>
  )
}
