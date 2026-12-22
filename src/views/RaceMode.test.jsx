// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test } from 'vitest'
import RaceMode from './RaceMode.jsx'

let root
let container
const five = { name: 'Small', values: [9, 4, 17, 2, 12], target: 8 }

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.body.appendChild(document.createElement('div'))
  root = createRoot(container)
  const Harness = () => {
    const [ids, setIds] = useState(['bubble', 'merge', 'quick'])
    return <RaceMode input={five} setInput={() => {}} {...{ ids, setIds }} />
  }
  act(() => root.render(<Harness />))
})
afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const lanes = () => [...container.querySelectorAll('section')]
const names = () => lanes().map((l) => l.querySelector('h2').textContent)
const press = (name) => act(() => [...container.querySelectorAll('button')].find((b) => b.textContent === name).click())
const box = (name) => [...container.querySelectorAll('label')].find((l) => l.textContent === name).firstChild
const choose = (...wanted) => {
  press('Choose algorithms')
  for (const input of container.querySelectorAll('dialog input')) {
    if (input.checked !== wanted.includes(input.parentElement.textContent)) act(() => input.click())
  }
  press('Apply')
}
const seek = (frame) =>
  act(() => {
    const slider = container.querySelector('input[type="range"]')
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(slider, String(frame - 1))
    slider.dispatchEvent(new Event('input', { bubbles: true }))
  })
const counts = () => lanes().map((l) => [...l.querySelectorAll('dd')].map((d) => Number(d.textContent)))
const finished = () => lanes().map((l) => l.querySelector('[data-finished]') !== null)
const result = () => container.querySelector('[data-result]').textContent

test('starts with three lanes and accepts two or three, saying why not', () => {
  expect(names()).toEqual(['Bubble Sort', 'Merge Sort', 'Quick Sort'])
  press('Choose algorithms')
  expect(container.querySelectorAll('dialog input')).toHaveLength(6)
  act(() => box('Heap Sort').click())
  press('Apply')
  expect(container.querySelector('[role="alert"]').textContent).toBe('Choose 2 or 3 algorithms: 4 chosen.')
  expect(names()).toHaveLength(3)
  press('Cancel')
  choose('Bubble Sort')
  expect(container.querySelector('[role="alert"]')).not.toBeNull()
  press('Cancel')
  choose('Heap Sort', 'Bubble Sort')
  expect(names()).toEqual(['Bubble Sort', 'Heap Sort'])
})

// The engine's own counts for 9, 4, 17, 2, 12 (comparisons, writes, steps).
test('both groups finish with the engine’s counts', () => {
  seek(29)
  expect(counts()).toEqual([[10, 10, 20], [8, 12, 29], [7, 6, 18]])
  choose('Insertion Sort', 'Selection Sort', 'Heap Sort')
  seek(22)
  expect(counts()).toEqual([[7, 8, 21], [10, 6, 19], [10, 18, 22]])
})

test('a finished lane freezes, and seeking back restores it', () => {
  seek(19)
  expect(finished()).toEqual([false, false, true])
  expect(counts().map((c) => c[2])).toEqual([19, 19, 18])
  expect(result()).toBe('')
  seek(16)
  expect(finished()).toEqual([false, false, false])
  expect(counts().map((c) => c[2])).toEqual([16, 16, 16])
})

test('the end names every tie, for comparisons and for writes', () => {
  choose('Quick Sort', 'Insertion Sort', 'Selection Sort')
  seek(99)
  expect(result()).toBe(
    'Fewest comparisons: Insertion Sort and Quick Sort (7). Fewest writes: Quick Sort and Selection Sort (6).',
  )
  press('Reset')
  expect(result()).toBe('')
})

test('shows the same key to the states as the Visualizer, and every lane draws with it', () => {
  const key = [...container.querySelectorAll('ul[aria-label="Legend"] li')].map((li) => li.lastChild.textContent)
  expect(key).toEqual(['Waiting', 'Comparing', 'Swapping or writing', 'In place or found', 'Pivot'])
  // Every lane is one Bars drawing with the shared stroke width.
  expect(container.querySelectorAll('svg[role="img"]')).toHaveLength(3)
})
