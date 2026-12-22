import { shelf } from '../data/shelf.js'
import { RADIUS, SHAPES, STATES, STROKE_W } from './diagramStyle.js'

// What a screen reader hears for the picture.
const KINDS = {
  Sorting: 'Bars of different heights, to be sorted',
  Searching: 'A row of numbered cells, one marked as found',
  Arrays: 'A row of numbered cells, one marked as found',
  Patterns: 'A row of numbered cells, one marked as found',
  other: 'Points joined by lines',
}

// Heights from the letters of the ID: the same card always shows the same picture.
const heights = (id) => Array.from({ length: 9 }, (_, i) => 8 + ((id.charCodeAt(i % id.length) * (i + 3)) % 30))

/** A small still picture of what a card is about: bars to sort, a row to search, or joined points. */
export default function CardDiagram({ entry }) {
  const kind = shelf(entry)
  const bars = heights(entry.id)
  const found = bars[0] % 7
  const picture = KINDS[kind] ?? KINDS.other

  return (
    <svg
      viewBox="0 0 180 44"
      preserveAspectRatio="xMinYMid"
      role="img"
      aria-labelledby={`picture-${entry.id}`}
      className="h-11 w-full max-w-56"
      data-diagram
    >
      <title id={`picture-${entry.id}`}>{picture}</title>
      {kind === 'Sorting' &&
        bars.map((h, i) => (
          <rect key={i} x={1 + i * 20} y={43 - h} width="14" height={h} rx={RADIUS} strokeWidth={STROKE_W} fillOpacity={STATES.rest.tint} className="fill-state-rest stroke-state-rest" />
        ))}
      {['Searching', 'Arrays', 'Patterns'].includes(kind) &&
        bars.slice(0, 7).map((h, i) => (
          <g key={i}>
            <rect
              x={1 + i * 26}
              y="12"
              width="20"
              height="20"
              rx={RADIUS}
              strokeWidth={STROKE_W}
              className={i === found ? 'fill-state-sorted stroke-state-sorted' : 'fill-none stroke-state-rest'}
            />
            <text x={11 + i * 26} y="26" textAnchor="middle" className={`font-mono text-[11px] ${i === found ? 'fill-state-black' : 'fill-state-ink'}`}>
              {h}
            </text>
            {/* The found cell has a check as well as its colour. */}
            {i === found && <path d={SHAPES.check} transform={`translate(${6 + i * 26} 0) scale(0.9)`} className="fill-state-sorted" />}
          </g>
        ))}
      {picture === KINDS.other && (
        <g strokeWidth={STROKE_W} className="fill-bg stroke-state-rest">
          <path d="M20 34L70 10L110 34L160 10M70 10H160" className="fill-none" />
          {[[20, 34], [70, 10], [110, 34], [160, 10]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="7" />
          ))}
        </g>
      )}
    </svg>
  )
}
