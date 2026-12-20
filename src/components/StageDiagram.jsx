const STROKE = { mint: 'stroke-mint', champagne: 'stroke-champagne', dim: 'stroke-deep' }

/**
 * The still picture of a scene, seen only where particles cannot be drawn (see `.particle-fallback`).
 *
 * @param {{items: {id: number, shapes: unknown[][]}[], width: number, height: number}} props
 */
export default function StageDiagram({ items, width, height }) {
  return (
    <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="particle-fallback absolute inset-0 size-full overflow-visible">
      {items.flatMap(({ id, shapes }) =>
        shapes.map(([x1, y1, x2, y2, half, , color], i) => (
          <line key={`${id}-${i}`} {...{ x1, y1, x2, y2 }} strokeWidth={half * 2} strokeLinecap={x1 !== x2 && half > 6 ? 'round' : 'butt'} className={STROKE[color]} />
        )),
      )}
    </svg>
  )
}
