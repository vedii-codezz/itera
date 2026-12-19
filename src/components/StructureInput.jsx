import { CircleAlert } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { structureInputs } from '../data/structureInputs.js'
import MetallicButton from './MetallicButton.jsx'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const secondary = `inline-flex min-h-10 items-center justify-center rounded-lg border border-muted px-3 text-sm ${focusRing}`
const field = `w-full resize-y rounded-lg border border-muted bg-bg p-2 font-mono text-[14px] text-text aria-invalid:border-2 aria-invalid:border-text ${focusRing}`

/**
 * Input Studio for an algorithm that does not take a plain array. Edits a draft; nothing changes
 * outside until a valid draft is submitted.
 *
 * @param {{kind: string, applied: {name: string, fields: Record<string, string>},
 *          onApply: (input: {name: string, fields: object, value: unknown}) => void}} props
 */
export default function StructureInput({ kind, applied, onApply }) {
  const id = useId()
  const form = useRef(null)
  const { fields, presets, parse } = structureInputs[kind]
  const [draft, setDraft] = useState(applied)
  const [errors, setErrors] = useState({})

  const load = (next) => {
    setDraft(next)
    setErrors({})
  }

  function submit(event) {
    event.preventDefault()
    const parsed = parse(draft.fields)
    setErrors(parsed.errors ?? {})
    if (!parsed.ok) return form.current.elements[Object.keys(parsed.errors)[0]].focus()
    onApply({ name: draft.name, fields: draft.fields, value: parsed.value })
  }

  return (
    <form ref={form} onSubmit={submit} noValidate aria-label="Input Studio" className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-1 text-sm font-semibold">Presets</legend>
        {presets.map((preset) => (
          <button key={preset.id} type="button" onClick={() => load(preset)} className={secondary}>
            {preset.name}
          </button>
        ))}
      </fieldset>
      {fields.map(({ name, label }) => (
        <div key={name} className="flex flex-col gap-1">
          <label htmlFor={`${id}-${name}`} className="text-sm">
            {label}
          </label>
          <textarea
            id={`${id}-${name}`}
            name={name}
            rows={2}
            value={draft.fields[name]}
            onChange={(event) => {
              setDraft({ name: 'Custom', fields: { ...draft.fields, [name]: event.target.value } })
              setErrors({ ...errors, [name]: undefined })
            }}
            // One logical line: Enter submits, as in a text field.
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                event.target.form.requestSubmit()
              }
            }}
            aria-invalid={errors[name] ? true : undefined}
            aria-describedby={`${id}-${name}-error`}
            className={field}
          />
          {/* Always in the page, so that screen readers notice the text appearing. */}
          <p id={`${id}-${name}-error`} role="alert" className="flex items-center gap-1 text-sm font-semibold">
            {errors[name] && (
              <>
                <CircleAlert size={16} aria-hidden="true" className="shrink-0" />
                {errors[name]}
              </>
            )}
          </p>
        </div>
      ))}
      <div className="flex justify-end gap-2">
        <button type="button" onClick={() => load(applied)} className={secondary}>
          Reset
        </button>
        <MetallicButton type="submit">Visualize</MetallicButton>
      </div>
    </form>
  )
}
