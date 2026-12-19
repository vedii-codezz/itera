import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import CategoryTree from '../components/CategoryTree.jsx'
import PseudocodePanel from '../components/PseudocodePanel.jsx'
import SketchCanvas from '../components/SketchCanvas.jsx'
import { algorithmSketches } from '../data/algorithmSketches.js'
import { catalog, findEntry } from '../data/catalog.js'
import { filterCatalog } from '../data/filterCatalog.js'
import { algorithms } from '../engine/registry.js'
import NotFound from './NotFound.jsx'
import MetallicButton from '../components/MetallicButton.jsx'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const page = 'mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4'
const statuses = [
  ['all', 'All'],
  ['visualized', 'Visualized'],
  ['sketch', 'Sketch'],
  ['planned', 'Planned'],
]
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

/** `/library`: the DSA catalog as cards, with a category tree, a search box and a status filter. */
export default function AlgorithmLibrary() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [[category, subcategory], setPlace] = useState(['all', 'all'])
  const shown = filterCatalog(catalog, { query, category, subcategory, status })

  return (
    <div className={page}>
      <h1 className="text-2xl font-semibold">Algorithm Library</h1>
      <div className="grid gap-4 min-[900px]:grid-cols-[15rem_1fr] min-[900px]:items-start">
        <CategoryTree entries={catalog} {...{ category, subcategory }} onSelect={(c, s) => setPlace([c, s])} />
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex w-full items-center gap-2 text-sm sm:w-auto">
              Search
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className={`h-10 min-w-0 flex-1 rounded-lg border border-line bg-bg px-3 text-text sm:w-64 ${focusRing}`}
              />
            </label>
            <fieldset className="flex flex-wrap gap-2">
              <legend className="sr-only">Filter by status</legend>
              {statuses.map(([value, name]) => (
                <label key={value}>
                  <input
                    type="radio"
                    name="status"
                    value={value}
                    checked={status === value}
                    onChange={() => setStatus(value)}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-10 cursor-pointer items-center rounded-full border border-line px-4 text-sm peer-checked:bg-text peer-checked:font-bold peer-checked:text-bg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                    {name}
                  </span>
                </label>
              ))}
            </fieldset>
          </div>
          <p role="status" className="text-sm text-muted">
            {shown.length === 0
              ? 'No algorithm matches. Try another word or filter.'
              : `Showing ${shown.length} of ${catalog.length}`}
          </p>
          <ul className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(min(16rem,100%),1fr))]">
            {shown.map((entry) => (
              <li
                key={entry.id}
                className="relative flex flex-col gap-2 rounded-xl border border-line bg-surface p-4 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-accent hover:border-accent"
              >
                <div className="flex justify-between gap-2">
                  <h2 className="font-semibold">
                    {/* The link covers the whole card. */}
                    <Link to={`/library/${entry.id}`} className="underline underline-offset-4 outline-none after:absolute after:inset-0">
                      {entry.name}
                    </Link>
                  </h2>
                  <Badge status={entry.status} />
                </div>
                <p>{entry.idea}</p>
                <dl className="mt-auto text-sm">
                  {catalogFacts(entry).map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-4">
                      <dt className="text-muted">{label}</dt>
                      <dd className="text-right font-mono text-[14px]">{value}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

const back = (
  <Link to="/library" className={`self-start underline underline-offset-4 ${focusRing}`}>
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
                <Link to={`/library/${id}`} className={`inline-flex min-h-8 items-center underline underline-offset-4 ${focusRing}`}>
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
        <h1 className="text-2xl font-semibold text-text">{name}</h1>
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
        {entry.category === 'sorting' && (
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
