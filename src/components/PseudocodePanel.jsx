// The nearest line at or before `index`. Worked out from the run, so step back and seek agree.
function activeLine(snapshots, index, count) {
  for (let i = index; i >= 0; i--) {
    const { line } = snapshots[i]
    if (Number.isInteger(line) && line >= 0 && line < count) return line
  }
  return null
}

/**
 * @param {{lines: string[], snapshots: readonly {line?: number}[], index: number}} props
 */
export default function PseudocodePanel({ lines, snapshots, index }) {
  const active = activeLine(snapshots, index, lines.length)

  return (
    <section aria-labelledby="pseudocode-title" className="rounded-xl border border-border p-3">
      <h2 id="pseudocode-title" className="mb-2 text-sm font-semibold">
        Pseudocode
      </h2>
      <ol className="font-mono text-[13px]">
        {lines.map((text, i) => (
          <li
            key={i}
            aria-current={i === active ? 'step' : undefined}
            className={`flex gap-2 border-l-4 py-0.5 pr-1 ${
              i === active ? 'border-text bg-charcoal font-bold' : 'border-transparent'
            }`}
          >
            <span aria-hidden="true" className="w-2 shrink-0 pl-0.5">
              {i === active ? '>' : ''}
            </span>
            <span aria-hidden="true" className="w-5 shrink-0 text-right text-text-muted">
              {i + 1}
            </span>
            <code className="min-w-0 whitespace-pre-wrap">{text}</code>
          </li>
        ))}
      </ol>
    </section>
  )
}
