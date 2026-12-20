// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { presets } from '../data/presets.js'
import RaceMode from './RaceMode.jsx'

let root
let container

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.body.appendChild(document.createElement('div'))
  root = createRoot(container)
  const Harness = () => {
    const [ids, setIds] = useState(['bubble', 'merge', 'quick'])
    return <RaceMode input={presets[0]} setInput={() => {}} {...{ ids, setIds }} />
  }
  act(() => root.render(<Harness />))
})
afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const lanes = () => [...container.querySelectorAll('section')]
const box = (name) => [...container.querySelectorAll('label')].find((l) => l.textContent === name).firstChild

test('offers only the sorts, keeps two lanes, and names each one', () => {
  expect(container.querySelectorAll('input[type="checkbox"]')).toHaveLength(7)
  expect(container.textContent).toContain('Only the sorting algorithms are offered')
  expect(lanes().map((l) => document.getElementById(l.getAttribute('aria-labelledby')).textContent)).toEqual([
    'Bubble Sort',
    'Merge Sort',
    'Quick Sort',
  ])
  act(() => box('Merge Sort').click())
  expect(lanes()).toHaveLength(2)
  expect(box('Bubble Sort').disabled).toBe(true)
  act(() => box('Insertion Sort').click())
  expect(box('Bubble Sort').disabled).toBe(false)
})

test('shows the winner only at the end, and restart clears it', () => {
  const seek = container.querySelector('input[type="range"]')
  expect(container.querySelector('[data-winner]')).toBeNull()
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(seek, seek.max)
    seek.dispatchEvent(new Event('input', { bubbles: true }))
  })
  expect(lanes().every((l) => l.textContent.includes('Finished in'))).toBe(true)
  expect(container.querySelectorAll('[data-winner]')).toHaveLength(1)
  expect(container.querySelector('[aria-live="polite"]').textContent).toContain('Winner:')
  act(() => [...container.querySelectorAll('button')].find((b) => b.textContent === 'Reset').click())
  expect(container.querySelector('[data-winner]')).toBeNull()
  expect(container.textContent).not.toContain('Finished in')
})
