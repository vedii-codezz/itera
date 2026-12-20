import { shelf } from '../data/shelf.js'

// Heights from the letters of the ID: the same card always shows the same picture.
const heights = (id) => Array.from({ length: 9 }, (_, i) => 8 + ((id.charCodeAt(i % id.length) * (i + 3)) % 30))

/** A small still picture of what a card is about: bars to sort, a row to search, or joined points. */
export default function CardDiagram({ entry }) {
  const kind = shelf(entry)
  const bars = heights(entry.id)

  return (
    <svg viewBox="0 0 180 44" preserveAspectRatio="xMinYMid" className="h-11 w-full max-w-56" aria-hidden="true" data-diagram>
      {kind === 'Sorting' &&
        bars.map((h, i) => <rect key={i} x={i * 20} y={44 - h} width="14" height={h} rx="2" className="fill-muted" />)}
      {['Searching', 'Arrays', 'Patterns'].includes(kind) &&
        bars.slice(0, 7).map((h, i) => (
          <g key={i}>
            <rect x={1 + i * 26} y="12" width="20" height="20" rx="3" className={i === bars[0] % 7 ? 'fill-accent stroke-accent' : 'fill-none stroke-muted'} />
            <text x={11 + i * 26} y="26" textAnchor="middle" className={`font-mono text-[10px] ${i === bars[0] % 7 ? 'fill-bg' : 'fill-text'}`}>
              {h}
            </text>
          </g>
        ))}
      {!['Sorting', 'Searching', 'Arrays', 'Patterns'].includes(kind) && (
        <g className="fill-surface stroke-muted">
          <path d="M20 34L70 10L110 34L160 10M70 10H160" className="fill-none" />
          {[[20, 34], [70, 10], [110, 34], [160, 10]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="7" />
          ))}
        </g>
      )}
    </svg>
  )
}
