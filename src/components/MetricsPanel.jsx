import { CircleCheck } from 'lucide-react'
import { LABELS } from './metricLabels.js'

const COMPLEXITY = { best: 'Best', average: 'Average', worst: 'Worst', space: 'Space' }

function Row({ label, value, strong }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className={`text-right font-mono tabular-nums ${strong ? 'text-[16px] font-bold' : 'text-[14px]'}`}>{value}</dd>
    </div>
  )
}

/**
 * @param {{entry: import('../engine/types.js').AlgorithmEntry,
 *          snapshot: import('../engine/types.js').Snapshot, index: number, length: number}} props
 */
export default function MetricsPanel({ entry, snapshot, index, length }) {
  const { done } = snapshot

  return (
    <section aria-labelledby="metrics-title" className="rounded-xl border border-line bg-surface p-4 text-sm">
      <h2 id="metrics-title" className="mb-2 font-semibold">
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
          {entry.metrics.map((key) => (
            <Row key={key} label={LABELS[key] ?? key} value={snapshot.metrics[key]} strong={done} />
          ))}
          <Row label="Step" value={`${index + 1} / ${length}`} />
        </dl>
      </div>
      <h3 className="mt-3 mb-1 font-semibold">Complexity</h3>
      {/* The clear side borders line these rows up with the boxed ones above. */}
      <dl className="border-x-2 border-transparent px-2">
        {Object.entries(COMPLEXITY).map(([key, label]) => (
          <Row key={key} label={label} value={entry.complexity[key]} />
        ))}
      </dl>
    </section>
  )
}
