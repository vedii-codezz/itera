import { motion } from 'motion/react'
import { useId } from 'react'
import { useSettings } from '../settings/useSettings.js'
import { LABEL_ROW, layoutBars } from './barsLayout.js'
import { EASE, LABEL, moveSeconds, RADIUS, SHAPES, STATE_OF, STATES, STROKE_W } from './diagramStyle.js'
import { useWidth } from './useWidth.js'

// Dots on a square tile, from a fixed seed (Park and Miller), so that they stay still on every redraw.
const TILE = 48
let seed = 20261220
const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647
const DOTS = Array.from({ length: 56 }, () => [1 + next() * (TILE - 2), 1 + next() * (TILE - 2)])

const CUE = { compare: 'compare', swap: 'swap', write: 'write', sorted: 'check', found: 'check', pivot: 'pivot' }
const AUX_VALUES = 84 // baseline of the value labels in the aux band

function Marker({ role, x, y }) {
  const cue = CUE[role]
  if (cue === 'pivot') {
    // A Red badge with a Milky outline and letter: Red alone is under 3:1 on Black.
    return (
      <g data-cue="pivot">
        <circle cx={x} cy={y + 5} r={7} strokeWidth={STROKE_W} className="fill-state-pivot stroke-state-ink" />
        <text x={x} y={y + 9} textAnchor="middle" className={`${LABEL} font-bold`}>
          P
        </text>
      </g>
    )
  }
  const shape = { check: SHAPES.check, compare: SHAPES.triangle }[cue] ?? SHAPES.diamond
  const color = cue === 'compare' ? 'fill-state-compare' : 'fill-state-swap'
  return <path data-cue={cue} d={shape} transform={`translate(${x - 5} ${y})`} className={color} />
}

/**
 * Draws one snapshot. A view only: it knows nothing about algorithms or playback.
 *
 * @param {{snapshot: import('../engine/types.js').Snapshot, hasAux?: boolean, speed?: number,
 *          input?: readonly number[], plot?: number, dimOutside?: boolean}} props
 *        `dimOutside` fades the values outside the range a search still looks at.
 */
export default function Bars({ snapshot, hasAux = false, speed = 1, input, plot, dimOutside = false }) {
  const [ref, width] = useWidth()
  const id = useId()
  const { reducedMotion, solidBars, showValues } = useSettings()
  // Moves last less than a step at every speed, and none at all with reduced motion.
  const seconds = reducedMotion ? 0 : moveSeconds(speed)
  const transition = { duration: seconds, ease: EASE }
  const view = layoutBars(snapshot, width, { hasAux, input, plot })
  const clamp = (x) => Math.min(Math.max(x, 22), width - 22)
  const under = view.plotBottom
  const range = dimOutside && snapshot.highlights.find((h) => h.role === 'range')?.range
  // The two values of a swap come from each other's places.
  const swapped = snapshot.highlights.find((h) => h.role === 'swap' && h.indices?.length === 2)?.indices
  const travel = (i) => {
    if (reducedMotion || !swapped?.includes(i)) return 0
    return (swapped[0] + swapped[1] - 2 * i) * view.slot
  }

  return (
    <div ref={ref} className="relative w-full">
      <svg
        role="img"
        aria-label={`Array values: ${snapshot.array.join(', ')}`}
        width={width}
        height={view.height}
        viewBox={`0 0 ${width} ${view.height}`}
        data-motion={reducedMotion ? 'off' : 'on'}
        className="relative block max-w-full"
      >
        {!solidBars && (
          <defs>
            {Object.entries(STATES).map(([name, { dots }]) => (
              <pattern key={name} id={`${id}${name}`} width={TILE} height={TILE} patternUnits="userSpaceOnUse">
                {DOTS.map(([x, y]) => (
                  <circle key={x} cx={x} cy={y} r="1" className={dots} />
                ))}
              </pattern>
            ))}
          </defs>
        )}
        {view.spans
          .filter((s) => s.role === 'range')
          .map((s) => (
            <rect
              key="range-band"
              x={s.x}
              y={view.plotTop}
              width={s.width}
              height={under - view.plotTop}
              className="fill-state-rest/10"
            />
          ))}

        <line x1={0} x2={width} y1={view.baseline} y2={view.baseline} strokeWidth={STROKE_W} strokeOpacity={0.5} className="stroke-state-rest" />

        {view.bars.map((bar) => {
          const centre = bar.x + bar.width / 2
          const markers = bar.roles.filter((role) => CUE[role])
          const isTarget = bar.roles.includes('target')
          const label = view.targetAt === bar.i
          const top = Math.min(bar.y, view.baseline)
          const name = STATE_OF[bar.fill]
          const state = STATES[name]
          const dx = travel(bar.i)
          const shape = { x: bar.x, width: bar.width, rx: RADIUS, initial: false, animate: { attrY: bar.y, height: bar.height }, transition }
          return (
            <motion.g
              // A new element for each swap, so that a seek drops the old movement.
              key={dx ? `${bar.i}-${snapshot.metrics?.writes}` : bar.i}
              data-bar={bar.i}
              data-roles={bar.roles.join(' ')}
              initial={dx ? { x: dx } : false}
              animate={{ x: 0 }}
              transition={{ duration: seconds, ease: EASE }}
              opacity={range && (bar.i < range[0] || bar.i > range[1]) ? 0.3 : 1}
            >
              <motion.rect
                {...shape}
                fillOpacity={solidBars ? 1 : state.tint}
                strokeWidth={STROKE_W}
                className={`${state.fill} ${solidBars ? 'stroke-state-ink' : state.stroke}`}
              />
              {!solidBars && <motion.rect {...shape} fill={`url(#${id}${name})`} />}
              {isTarget && (
                <rect
                  data-cue="target"
                  x={bar.x - 2}
                  y={bar.y - 3}
                  width={bar.width + 4}
                  height={bar.height + 6}
                  strokeDasharray="3 2"
                  strokeWidth={STROKE_W}
                  rx={RADIUS}
                  className="fill-none stroke-state-ink"
                />
              )}
              {markers.map((role, k) => (
                <Marker key={role} role={role} x={centre} y={top - 18 - k * 16} />
              ))}
              {label && (
                <text x={clamp(centre)} y={top - 8 - markers.length * 16} textAnchor="middle" className={LABEL}>
                  target
                </text>
              )}
              {showValues && view.showValues && (
                <text x={centre} y={under + 14 + (view.labelRows === 2 ? (bar.i % 2) * LABEL_ROW : 0)} textAnchor="middle" className={LABEL}>
                  {bar.value}
                </text>
              )}
              {bar.pointers.map((name) => {
                const row = under + 24 + view.extra + ['low', 'mid', 'high'].indexOf(name) * 15
                return (
                  <g key={name} data-cue={`pointer-${name}`}>
                    <rect x={bar.x} y={row - 4} width={bar.width} height={4} rx={RADIUS} className="fill-state-ink" />
                    <text x={clamp(centre)} y={row + 8} textAnchor="middle" className={LABEL}>
                      {name}
                    </text>
                  </g>
                )
              })}
            </motion.g>
          )
        })}

        {view.spans.map((s) => {
          const y = (s.role === 'range' ? under + 68 : under + 76) + view.extra
          const bracket = `M${s.x + 1} ${y - 5}V${y}H${s.x + s.width - 1}V${y - 5}`
          return (
            <g key={s.role} data-cue={s.role}>
              <path
                d={bracket}
                strokeWidth={STROKE_W}
                className={`fill-none ${s.role === 'best' ? 'stroke-state-sorted' : 'stroke-state-ink'}`}
              />
              {s.role === 'best' && (
                <>
                  <text x={clamp(s.x + s.width / 2)} y={y + 14} textAnchor="middle" className={LABEL}>
                    best
                  </text>
                </>
              )}
            </g>
          )
        })}

        {view.gap !== null && (
          <g data-cue="gap">
            <line
              x1={view.gap}
              x2={view.gap}
              y1={view.plotTop}
              y2={under}
              strokeDasharray="4 3"
              strokeWidth={STROKE_W}
              className="stroke-state-ink"
            />
            <path d={SHAPES.triangle} transform={`translate(${view.gap - 5} ${view.plotTop - 10})`} className="fill-state-ink" />
            <text x={clamp(view.gap)} y={view.plotTop - 14} textAnchor="middle" className={LABEL}>
              target
            </text>
          </g>
        )}

        {view.buffers.map((buffer) => (
          <g key={buffer.label} data-aux={buffer.label}>
            {/* "left" ends where "right" starts, so the two never overlap. */}
            <text
              x={buffer.label === 'left' ? Math.max(buffer.end - 4, 26) : Math.min(buffer.x, width - 32)}
              y={10}
              textAnchor={buffer.label === 'left' ? 'end' : 'start'}
              className={LABEL}
            >
              {buffer.label}
            </text>
            {buffer.bars.map((bar, i) => {
              const moving = bar.next && buffer.label !== 'key'
              return (
                <g key={i} data-used={bar.used || undefined} data-next={moving || undefined} opacity={bar.used ? 0.3 : 1}>
                  <rect
                    x={bar.x}
                    y={bar.y}
                    width={bar.width}
                    height={bar.height}
                    rx={RADIUS}
                    strokeWidth={STROKE_W}
                    className={`${moving ? 'fill-state-compare' : 'fill-state-rest'} stroke-state-ink`}
                  />
                  {moving && <Marker role="compare" x={bar.x + bar.width / 2} y={bar.y - 12} />}
                  {showValues && view.showValues && (
                    <text x={bar.x + bar.width / 2} y={AUX_VALUES} textAnchor="middle" className={LABEL}>
                      {bar.value}
                    </text>
                  )}
                </g>
              )
            })}
          </g>
        ))}
      </svg>
    </div>
  )
}
