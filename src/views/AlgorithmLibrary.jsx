import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import PseudocodePanel from '../components/PseudocodePanel.jsx'
import SketchCanvas from '../components/SketchCanvas.jsx'
import { algorithmSketches } from '../data/algorithmSketches.js'
import { filterAlgorithms } from '../data/filterAlgorithms.js'
import { algorithms } from '../engine/registry.js'
import NotFound from './NotFound.jsx'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const page = 'mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4'
const filters = [
  ['all', 'All'],
  ['sorting', 'Sorting'],
  ['searching', 'Searching'],
  ['array', 'Array problems'],
]
const yesNo = (value) => (value ? 'Yes' : 'No')

// Label and value pairs: the times, the space, and for a sort whether it is stable and in place.
const facts = ({ complexity, stable, inPlace }) => [
  ['Best time', complexity.best],
  ['Average time', complexity.average],
  ['Worst time', complexity.worst],
  ['Space', complexity.space],
  ...(stable === undefined ? [] : [['Stable', yesNo(stable)], ['In place', yesNo(inPlace)]]),
]

/** `/library`: every algorithm as a card, with a search box and category chips. */
export default function AlgorithmLibrary() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const shown = filterAlgorithms(algorithms, query, category)

  return (
    <div className={page}>
      <h1 className="text-2xl font-semibold">Algorithm Library</h1>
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
          <legend className="sr-only">Filter by kind</legend>
          {filters.map(([value, name]) => (
            <label key={value}>
              <input
                type="radio"
                name="category"
                value={value}
                checked={category === value}
                onChange={() => setCategory(value)}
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
          : `Showing ${shown.length} of ${algorithms.length}`}
      </p>
      <ul className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(min(18rem,100%),1fr))]">
        {shown.map((entry) => (
          <li
            key={entry.id}
            className="relative flex flex-col gap-2 rounded-xl border border-line bg-surface p-4 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-accent hover:border-accent"
          >
            <h2 className="font-semibold">
              {/* The link covers the whole card. */}
              <Link to={`/library/${entry.id}`} className="underline underline-offset-4 outline-none after:absolute after:inset-0">
                {entry.name}
              </Link>
            </h2>
            <p>{entry.summary}</p>
            <dl className="mt-auto text-sm">
              {facts(entry).map(([label, value]) => (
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

/** `/library/:id`: one algorithm, with the ways into the Visualizer and Race Mode. */
export function AlgorithmDetail({ onVisualize, onRace }) {
  const { id } = useParams()
  const entry = algorithms.find((a) => a.id === id)

  if (!entry) {
    return (
      <NotFound
        title="Algorithm not found"
        message="There is no algorithm with that address."
        links={[['/library', 'Back to the Algorithm Library']]}
      />
    )
  }

  const button = `min-h-11 rounded-lg border px-6 font-semibold ${focusRing}`
  return (
    <div className={page}>
      {back}
      <h1 className="text-2xl font-semibold text-text">{entry.name}</h1>
      <p className="max-w-3xl">{entry.about}</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => onVisualize(entry.id)} className={`${button} border-accent bg-accent text-bg`}>
          Open in Visualizer
        </button>
        {entry.category === 'sorting' && (
          <button type="button" onClick={() => onRace(entry.id)} className={`${button} border-line text-text`}>
            Add to Race
          </button>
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
          <table className="w-full border-collapse text-sm">
            <caption className="mb-2 text-left font-semibold">Complexity</caption>
            <tbody>
              {facts(entry).map(([label, value]) => (
                <tr key={label} className="border-t border-line">
                  <th scope="row" className="py-1 pr-4 text-left font-normal text-muted">
                    {label}
                  </th>
                  <td className="py-1 text-right font-mono text-[14px]">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
