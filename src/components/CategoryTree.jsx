import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'
import { CATEGORIES, inCategory, SUBCATEGORIES } from '../data/catalog.js'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

function Choice({ label, count, pressed, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-lg px-2 text-left text-sm aria-pressed:bg-text aria-pressed:font-bold aria-pressed:text-bg ${focusRing}`}
    >
      <span>{label}</span>
      <span className="font-mono text-[12px]">{count}</span>
    </button>
  )
}

/**
 * The category filter of the Library. Always open from 900px; behind a button below that.
 *
 * @param {{entries: import('../data/catalog.js').CatalogEntry[], category: string, subcategory: string,
 *          onSelect: (category: string, subcategory: string) => void}} props
 */
export default function CategoryTree({ entries, category, subcategory, onSelect }) {
  const [open, setOpen] = useState(false)
  const listId = useId()
  const selected = subcategory !== 'all' ? subcategory : category !== 'all' ? category : 'All categories'
  const choose = (nextCategory, nextSubcategory = 'all') => {
    onSelect(nextCategory, nextSubcategory)
    setOpen(false)
  }

  return (
    <nav aria-label="Categories" className="min-w-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(!open)}
        className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-lg border border-muted px-3 text-sm min-[900px]:hidden ${focusRing}`}
      >
        <span>Category: {selected}</span>
        <ChevronDown size={16} aria-hidden="true" className={open ? 'rotate-180' : ''} />
      </button>
      <ul id={listId} className={`mt-2 flex flex-col gap-0.5 min-[900px]:mt-0 ${open ? '' : 'max-[899px]:hidden'}`}>
        <li>
          <Choice label="All categories" count={entries.length} pressed={category === 'all'} onClick={() => choose('all')} />
        </li>
        {CATEGORIES.map((name) => {
          const inside = entries.filter((e) => inCategory(e, name))
          const subs = SUBCATEGORIES[name]
          return (
            <li key={name}>
              <Choice label={name} count={inside.length} pressed={category === name && subcategory === 'all'} onClick={() => choose(name)} />
              {/* Shown for the chosen category, so that the tree stays short. */}
              {subs && category === name && (
                <ul aria-label={name} className="ml-3 border-l border-line pl-2">
                  {subs.map((sub) => (
                    <li key={sub}>
                      <Choice
                        label={sub}
                        count={inside.filter((e) => e.subcategory === sub).length}
                        pressed={subcategory === sub}
                        onClick={() => choose(name, sub)}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
