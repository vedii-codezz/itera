import { useState } from 'react'
import CodePanel from './CodePanel.jsx'
import MetricsPanel from './MetricsPanel.jsx'
import PseudocodePanel from './PseudocodePanel.jsx'

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

/** Beside the chart: the code or what the algorithm is for, then the counts. */
export default function Inspector({ entry, snapshots, index, target }) {
  // Only the algorithms that have real code get a Code tab.
  const TABS = entry.code ? ['Pseudocode', 'Code', 'Overview'] : ['Pseudocode', 'Overview']
  const [chosen, setTab] = useState(TABS[0])
  const tab = TABS.includes(chosen) ? chosen : TABS[0]

  // Arrows move between tabs here, so they do not step the run.
  const arrows = (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    event.stopPropagation()
    const next = TABS[(TABS.indexOf(tab) + (event.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length]
    setTab(next)
    event.currentTarget.querySelector(`[data-tab="${next}"]`).focus()
  }

  return (
    <div className="grid content-start gap-4 rounded-xl border border-line bg-surface p-4 min-[721px]:max-[940px]:grid-cols-2">
      <div className="min-w-0">
        <div role="tablist" aria-label="Inspector" onKeyDown={arrows} className="mb-2 flex gap-2">
          {TABS.map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              data-tab={name}
              id={`tab-${name}`}
              aria-selected={tab === name}
              aria-controls={`panel-${name}`}
              tabIndex={tab === name ? 0 : -1}
              onClick={() => setTab(name)}
              className={`min-h-11 border-b-2 border-transparent px-2 text-sm font-semibold text-muted aria-selected:border-accent aria-selected:text-text ${ring}`}
            >
              {name}
            </button>
          ))}
        </div>
        <div role="tabpanel" id="panel-Pseudocode" aria-labelledby="tab-Pseudocode" hidden={tab !== 'Pseudocode'}>
          <PseudocodePanel bare lines={entry.pseudocode} snapshots={snapshots} index={index} />
        </div>
        {entry.code && (
          <div role="tabpanel" id="panel-Code" aria-labelledby="tab-Code" hidden={tab !== 'Code'}>
            <CodePanel entry={entry} snapshots={snapshots} index={index} />
          </div>
        )}
        <div role="tabpanel" id="panel-Overview" aria-labelledby="tab-Overview" hidden={tab !== 'Overview'}>
          <div className="flex flex-col gap-2 text-sm">
            <p>{entry.about}</p>
            <p>
              <strong>Use it when:</strong> {entry.useWhen}
            </p>
            <p>
              <strong>Avoid it when:</strong> {entry.avoidWhen}
            </p>
          </div>
        </div>
      </div>
      <MetricsPanel entry={entry} snapshot={snapshots[index]} target={target} />
    </div>
  )
}
