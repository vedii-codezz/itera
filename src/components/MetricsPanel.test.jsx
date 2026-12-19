// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { buildRun } from '../engine/buildRun.js'
import { defaultInputs } from '../data/structureInputs.js'
import { algorithms } from '../engine/registry.js'
import MetricsPanel from './MetricsPanel.jsx'

let root
let container
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  root = createRoot(container)
})
afterEach(() => act(() => root.unmount()))

const byId = (id) => algorithms.find((a) => a.id === id)
function show(entry, snapshots, index) {
  act(() =>
    root.render(<MetricsPanel entry={entry} snapshot={snapshots[index]} index={index} length={snapshots.length} />),
  )
}
const rows = () =>
  Object.fromEntries(
    [...container.querySelectorAll('dt')].map((dt) => [dt.textContent, dt.nextSibling.textContent]),
  )

test('updates with the step and shows final totals only at the end', () => {
  const entry = byId('bubble')
  const { snapshots } = buildRun(entry.run([2, 1]))
  show(entry, snapshots, 0)
  expect(rows()).toMatchObject({ Comparisons: '1', Writes: '0', Step: `1 / ${snapshots.length}` })
  expect(container.textContent).not.toContain('Final totals')
  show(entry, snapshots, 1)
  expect(rows()).toMatchObject({ Writes: '2', Step: `2 / ${snapshots.length}` })
  show(entry, snapshots, snapshots.length - 1)
  expect(container.textContent).toContain('Final totals')
  expect(container.querySelector('[data-done]')).not.toBeNull()
})

test.each(algorithms.map((a) => [a.name, a]))('lists the metrics and complexity of %s', (_, entry) => {
  const values = entry.input ? defaultInputs[entry.input].value : [3, -1, 2]
  const { snapshots } = buildRun(entry.run(values, entry.needsTarget ? 2 : undefined))
  show(entry, snapshots, snapshots.length - 1)
  const labels = {
    comparisons: 'Comparisons',
    writes: 'Writes',
    currentSum: 'Current sum',
    bestSum: 'Best sum',
    operations: 'Operations',
    visits: 'Visits',
    collisions: 'Collisions',
    additions: 'Additions',
    cells: 'Cells filled',
  }
  expect(Object.keys(rows())).toEqual([...entry.metrics.map((k) => labels[k]), 'Step', 'Best', 'Average', 'Worst', 'Space'])
  expect(rows().Space).toBe(entry.complexity.space)
})
