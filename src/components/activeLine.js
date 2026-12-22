// The nearest line at or before `index`. Worked out from the run, so step back and seek agree.
export function activeLine(snapshots, index, count) {
  for (let i = index; i >= 0; i--) {
    const { line } = snapshots[i]
    if (Number.isInteger(line) && line >= 0 && line < count) return line
  }
  return null
}
