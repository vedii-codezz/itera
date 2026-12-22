import { LABEL, RADIUS, SHAPES, STROKE_W } from './diagramStyle.js'

// One swatch for each state, drawn with the same shape as its marker in the diagram.
function Swatch({ state }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 14 14" className="size-3.5 shrink-0">
      {state === 'rest' && (
        <rect x="1" y="1" width="12" height="12" rx={RADIUS} strokeWidth={STROKE_W} className="fill-state-rest/15 stroke-state-rest" />
      )}
      {state === 'compare' && <path d={SHAPES.triangle} transform="translate(2 2)" className="fill-state-compare" />}
      {state === 'swap' && <path d={SHAPES.diamond} transform="translate(2 2)" className="fill-state-swap" />}
      {state === 'sorted' && <path d={SHAPES.check} transform="translate(2 2)" className="fill-state-sorted" />}
      {state === 'pivot' && (
        <>
          <circle cx="7" cy="7" r="6" strokeWidth={STROKE_W} className="fill-state-pivot stroke-state-ink" />
          <text x="7" y="10.5" textAnchor="middle" className={`${LABEL} font-bold`} style={{ fontSize: 9 }}>
            P
          </text>
        </>
      )}
    </svg>
  )
}

const ITEMS = [
  ['rest', 'Waiting'],
  ['compare', 'Comparing'],
  ['swap', 'Swapping or writing'],
  ['sorted', 'In place or found'],
  ['pivot', 'Pivot'],
]

/** The key to the colours and shapes of the diagrams. Each state is told by colour and by shape. */
export default function DiagramLegend() {
  return (
    <ul aria-label="Legend" className="flex flex-wrap gap-x-4 gap-y-1 text-sm max-[390px]:gap-x-2">
      {ITEMS.map(([state, label]) => (
        <li key={state} className="flex items-center gap-1.5">
          <Swatch state={state} />
          {label}
        </li>
      ))}
    </ul>
  )
}
