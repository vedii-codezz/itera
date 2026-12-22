// `champagne` is the scenes' name for the highlight: the compare colour (Flashlight) of every diagram.
const STROKE = { mint: 'stroke-mint', champagne: 'stroke-state-compare', dim: 'stroke-deep' }

/**
 * The still picture of a scene, seen only where particles cannot be drawn (see `.particle-fallback`).
 *
* @param {{items: {id: number, shapes: unknown[][]}[], width: number, height: number, label?: string}} props
 *        `label` says what the picture shows; without it the picture is left out of the reading order.
 */
export default function StageDiagram({ items, width, height, label }) {
  return (
    <svg viewBox={`0 0 ${width} ${height}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : 'true'} className="particle-fallback absolute inset-0 size-full overflow-visible">
      {items.flatMap(({ id, shapes }) =>
        shapes.map(([x1, y1, x2, y2, half, , color], i) => (
          <line key={`${id}-${i}`} {...{ x1, y1, x2, y2 }} strokeWidth={half * 2} strokeLinecap={x1 !== x2 && half > 6 ? 'round' : 'butt'} className={STROKE[color]} />
        )),
      )}
    </svg>
  )
}
