// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test } from 'vitest'
import PseudocodePanel from './PseudocodePanel.jsx'

const lines = ['for i', '  if a', '    swap', '  next', 'done']
// Invalid: missing, negative, past the end.
const snapshots = [{}, { line: 3 }, {}, { line: -1 }, { line: 99 }, { line: 0 }]

let root
let container
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  root = createRoot(container)
})
afterEach(() => act(() => root.unmount()))

const show = (index) => act(() => root.render(<PseudocodePanel lines={lines} snapshots={snapshots} index={index} />))
const items = () => [...container.querySelectorAll('li')]
const current = () => items().findIndex((li) => li.getAttribute('aria-current') === 'step')

test('shows every line with its indentation', () => {
  show(1)
  expect([...container.querySelectorAll('code')].map((c) => c.textContent)).toEqual(lines)
})

test('follows the snapshot and keeps the last line when none applies', () => {
  const seen = [1, 2, 3, 4, 5, 2].map((index) => (show(index), current()))
  expect(seen).toEqual([3, 3, 3, 3, 0, 3])
})

test('highlights nothing before the first valid line', () => {
  show(0)
  expect(current()).toBe(-1)
})

test('marks the active line without relying on color', () => {
  show(1)
  const active = items()[3]
  expect(active.textContent.startsWith('>')).toBe(true)
  expect(active.className).toContain('font-bold')
  expect(active.className).toContain('border-accent')
  expect(container.textContent.match(/>/g)).toHaveLength(1)
})
