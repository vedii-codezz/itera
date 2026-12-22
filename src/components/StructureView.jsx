import { useSettings } from '../settings/useSettings.js'
import { useCallback, useMemo, useState } from 'react'
import { LABEL, RADIUS, STROKE_W } from './diagramStyle.js'
import { layoutStructure } from './structureLayout.js'
import StructureParticles from './StructureParticles.jsx'
import { useWidth } from './useWidth.js'

// What a screen reader hears: every labelled item, marked ones with their role.
const describe = ({ items }) =>
  Object.values(items)
    .filter((item) => item.label)
    .map((item) => (item.role ? `${item.label} (${item.role})` : item.label))
    .join(', ') || 'empty'

// The colour of a marked item, by what it means in every diagram: comparing is Flashlight, finding or
// visiting is Mint, anything else being changed (push, pop, write...) is Mint too but drawn solid.
const MARK = { compare: 'stroke-state-compare', found: 'stroke-state-sorted', visit: 'stroke-state-sorted', path: 'stroke-state-sorted' }

function Shape({ item, solid }) {
  // A marked item is coloured, and compared cells are dashed: colour is never the only cue. Lines are
  // always drawn: particles alone would lose an arrowhead.
  const stroke = item.role
    ? MARK[item.role] ?? 'stroke-state-swap'
    : solid || item.type === 'line'
      ? 'stroke-state-rest'
      : 'stroke-transparent'
  const fill = solid ? 'fill-bg' : 'fill-transparent'
  const dash = item.role === 'compare' ? '5 3' : undefined
  if (item.type === 'line') {
    const [x1, y1] = item.from
    const [x2, y2] = item.to
    return <line {...{ x1, y1, x2, y2 }} strokeWidth={STROKE_W} strokeDasharray={dash} className={stroke} />
  }
  if (item.type === 'node') {
    return <circle cx={item.x} cy={item.y} r={item.r} strokeWidth={STROKE_W} strokeDasharray={dash} className={`${fill} ${stroke}`} />
  }
  return (
    <rect
      x={item.x - item.w / 2}
      y={item.y - item.h / 2}
      width={item.w}
      height={item.h}
      rx={RADIUS}
      strokeWidth={STROKE_W}
      strokeDasharray={dash}
      className={`${fill} ${stroke}`}
    />
  )
}

// Text on its own patch of background, so that particles never run through it.
function Label({ x, y, size = 11, children }) {
  const width = String(children).length * size * 0.62 + 6
  return (
    <g>
      <rect x={x - width / 2} y={y - size + 1} width={width} height={size + 4} rx={RADIUS} className="fill-bg" />
      <text x={x} y={y} textAnchor="middle" fontSize={size} className={LABEL}>
        {children}
      </text>
    </g>
  )
}
// Where an item's label goes: on the item, or part of the way along a line.
const middle = ({ type, x, y, from, to, labelAt = 0.5 }) =>
  type === 'line' ? [from[0] + (to[0] - from[0]) * labelAt, from[1] + (to[1] - from[1]) * labelAt] : [x, y]

/**
 * Draws one snapshot of a structure (not an array). Particles when WebGL2 and motion allow; the SVG
 * on top keeps labels and outlines, and is the whole still picture otherwise.
 */
export default function StructureView({ snapshots, index, speed = 1 }) {
  const [ref, width] = useWidth()
  const { reducedMotion } = useSettings()
  const layouts = useMemo(() => snapshots.map((s) => layoutStructure(s, width)), [snapshots, width])
  // The tallest step, so that the panels below do not jump.
  const height = useMemo(() => Math.max(...layouts.map((l) => l.height)), [layouts])
  const [renderer, setRenderer] = useState(() => (window.WebGL2RenderingContext ? 'loading' : 'failed'))
  const onReady = useCallback(() => setRenderer((now) => (now === 'failed' ? now : 'ready')), [])
  const onError = useCallback(() => setRenderer('failed'), [])
  const useParticles = !reducedMotion && renderer !== 'failed'
  const drawn = useParticles && renderer === 'ready'
  // A new run is shorter or longer before the index catches up.
  const at = Math.min(index, layouts.length - 1)
  const { items, notes } = layouts[at]

  return (
    <div ref={ref} className="relative w-full" data-particles={drawn || undefined}>
      {useParticles && <StructureParticles {...{ layouts, width, height, speed, onReady, onError }} index={at} />}
      <svg
        role="img"
        aria-label={`${snapshots[at].kind}: ${describe(layouts[at])}`}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        data-motion={reducedMotion ? 'off' : 'on'}
        className="relative block max-w-full"
      >
        {Object.entries(items).map(([id, item]) => (
          <g key={id} data-item={id} data-role={item.role}>
            <Shape item={item} solid={!drawn} />
          </g>
        ))}
        {Object.entries(items).map(([id, item]) => {
          if (!item.label) return null
          const [x, y] = middle(item)
          return (
            <Label key={id} x={x} y={y + 4}>
              {item.label}
            </Label>
          )
        })}
        {notes.map((note) => (
          <Label key={`${note.x} ${note.y} ${note.text}`} x={note.x} y={note.y} size={11}>
            {note.text}
          </Label>
        ))}
      </svg>
    </div>
  )
}
