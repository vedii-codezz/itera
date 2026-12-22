import { Bookmark, BookmarkCheck } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import CardDiagram from '../components/CardDiagram.jsx'
import PseudocodePanel from '../components/PseudocodePanel.jsx'
import SketchCanvas from '../components/SketchCanvas.jsx'
import { algorithmSketches } from '../data/algorithmSketches.js'
import { catalog, findEntry } from '../data/catalog.js'
import { filterCatalog, FILTERS } from '../data/filterCatalog.js'
import { destination, shelf } from '../data/shelf.js'
import { racers } from '../engine/raceSession.js'
import { algorithms } from '../engine/registry.js'
import { toggleSaved, useSaved } from '../settings/useSaved.js'
import NotFound from './NotFound.jsx'
import MetallicButton from '../components/MetallicButton.jsx'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const page = 'lab-width lab-page'
const BADGES = {
  visualized: ['Visualized', 'border-accent text-accent'],
  sketch: ['Sketch', 'border-muted text-text'],
  planned: ['Planned', 'border-line text-muted'],
}
const yesNo = (value) => (value ? 'Yes' : 'No')

// Label and value pairs: the times, the space, and for a sort whether it is stable and in place.
const facts = ({ complexity, stable, inPlace }) => [
  ['Best time', complexity.best],
  ['Average time', complexity.average],
  ['Worst time', complexity.worst],
  ['Space', complexity.space],
  ...(stable === undefined ? [] : [['Stable', yesNo(stable)], ['In place', yesNo(inPlace)]]),
]
const catalogFacts = ({ time, space, stable, inPlace }) => facts({ complexity: { ...time, space }, stable, inPlace })

function Badge({ status }) {
  const [label, colors] = BADGES[status]
  return <span className={`shrink-0 self-start rounded-full border px-2 text-[12px] leading-5 ${colors}`}>{label}</span>
}

/** `/library`: the whole catalog as cards, with the guide's filters, a search box and bookmarks. */
export default function AlgorithmLibrary() {
  const [params, setParams] = useSearchParams()
  // In the address, so that Back from a lesson restores them. Held here too, to keep the caret in place.
  const [query, setQuery] = useState(params.get('q') ?? '')
  const [filter, setFilter] = useState(FILTERS.includes(params.get('filter')) ? params.get('filter') : 'All')
  const saved = useSaved()
  const search = useRef(null)
  const shown = filterCatalog(catalog, { query, filter, saved })

  const show = (nextQuery, nextFilter) => {
    setQuery(nextQuery)
    setFilter(nextFilter)
    const next = {}
    if (nextQuery) next.q = nextQuery
    if (nextFilter !== 'All') next.filter = nextFilter
    setParams(next, { replace: true })
  }
  const clear = () => {
    show('', 'All')
    search.current.focus()
  }

  return (
    <div className={page}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1>Algorithm Library</h1>
        <label className="flex items-center gap-2 text-sm max-[720px]:w-full">
          Search
          <input
            ref={search}
            type="search"
            value={query}
            onChange={(event) => show(event.target.value, filter)}
            className={`h-11 min-w-0 flex-1 rounded-lg border border-line bg-bg px-3 text-text min-[721px]:w-72 ${focusRing}`}
          />
        </label>
      </div>
      <fieldset className="flex flex-wrap gap-2">
        <legend className="sr-only">Filter</legend>
        {FILTERS.map((name) => (
          <label key={name}>
            <input
              type="radio"
              name="filter"
              value={name}
              checked={filter === name}
              onChange={() => show(query, name)}
              className="peer sr-only"
            />
            <span className="flex min-h-11 cursor-pointer items-center rounded-full border border-line px-4 text-sm peer-checked:bg-text peer-checked:font-bold peer-checked:text-bg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
              {name}
            </span>
          </label>
        ))}
      </fieldset>
      <p role="status" className="text-sm text-muted">
        {shown.length > 0
          ? `Showing ${shown.length} of ${catalog.length}`
          : filter === 'Saved' && !query
            ? 'Nothing saved yet. Use Save on a card to keep it here.'
            : `No lesson matches “${query}”.`}
      </p>
      {shown.length === 0 && query && (
        <button type="button" onClick={clear} className={`min-h-11 self-start rounded-lg border border-line px-3 text-sm font-semibold ${focusRing}`}>
          Clear search and filter
        </button>
      )}
      <ul className="grid grid-cols-3 gap-5 max-[940px]:grid-cols-2 max-[720px]:grid-cols-1 max-[720px]:gap-3.5">
        {shown.map((entry) => (
          <Card key={entry.id} entry={entry} saved={saved.includes(entry.id)} />
        ))}
      </ul>
    </div>
  )
}

function Card({ entry, saved }) {
  const BookmarkIcon = saved ? BookmarkCheck : Bookmark
  return (
    <li className="relative flex min-w-0 flex-col gap-2 rounded-xl border border-line bg-surface p-4 hover:border-accent has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-accent">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted uppercase">
          {shelf(entry)}
          {entry.status !== 'visualized' && ` · ${BADGES[entry.status][0]}`}
        </p>
        {/* Above the link's cover, and outside the link. */}
        <button
          type="button"
          aria-pressed={saved}
          aria-label={`Save ${entry.name}`}
          onClick={() => toggleSaved(entry.id)}
          className={`relative z-10 inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg px-2 text-sm aria-pressed:text-accent ${focusRing}`}
        >
          <BookmarkIcon size={16} aria-hidden="true" />
          {saved ? 'Saved' : 'Save'}
        </button>
      </div>
      <CardDiagram entry={entry} />
      <h2 className="text-2xl">
        {/* The link covers the whole card. */}
        <Link to={destination(entry)} className="underline underline-offset-4 outline-none after:absolute after:inset-0">
          {entry.name}
        </Link>
      </h2>
      <p>{entry.idea}</p>
      <dl className="mt-auto text-sm">
        {[
          ['Worst time', entry.time.worst],
          ['Extra space', entry.space],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-muted">{label}</dt>
            <dd className="text-right font-mono">{value}</dd>
          </div>
        ))}
      </dl>
    </li>
  )
}

const back = (
  <Link to="/library" className={`inline-flex min-h-11 items-center self-start underline underline-offset-4 ${focusRing}`}>
    Back to the Algorithm Library
  </Link>
)

function Sketch({ id }) {
  const sketch = algorithmSketches[id]
  // The same array between renders: a new one would draw again.
  const keyframes = useMemo(() => [sketch], [sketch])
  return (
    <figure className="w-full max-w-xl">
      <SketchCanvas keyframes={keyframes} index={0} reducedMotion label={sketch.label} />
      <figcaption className="mt-2 text-sm text-muted">{sketch.label}</figcaption>
    </figure>
  )
}

function Complexity({ rows }) {
  return (
    <table className="w-full border-collapse text-sm">
      <caption className="mb-2 text-left font-semibold">Complexity</caption>
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label} className="border-t border-line">
            <th scope="row" className="py-1 pr-4 text-left font-normal text-muted">
              {label}
            </th>
            <td className="py-1 text-right font-mono text-[14px]">{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// What every catalog entry has: what to learn first, and what to practise.
function Study({ entry }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <section aria-labelledby="needs">
        <h2 id="needs" className="font-semibold">
          Prerequisites
        </h2>
        {entry.prerequisites.length === 0 ? (
          <p>None.</p>
        ) : (
          <ul>
            {entry.prerequisites.map((id) => (
              <li key={id}>
                <Link to={`/library/${id}`} className={`inline-flex min-h-11 items-center underline underline-offset-4 ${focusRing}`}>
                  {findEntry(id).name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby="practice">
        <h2 id="practice" className="font-semibold">
          Practice problems
        </h2>
        <ul className="list-inside list-disc">
          {entry.problems.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function Heading({ name, entry }) {
  return (
    <>
      {back}
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-text">{name}</h1>
        <Badge status={entry.status} />
      </div>
      <p className="text-sm text-muted">
        {entry.subcategory === entry.category ? entry.category : `${entry.category}: ${entry.subcategory}`} · {entry.difficulty}
      </p>
    </>
  )
}

// An entry without a visualizer: the idea and what to do with it.
function CatalogDetail({ entry }) {
  return (
    <div className={page}>
      <Heading name={entry.name} entry={entry} />
      <p className="max-w-3xl">{entry.idea}</p>
      {entry.status === 'sketch' ? (
        <p>
          No step-by-step visualizer yet.{' '}
          <Link to="/sketch" className={`underline underline-offset-4 ${focusRing}`}>
            Approach Sketch
          </Link>{' '}
          draws this pattern.
        </p>
      ) : (
        <p className="font-semibold">Not built yet.</p>
      )}
      <div className="grid gap-6 min-[900px]:grid-cols-2">
        <Study entry={entry} />
        <Complexity rows={catalogFacts(entry)} />
      </div>
    </div>
  )
}

/** `/library/:id`: one catalog entry; a visualized one also has the ways into the Visualizer and Race Mode. */
export function AlgorithmDetail({ onVisualize, onRace }) {
  const { id } = useParams()
  const info = findEntry(id)

  if (!info) {
    return (
      <NotFound
        title="Algorithm not found"
        message="There is no algorithm with that address."
        links={[['/library', 'Back to the Algorithm Library']]}
      />
    )
  }
  const entry = algorithms.find((a) => a.id === id)
  if (!entry) return <CatalogDetail entry={info} />

  return (
    <div className={page}>
      <Heading name={entry.name} entry={info} />
      <p className="max-w-3xl">{entry.about}</p>
      <div className="flex flex-wrap gap-3">
        <MetallicButton onClick={() => onVisualize(entry.id)} size="lg">
          Open in Visualizer
        </MetallicButton>
        {racers.some((a) => a.id === entry.id) && (
          <MetallicButton onClick={() => onRace(entry.id)} size="lg">
            Add to Race
          </MetallicButton>
        )}
      </div>
      <div className="grid gap-6 min-[900px]:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-4">
          <Sketch key={entry.id} id={entry.id} />
          <div>
            <h2 className="font-semibold">When to use it</h2>
            <p>{entry.useWhen}</p>
          </div>
          <div>
            <h2 className="font-semibold">When not to use it</h2>
            <p>{entry.avoidWhen}</p>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <PseudocodePanel lines={entry.pseudocode} snapshots={[]} index={-1} />
          <Complexity rows={facts(entry)} />
        </div>
      </div>
      <Study entry={info} />
    </div>
  )
}
