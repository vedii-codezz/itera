import { CircleAlert, Info, Shuffle } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { LAB_LIMITS, parseTarget, parseValues, splitValues } from '../data/parseInput.js'
import { presets } from '../data/presets.js'
import { randomValues } from '../data/randomValues.js'
import MetallicButton from './MetallicButton.jsx'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const button = `inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm ${focusRing}`
const secondary = `${button} border border-muted`
const field = `rounded-lg border border-muted bg-bg p-2 font-mono text-[14px] text-text aria-invalid:border-2 aria-invalid:border-text ${focusRing}`

// Always in the page, so that screen readers notice the text appearing.
function FieldError({ id, message }) {
  return (
    <p id={id} role="alert" className="flex items-center gap-1 text-sm font-semibold">
      {message && (
        <>
          <CircleAlert size={16} aria-hidden="true" className="shrink-0" />
          {message}
        </>
      )}
    </p>
  )
}

// A small sketch of the draft. Decorative: the field already holds the numbers.
function Preview({ values }) {
  const max = Math.max(0, ...values)
  const min = Math.min(0, ...values)
  const unit = 40 / (max - min || 1)
  return (
    <svg data-preview aria-hidden="true" viewBox={`0 0 ${LAB_LIMITS.maxLength * 5} 42`} className="h-10 w-full max-w-md" preserveAspectRatio="none">
      {values.map((value, i) => (
        <rect
          key={i}
          x={i * 5}
          y={1 + (max - Math.max(value, 0)) * unit}
          width="4"
          height={Math.max(Math.abs(value) * unit, 1)}
          rx="1"
          className="fill-state-rest"
        />
      ))}
    </svg>
  )
}

/**
 * Edits a draft; nothing changes outside until a valid draft is submitted.
 *
 * @param {{applied: {name: string, values: number[], target: number},
 *          entry: import('../engine/types.js').AlgorithmEntry,
 *          onApply: (input: {name: string, values: number[], target: number}) => void,
 *          onCancel?: () => void}} props
 */
export default function InputStudio({ applied, entry, onApply, onCancel }) {
  const id = useId()
  const valuesRef = useRef(null)
  const targetRef = useRef(null)
  const toDraft = (input) => ({ name: input.name, text: input.values.join(', '), target: String(input.target) })
  const [draft, setDraft] = useState(() => toDraft(applied))
  const [errors, setErrors] = useState({})

  const parsed = parseValues(draft.text, LAB_LIMITS)
  const willBeSorted = entry.requiresSorted && parsed.ok && parsed.values.some((v, i, a) => i > 0 && a[i - 1] > v)

  const load = (next) => {
    setDraft(next)
    setErrors({})
  }

  function submit(event) {
    event.preventDefault()
    const target = parseTarget(draft.target, LAB_LIMITS)
    // A hidden field cannot be corrected, so it falls back to the applied target.
    const targetError = entry.needsTarget ? target.error : undefined
    setErrors({ values: parsed.error, target: targetError })
    if (!parsed.ok) return valuesRef.current.focus()
    if (targetError) return targetRef.current.focus()
    onApply({ name: draft.name, values: parsed.values, target: target.ok ? target.target : applied.target })
  }

  return (
    <form onSubmit={submit} noValidate aria-label="Input Studio" className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-1 text-sm font-semibold">Presets</legend>
        {presets.map((preset) => (
          <button key={preset.id} type="button" onClick={() => load(toDraft(preset))} className={secondary}>
            {preset.name}
          </button>
        ))}
        <button
          type="button"
          onClick={() => load({ ...draft, name: 'Custom', text: randomValues().join(', ') })}
          className={secondary}
        >
          <Shuffle size={16} aria-hidden="true" />
          Randomize
        </button>
      </fieldset>

      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap justify-between gap-x-4 text-sm">
          <label htmlFor={`${id}-values`}>Values (integers, comma or space separated)</label>
          <span className="font-mono text-[14px] tabular-nums">
            {splitValues(draft.text).length} / {LAB_LIMITS.maxLength}
          </span>
        </div>
        <textarea
          id={`${id}-values`}
          ref={valuesRef}
          rows={3}
          value={draft.text}
          onChange={(event) => {
            setDraft({ ...draft, name: 'Custom', text: event.target.value })
            setErrors({ ...errors, values: undefined })
          }}
          // One logical line: Enter submits, as in a text field.
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              event.target.form.requestSubmit()
            }
          }}
          aria-invalid={errors.values ? true : undefined}
          aria-describedby={`${id}-values-error`}
          className={`w-full resize-y ${field}`}
        />
        <FieldError id={`${id}-values-error`} message={errors.values} />
        {willBeSorted && (
          <p className="flex items-center gap-1 text-sm">
            <Info size={16} aria-hidden="true" className="shrink-0" />
            This input will be sorted for {entry.name}.
          </p>
        )}
      </div>

      {entry.needsTarget && (
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-target`} className="text-sm">
            Target ({entry.name} only)
          </label>
          <input
            id={`${id}-target`}
            ref={targetRef}
            type="text"
            value={draft.target}
            onChange={(event) => {
              setDraft({ ...draft, target: event.target.value })
              setErrors({ ...errors, target: undefined })
            }}
            aria-invalid={errors.target ? true : undefined}
            aria-describedby={`${id}-target-error`}
            className={`w-24 ${field}`}
          />
          <FieldError id={`${id}-target-error`} message={errors.target} />
        </div>
      )}

      <div>
        <p className="mb-1 text-sm">Preview</p>
        <Preview values={parsed.ok ? parsed.values : []} />
      </div>

      <div className="flex justify-end gap-2">
        <button type="button" onClick={() => load(toDraft(applied))} className={secondary}>
          Reset
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={secondary}>
            Cancel
          </button>
        )}
        <MetallicButton type="submit">Visualize</MetallicButton>
      </div>
    </form>
  )
}
