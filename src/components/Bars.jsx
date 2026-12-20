import { motion } from 'motion/react'
import { useId } from 'react'
import { useSettings } from '../settings/useSettings.js'
import { layoutBars } from './barsLayout.js'
import { useWidth } from './useWidth.js'

// Written out in full so Tailwind can find the class names.
const FILL = {
  default: 'fill-muted',
  swap: 'fill-active',
  write: 'fill-active',
  compare: 'fill-active',
  pivot: 'fill-active',
  pointer: 'fill-active',
  sorted: 'fill-accent',
  found: 'fill-accent',
}
const STROKE = { 'fill-muted': 'stroke-muted', 'fill-active': 'stroke-active', 'fill-accent': 'stroke-accent' }

// Dots on a square tile, from a fixed seed (Park and Miller), so that they stay still on every redraw.
const TILE = 48
let seed = 20261220
const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647
const DOTS = Array.from({ length: 56 }, () => [1 + next() * (TILE - 2), 1 + next() * (TILE - 2)])

// Shapes in a 10x10 box. What is being compared or moved has a gold triangle.
const SHAPES = { triangle: 'M0 1H10L5 9Z', check: 'M0 5L2 3L4 5L8 1L10 3L4 9Z' }
const CUE = { compare: 'compare', swap: 'swap', write: 'write', sorted: 'check', found: 'check', pivot: 'pivot' }

const LABEL = 'fill-text font-mono text-[11px]'
const AUX_VALUES = 84 // baseline of the value labels in the aux band

function Marker({ role, x, y }) {
  const cue = CUE[role]
  if (cue === 'pivot') {
    return (
      <text data-cue="pivot" x={x} y={y + 9} textAnchor="middle" className={`${LABEL} font-bold`}>
        P
      </text>
    )
  }
  const check = cue === 'check'
  return (
    <path
      data-cue={cue}
      d={check ? SHAPES.check : SHAPES.triangle}
      transform={`translate(${x - 5} ${y})`}
      className={check ? 'fill-accent' : 'fill-active'}
    />
  )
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
  const transition = { duration: reducedMotion ? 0 : 0.12 } // shorter than a step at 4x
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
            {Object.keys(STROKE).map((fill) => (
              <pattern key={fill} id={`${id}${fill}`} width={TILE} height={TILE} patternUnits="userSpaceOnUse">
                {DOTS.map(([x, y]) => (
                  <circle key={x} cx={x} cy={y} r="1" className={fill} />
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
              className="fill-muted/10"
            />
          ))}

        <line x1={0} x2={width} y1={view.baseline} y2={view.baseline} className="stroke-line" />

        {view.bars.map((bar) => {
          const centre = bar.x + bar.width / 2
          const markers = bar.roles.filter((role) => CUE[role])
          const isTarget = bar.roles.includes('target')
          const label = view.targetAt === bar.i
          const top = Math.min(bar.y, view.baseline)
          const fill = FILL[bar.fill]
          const dx = travel(bar.i)
          const shape = { x: bar.x, width: bar.width, rx: 3, initial: false, animate: { attrY: bar.y, height: bar.height }, transition }
          return (
            <motion.g
              // A new element for each swap, so that a seek drops the old movement.
              key={dx ? `${bar.i}-${snapshot.metrics?.writes}` : bar.i}
              data-bar={bar.i}
              data-roles={bar.roles.join(' ')}
              initial={dx ? { x: dx } : false}
              animate={{ x: 0 }}
              transition={{ duration: Math.min(0.25, 0.4 / speed) }}
              opacity={range && (bar.i < range[0] || bar.i > range[1]) ? 0.3 : 1}
            >
              {/* A swap or write keeps a heavier outline: a cue besides colour and marker. */}
              <motion.rect
                {...shape}
                className={solidBars ? `${fill} stroke-text` : `${fill} [fill-opacity:0.14] ${STROKE[fill]}`}
                strokeWidth={bar.fill === 'swap' || bar.fill === 'write' ? 2 : 1}
              />
              {!solidBars && <motion.rect {...shape} fill={`url(#${id}${fill})`} />}
              {isTarget && (
                <rect
                  data-cue="target"
                  x={bar.x - 2}
                  y={bar.y - 3}
                  width={bar.width + 4}
                  height={bar.height + 6}
                  strokeDasharray="3 2"
                  strokeWidth={2}
                  className="fill-none stroke-text"
                />
              )}
              {markers.map((role, k) => (
                <Marker key={role} role={role} x={centre} y={top - 16 - k * 12} />
              ))}
              {label && (
                <text x={clamp(centre)} y={top - 8 - markers.length * 12} textAnchor="middle" className={LABEL}>
                  target
                </text>
              )}
              {showValues && view.showValues && (
                <text x={centre} y={under + 14} textAnchor="middle" className={LABEL}>
                  {bar.value}
                </text>
              )}
              {bar.pointers.map((name) => {
                const row = under + 24 + ['low', 'mid', 'high'].indexOf(name) * 15
                return (
                  <g key={name} data-cue={`pointer-${name}`}>
                    <rect x={bar.x} y={row - 4} width={bar.width} height={3} className="fill-accent stroke-text" />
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
          const y = s.role === 'range' ? under + 68 : under + 76
          const bracket = `M${s.x + 1} ${y - 5}V${y}H${s.x + s.width - 1}V${y - 5}`
          return (
            <g key={s.role} data-cue={s.role}>
              {/* Text-colored edge, so the bracket also reads on the light background. */}
              <path d={bracket} strokeWidth={s.role === 'best' ? 4 : 1.5} className="fill-none stroke-text" />
              {s.role === 'best' && (
                <>
                  <path d={bracket} strokeWidth={2} className="fill-none stroke-accent" />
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
              strokeWidth={2}
              className="stroke-text"
            />
            <path d={SHAPES.triangle} transform={`translate(${view.gap - 5} ${view.plotTop - 10})`} className="fill-text" />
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
                    className={`${moving ? 'fill-active' : 'fill-muted'} stroke-text`}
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
