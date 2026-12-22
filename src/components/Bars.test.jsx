// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import Bars from './Bars.jsx'

let root
let container

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  vi.stubGlobal('matchMedia', (query) => ({
    media: query,
    matches: false,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  }))
  container = document.createElement('div')
  root = createRoot(container)
})
afterEach(() => {
  act(() => root.unmount())
  vi.unstubAllGlobals()
})

function draw(array, highlights = [], extra = {}) {
  act(() => root.render(<Bars snapshot={{ array, highlights, ...extra }} hasAux={Boolean(extra.aux)} />))
}
const all = (selector) => [...container.querySelectorAll(selector)]
const bar = (i) => container.querySelector(`[data-bar="${i}"]`)
const rect = (i) => bar(i).querySelector('rect')

test('draws one bar per value, up to 48', () => {
  draw(Array.from({ length: 48 }, (_, i) => i))
  expect(all('[data-bar]')).toHaveLength(48)
})

test.each([
  ['compare', 'fill-state-compare', 'compare'],
  ['swap', 'fill-state-swap', 'swap'],
  ['write', 'fill-state-swap', 'write'],
  ['pivot', 'fill-state-pivot', 'pivot'],
  ['sorted', 'fill-state-sorted', 'check'],
  ['found', 'fill-state-sorted', 'check'],
])('shows %s with its color and a non-color cue', (role, color, cue) => {
  draw([3, 1], [{ role, indices: [0] }])
  expect(rect(0).getAttribute('class')).toContain(color)
  expect(bar(0).querySelector(`[data-cue="${cue}"]`)).not.toBeNull()
  expect(rect(1).getAttribute('class')).toContain('fill-state-rest')
  expect(bar(1).querySelector('[data-cue]')).toBeNull()
})

test('shows pointers, range, best and a target bar', () => {
  draw([3, 1, 2], [
    { role: 'pointer', indices: [0], label: 'low' },
    { role: 'range', range: [0, 2] },
    { role: 'best', range: [1, 2] },
    { role: 'target', indices: [2] },
  ])
  expect(bar(0).querySelector('[data-cue="pointer-low"]').textContent).toBe('low')
  expect(container.querySelector('[data-cue="range"]')).not.toBeNull()
  expect(container.querySelector('[data-cue="best"]').textContent).toBe('best')
  expect(bar(2).querySelector('[data-cue="target"]').getAttribute('stroke-dasharray')).toBe('3 2')
  expect(bar(2).textContent).toContain('target')
})

test('draws negative values below the baseline and labels them', () => {
  draw([4, -4])
  const baseline = parseFloat(container.querySelector('line').getAttribute('y1'))
  expect(parseFloat(rect(0).getAttribute('y'))).toBeLessThan(baseline)
  expect(parseFloat(rect(1).getAttribute('y'))).toBeCloseTo(baseline)
  expect(parseFloat(rect(1).getAttribute('height'))).toBeGreaterThan(2)
  expect(bar(1).textContent).toBe('-4')
})

test('draws the Insertion Sort key above the array', () => {
  draw([2, 3, 3], [], { aux: [{ label: 'key', values: [1], start: 2, next: 0 }] })
  const key = container.querySelector('[data-aux="key"]')
  expect(key.textContent).toBe('key1')
  expect(parseFloat(key.querySelector('rect').getAttribute('y'))).toBeLessThan(parseFloat(rect(2).getAttribute('y')))
})

test('draws both Merge Sort halves, fading used values and marking the next', () => {
  draw([1, 3, 2, 4], [], {
    aux: [
      { label: 'left', values: [1, 3], start: 0, next: 1 },
      { label: 'right', values: [2, 4], start: 2, next: 0 },
    ],
  })
  expect(all('[data-aux]').map((g) => g.dataset.aux)).toEqual(['left', 'right'])
  expect(all('[data-aux] [data-used]')).toHaveLength(1)
  expect(all('[data-aux] [data-next] [data-cue="compare"]')).toHaveLength(2)
})

test.each([0, 2])('draws the gap marker at position %i', (gap) => {
  draw([3, 7], [{ role: 'target', gap }])
  const marker = container.querySelector('[data-cue="gap"]')
  expect(marker.textContent).toBe('target')
  expect(marker.querySelector('line').getAttribute('stroke-dasharray')).toBe('4 3')
})

test('puts only the text color on text, and no NaN anywhere', () => {
  draw([0, -1], [{ role: 'pivot', indices: [0] }, { role: 'target', gap: 1 }])
  for (const text of all('text')) expect(text.getAttribute('class')).toContain('fill-state-ink')
  expect(container.innerHTML).not.toContain('NaN')
})

test('each state has its own marker shape, so colour is never the only cue', () => {
  const shapeOf = (role) => {
    draw([3, 1], [{ role, indices: [0] }])
    return bar(0).querySelector('[data-cue]').outerHTML.replace(/ class="[^"]*"/, '')
  }
  const shapes = ['compare', 'swap', 'sorted', 'pivot'].map(shapeOf)
  expect(new Set(shapes).size).toBe(4)
})

test('every outline is one width and every corner one radius', () => {
  draw([3, 1, 2], [{ role: 'compare', indices: [0] }, { role: 'swap', indices: [1] }, { role: 'target', indices: [2] }])
  const widths = new Set([...container.querySelectorAll('[stroke-width]')].map((el) => el.getAttribute('stroke-width')))
  expect([...widths]).toEqual(['2'])
  const radii = new Set([...container.querySelectorAll('rect[rx]')].map((el) => el.getAttribute('rx')))
  expect([...radii]).toEqual(['3'])
})
