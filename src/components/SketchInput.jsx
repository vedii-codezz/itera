import { useState } from 'react'
import { parseTarget, parseValues, SKETCH_LIMITS } from '../data/parseInput.js'

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const button = `min-h-11 rounded-lg border border-line px-3 text-sm font-semibold ${ring}`
const field = `min-h-11 rounded-lg border border-line bg-bg px-3 font-mono ${ring}`

/**
 * A draft of a walk's input, checked before it is applied.
 *
 * @param {{applied: import('../data/walks.js').WalkInput, extra?: 'target'|'width',
 *          onApply: (input: import('../data/walks.js').WalkInput) => void, onCancel: () => void}} props
 */
export default function SketchInput({ applied, extra, onApply, onCancel }) {
  const [text, setText] = useState(applied.values.join(', '))
  const [number, setNumber] = useState(String(applied[extra] ?? ''))
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const parsed = parseValues(text, SKETCH_LIMITS)
    if (!parsed.ok) return setError(parsed.error)
    const { values } = parsed
    if (extra === 'target') {
      const target = parseTarget(number, SKETCH_LIMITS)
      return target.ok ? onApply({ values, target: target.target }) : setError(target.error)
    }
    if (extra === 'width') {
      const width = Number(number)
      if (!Number.isInteger(width) || width < 1 || width > values.length) {
        return setError(`The window width must be a whole number from 1 to ${values.length}.`)
      }
      return onApply({ values, width })
    }
    // A query (Prefix Sum) covers everything after the first value; the Stack ignores it.
    onApply({ values, from: 1, to: values.length - 1 })
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm">
        Values ({SKETCH_LIMITS.minLength} to {SKETCH_LIMITS.maxLength} integers from {SKETCH_LIMITS.min} to {SKETCH_LIMITS.max})
        <input type="text" value={text} onChange={(event) => setText(event.target.value)} className={field} />
      </label>
      {extra && (
        <label className="flex flex-col gap-1 text-sm">
          {extra === 'target' ? 'Target sum' : 'Window width'}
          <input type="text" inputMode="numeric" value={number} onChange={(event) => setNumber(event.target.value)} className={field} />
        </label>
      )}
      {error && (
        <p role="alert" className="text-sm font-semibold">
          {error}
        </p>
      )}
      <div className="flex gap-3">
        <button type="submit" className={button}>
          Apply
        </button>
        <button type="button" onClick={onCancel} className={button}>
          Cancel
        </button>
      </div>
    </form>
  )
}
