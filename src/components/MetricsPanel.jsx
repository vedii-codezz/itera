import { CircleCheck } from 'lucide-react'
import { findEntry } from '../data/catalog.js'
import { LABELS } from './metricLabels.js'

function Row({ label, value, strong }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className={`text-right font-mono tabular-nums ${strong ? 'text-[16px] font-bold' : 'text-[14px]'}`}>{value}</dd>
    </div>
  )
}

/**
 * The counts of the step shown, then the worst-case costs, as the Library states them.
 *
 * @param {{entry: import('../engine/types.js').AlgorithmEntry,
 *          snapshot: import('../engine/types.js').Snapshot, target?: number}} props
 */
export default function MetricsPanel({ entry, snapshot, target }) {
  const { done } = snapshot
  const { time, space } = findEntry(entry.id)
  // A search counts its probes; Kadane is about its sums.
  const rows =
    entry.id === 'binary-search'
      ? [['Target', target], ['Probes', snapshot.metrics.comparisons]]
      : entry.metrics
          .filter((key) => entry.id !== 'kadane' || key !== 'comparisons')
          .map((key) => [LABELS[key] ?? key, snapshot.metrics[key]])

  return (
    <section aria-labelledby="metrics-title" className="text-sm">
      <h2 id="metrics-title" className="sr-only">
        Metrics
      </h2>
      <div data-done={done || undefined} className={`rounded-lg border-2 p-2 ${done ? 'border-accent' : 'border-transparent'}`}>
        {done && (
          <p className="mb-1 flex items-center gap-1 font-bold">
            <CircleCheck size={16} aria-hidden="true" />
            Final totals
          </p>
        )}
        <dl>
          {rows.map(([label, value]) => (
            <Row key={label} label={label} value={value} strong={done} />
          ))}
        </dl>
      </div>
      {/* The clear side borders line these rows up with the boxed ones above. */}
      <dl className="border-x-2 border-transparent px-2">
        <Row label="Worst time" value={time.worst} />
        <Row label="Extra space" value={space} />
      </dl>
    </section>
  )
}
