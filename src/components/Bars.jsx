import { motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import BarParticles from './BarParticles.jsx'
import { layoutBars } from './barsLayout.js'

// Written out in full so Tailwind can find the class names.
const FILL = {
  default: 'fill-muted',
  swap: 'fill-accent',
  write: 'fill-accent',
  compare: 'fill-accent',
  pivot: 'fill-accent',
  pointer: 'fill-accent',
  sorted: 'fill-accent',
  found: 'fill-accent',
}

// Shapes drawn in a 10x10 box. Each role keeps its own shape, so color is never the only cue.
const SHAPES = {
  compare: 'M0 1H10L5 9Z',
  swap: 'M0 5L4 1V3.5H6V1L10 5L6 9V6.5H4V9Z',
  write: 'M3.5 0H6.5V5H10L5 10L0 5H3.5Z',
  check: 'M0 5L2 3L4 5L8 1L10 3L4 9Z',
}
const CUE = { compare: 'compare', swap: 'swap', write: 'write', sorted: 'check', found: 'check', pivot: 'pivot' }

const LABEL = 'fill-text font-mono text-[11px]'
const AUX_VALUES = 84 // baseline of the value labels in the aux band

// Real pixels, so text stays readable at every width.
function useWidth() {
  const ref = useRef(null)
  const [width, setWidth] = useState(640)
  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => entry.contentRect.width && setWidth(entry.contentRect.width))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return [ref, width]
}

function Marker({ role, x, y }) {
  const cue = CUE[role]
  if (cue === 'pivot') {
    return (
      <text data-cue="pivot" x={x} y={y + 9} textAnchor="middle" className={`${LABEL} font-bold`}>
        P
      </text>
    )
  }
  return <path data-cue={cue} d={SHAPES[cue]} transform={`translate(${x - 5} ${y})`} className="fill-text" />
}

/**
 * Draws one snapshot. A view only: it knows nothing about algorithms or playback.
 *
 * With WebGL2 and motion allowed, the bars are particles and the SVG keeps the cues, labels and outlines.
 *
 * @param {{snapshot: import('../engine/types.js').Snapshot, hasAux?: boolean, speed?: number,
 *          budget?: number}} props `budget` caps the particles
 */
export default function Bars({ snapshot, hasAux = false, speed = 1, budget = 16000 }) {
  const [ref, width] = useWidth()
  const reducedMotion = useReducedMotion()
  const transition = { duration: reducedMotion ? 0 : 0.12 } // shorter than a step at 4x
  const view = layoutBars(snapshot, width, { hasAux })
  const clamp = (x) => Math.min(Math.max(x, 22), width - 22)
  const under = view.plotBottom
  const [renderer, setRenderer] = useState(() => (window.WebGL2RenderingContext ? 'loading' : 'failed'))
  const onReady = useCallback(() => setRenderer((now) => (now === 'failed' ? now : 'ready')), [])
  const onError = useCallback(() => setRenderer('failed'), [])
  const useParticles = !reducedMotion && renderer !== 'failed'
  // The SVG shapes stay solid until the particles are on screen.
  const drawn = useParticles && renderer === 'ready'

  return (
    <div ref={ref} className="relative w-full" data-particles={drawn || undefined}>
      {useParticles && (
        <BarParticles {...{ snapshot, width, hasAux, speed, budget, onReady, onError }} height={view.height} />
      )}
      <svg
        role="img"
        aria-label={`Array values: ${snapshot.array.join(', ')}`}
        width={width}
        height={view.height}
        viewBox={`0 0 ${width} ${view.height}`}
        data-motion={reducedMotion ? 'off' : 'on'}
        className="relative block max-w-full"
      >
        {view.spans
          .filter((s) => s.role === 'range')
          .map((s) => (
            <rect
              key="range-band"
              x={s.x}
              y={view.plotTop}
              width={s.width}
              height={under - view.plotTop}
              className={drawn ? 'fill-transparent' : 'fill-surface'}
            />
          ))}

        <line x1={0} x2={width} y1={view.baseline} y2={view.baseline} className="stroke-line" />

        {view.bars.map((bar) => {
          const centre = bar.x + bar.width / 2
          const markers = bar.roles.filter((role) => CUE[role])
          const isTarget = bar.roles.includes('target')
          const label = view.targetAt === bar.i
          const head = Math.min(bar.y, view.baseline)
          return (
            <g key={bar.i} data-bar={bar.i} data-roles={bar.roles.join(' ')}>
              <motion.rect
                x={bar.x}
                width={bar.width}
                initial={false}
                animate={{ attrY: bar.y, height: bar.height }}
                transition={transition}
                // A swap or write keeps its outline: a cue besides colour and marker.
                className={
                  !drawn
                    ? `${FILL[bar.fill]} stroke-text`
                    : bar.fill === 'swap' || bar.fill === 'write'
                      ? 'fill-transparent stroke-text'
                      : 'fill-transparent stroke-transparent'
                }
              />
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
                <Marker key={role} role={role} x={centre} y={head - 16 - k * 12} />
              ))}
              {label && (
                <text x={clamp(centre)} y={head - 8 - markers.length * 12} textAnchor="middle" className={LABEL}>
                  target
                </text>
              )}
              {view.showValues && (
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
            </g>
          )
        })}

        {view.spans.map((s) => {
          const y = s.role === 'range' ? under + 68 : under + 76
          const bracket = `M${s.x + 1} ${y - 5}V${y}H${s.x + s.width - 1}V${y - 5}`
          return (
            <g key={s.role} data-cue={s.role}>
              {/* Text-colored edge, so the bracket also reads on the light background. */}
              {!drawn && (
                <path d={bracket} strokeWidth={s.role === 'best' ? 4 : 1.5} className="fill-none stroke-text" />
              )}
              {s.role === 'best' && (
                <>
                  {!drawn && <path d={bracket} strokeWidth={2} className="fill-none stroke-accent" />}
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
            <path d={SHAPES.compare} transform={`translate(${view.gap - 5} ${view.plotTop - 10})`} className="fill-text" />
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
                    className={drawn ? 'fill-transparent' : `${moving ? 'fill-accent' : 'fill-muted'} stroke-text`}
                  />
                  {moving && <Marker role="compare" x={bar.x + bar.width / 2} y={bar.y - 12} />}
                  {view.showValues && (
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
