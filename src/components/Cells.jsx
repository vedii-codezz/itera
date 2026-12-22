// The row of indexed cells of a worked pattern, with pointer labels above and an optional second row.

// The same stroke width and corner radius as every diagram (diagramStyle.js), in its state colours.
const box = 'flex h-11 items-center justify-center rounded-[3px] border-2 px-0.5 font-mono text-[16px] tabular-nums'

/** @param {{values: number[], frame: import('../data/walks.js').Frame, rowName?: string}} props */
export default function Cells({ values, frame, rowName }) {
  // Arrows scroll the row here, so they do not step the walkthrough.
  const keep = (event) => event.key.startsWith('Arrow') && event.stopPropagation()

  return (
    // A long row scrolls here, not the page, so that no index or sign is clipped.
    <div role="group" aria-label="Indexed cells" tabIndex={0} onKeyDown={keep} className="overflow-x-auto pb-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
      <ol className="mx-auto flex w-max gap-1 sm:gap-1.5">
        {values.map((value, i) => {
          const active = frame.active.includes(i)
          const dim = frame.dim.includes(i)
          return (
            <li
              key={i}
              data-cell={i}
              data-active={active || undefined}
              data-dim={dim || undefined}
              className="flex min-w-8 flex-col gap-1 text-center sm:min-w-14"
            >
              <span data-pointer className="h-5 font-mono text-sm font-bold whitespace-nowrap text-state-compare">
                {frame.pointers[i]}
              </span>
              {/* The cell in play has the compare colour and its pointer label above it; a dropped cell is dashed
                  and muted. Neither reads by colour alone, and the text keeps its contrast. */}
              <span className={`${box} ${active ? 'border-state-compare bg-state-compare/10 text-state-ink' : dim ? 'border-dashed border-state-rest/60 text-state-rest/70' : 'border-state-rest text-state-ink'}`}>
                {value}
              </span>
              <span className="font-mono text-sm text-muted">{i}</span>
              {frame.row && (
                <span data-second aria-label={`${rowName} at ${i}: ${frame.row[i] === '' ? 'not yet known' : frame.row[i]}`} role="img" className={`${box} border-state-rest/50 ${frame.row[i] === '' ? '' : 'border-state-sorted text-state-sorted'}`}>
                  {frame.row[i]}
                </span>
              )}
            </li>
          )
        })}
      </ol>
      {frame.row && <p className="mt-1 text-center text-sm text-muted">Second row: {rowName.toLowerCase()}</p>}
    </div>
  )
}
