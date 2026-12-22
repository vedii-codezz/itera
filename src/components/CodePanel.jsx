import { Check, Copy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { LANGUAGES } from '../data/codeLanguages.js'
import { codeLineFor } from '../engine/codeLine.js'
import { useCodeLanguage } from '../settings/useCodeLanguage.js'
import { activeLine } from './activeLine.js'

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

/**
 * Real code in the chosen language, with the line of the current step marked.
 *
 * @param {{entry: import('../engine/types.js').AlgorithmEntry, snapshots: readonly {line?: number}[], index: number}} props
 */
export default function CodePanel({ entry, snapshots, index }) {
  const [chosen, choose] = useCodeLanguage()
  const [note, setNote] = useState('')
  const box = useRef(null)

  const languages = LANGUAGES.filter(({ id }) => entry.code?.[id])
  const language = languages.find(({ id }) => id === chosen) ?? languages[0]
  const sample = language && entry.code[language.id]
  const lines = sample ? sample.source.split('\n') : []
  const active = codeLineFor(sample, activeLine(snapshots, index, entry.pseudocode.length))

  // Keeps the current line in sight, without scrolling the page.
  useEffect(() => {
    const line = box.current?.querySelector('[aria-current]')
    if (!line) return
    const { scrollTop, clientHeight } = box.current
    if (line.offsetTop < scrollTop) box.current.scrollTop = line.offsetTop
    else if (line.offsetTop + line.offsetHeight > scrollTop + clientHeight) {
      box.current.scrollTop = line.offsetTop + line.offsetHeight - clientHeight
    }
  }, [active, language?.id])

  useEffect(() => {
    if (!note) return undefined
    const timer = setTimeout(() => setNote(''), 1800)
    return () => clearTimeout(timer)
  }, [note])

  if (!language) return null

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(sample.source)
      setNote('Copied')
    } catch {
      setNote('Copy failed')
    }
  }

  // Arrows move between languages here, so they do not step the run.
  const arrows = (event) => {
    const at = languages.indexOf(language)
    const next = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: languages.length - 1 }[event.key]
    if (next === undefined) return
    event.preventDefault()
    event.stopPropagation()
    const target = languages[(next + languages.length) % languages.length]
    choose(target.id)
    event.currentTarget.querySelector(`[data-language="${target.id}"]`).focus()
  }

  const CopyIcon = note === 'Copied' ? Check : Copy

  return (
    <section aria-label="Code">
      <div className="mb-2 flex items-center gap-2">
        <div role="tablist" aria-label="Language" onKeyDown={arrows} className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
          {languages.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              data-language={id}
              id={`code-tab-${id}`}
              aria-selected={id === language.id}
              aria-controls="code-view"
              tabIndex={id === language.id ? 0 : -1}
              onClick={() => choose(id)}
              className={`min-h-11 shrink-0 border-b-2 border-transparent px-2 text-sm font-semibold whitespace-nowrap text-muted aria-selected:border-mint aria-selected:text-text ${ring}`}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={copy}
          aria-label={`Copy ${language.label} code`}
          className={`inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg border border-line px-3 text-sm font-semibold ${ring}`}
        >
          <CopyIcon size={16} aria-hidden="true" />
          Copy
        </button>
      </div>
      <p role="status" className="sr-only">
        {note}
      </p>
      <div
        ref={box}
        role="tabpanel"
        id="code-view"
        aria-labelledby={`code-tab-${language.id}`}
        tabIndex={0}
        className={`max-h-80 overflow-auto rounded-lg border border-line bg-bg ${ring}`}
      >
        <ol className="w-max min-w-full font-mono text-[13px]">
          {lines.map((text, i) => (
            <li
              key={i}
              aria-current={i === active ? 'step' : undefined}
              className={`flex gap-3 border-l-4 py-0.5 pr-3 ${i === active ? 'border-mint bg-mint/15' : 'border-transparent'}`}
            >
              <span aria-hidden="true" className="w-6 shrink-0 pl-1 text-right text-muted">
                {i + 1}
              </span>
              <code className="whitespace-pre">{text}</code>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
