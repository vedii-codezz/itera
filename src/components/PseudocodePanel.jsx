import { useEffect, useRef } from 'react'

// The nearest line at or before `index`. Worked out from the run, so step back and seek agree.
function activeLine(snapshots, index, count) {
  for (let i = index; i >= 0; i--) {
    const { line } = snapshots[i]
    if (Number.isInteger(line) && line >= 0 && line < count) return line
  }
  return null
}

/**
 * @param {{lines: string[], snapshots: readonly {line?: number}[], index: number, bare?: boolean}} props
 *        `bare` leaves out the card around it, and scrolls a long listing inside itself.
 */
export default function PseudocodePanel({ lines, snapshots, index, bare = false }) {
  const active = activeLine(snapshots, index, lines.length)
  const list = useRef(null)

  // Keeps the current line in sight, without scrolling the page.
  useEffect(() => {
    const line = list.current.querySelector('[aria-current]')
    if (!bare || !line) return
    const { scrollTop, clientHeight } = list.current
    if (line.offsetTop < scrollTop) list.current.scrollTop = line.offsetTop
    else if (line.offsetTop + line.offsetHeight > scrollTop + clientHeight) {
      list.current.scrollTop = line.offsetTop + line.offsetHeight - clientHeight
    }
  }, [active, bare])

  return (
    <section aria-labelledby="pseudocode-title" className={bare ? '' : 'rounded-xl border border-line bg-surface p-4'}>
      <h2 id="pseudocode-title" className={bare ? 'sr-only' : 'mb-2 text-sm font-semibold'}>
        Pseudocode
      </h2>
      <ol ref={list} tabIndex={bare ? 0 : undefined} className={`font-mono text-[13px] ${bare ? 'relative max-h-80 overflow-auto' : ''}`}>
        {lines.map((text, i) => (
          <li
            key={i}
            aria-current={i === active ? 'step' : undefined}
            className={`flex gap-2 border-l-4 py-1 pr-1 ${
              i === active ? 'border-accent bg-accent/10 font-bold' : 'border-transparent'
            }`}
          >
            <span aria-hidden="true" className="w-2 shrink-0 pl-1">
              {i === active ? '>' : ''}
            </span>
            <span aria-hidden="true" className="w-5 shrink-0 text-right text-muted">
              {i + 1}
            </span>
            <code className="min-w-0 whitespace-pre-wrap">{text}</code>
          </li>
        ))}
      </ol>
    </section>
  )
}
