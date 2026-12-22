// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { algorithms } from '../engine/registry.js'
import { setCodeLanguage } from '../settings/useCodeLanguage.js'
import CodePanel from './CodePanel.jsx'

const entry = algorithms.find((a) => a.id === 'bubble')
// Lines of Bubble Sort: 3 compare, 4 swap, 6 stop check.
const snapshots = [{ line: 3 }, { line: 4 }, { line: 6 }, {}]

let root
let container
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  setCodeLanguage('cpp') // the hook also keeps the last choice in memory
  localStorage.clear()
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})
afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const show = (index = 0, e = entry) => act(() => root.render(<CodePanel entry={e} snapshots={snapshots} index={index} />))
const tabs = () => [...container.querySelectorAll('[role="tab"]')]
const selected = () => tabs().find((tab) => tab.getAttribute('aria-selected') === 'true')
const marked = () => container.querySelector('li[aria-current="step"] code')?.textContent
const click = (el) => act(() => el.click())

test('starts on C++ with one selected tab for each language', () => {
  show()
  expect(tabs().map((tab) => tab.textContent)).toEqual(['C++', 'C', 'Java', 'JavaScript', 'Python'])
  expect(selected().textContent).toBe('C++')
  expect(tabs().filter((tab) => tab.tabIndex === 0)).toHaveLength(1)
  expect(container.querySelector('code').textContent).toBe(entry.code.cpp.source.split('\n')[0])
})

test('marks the line of the current step, in every language', () => {
  for (const tab of tabs().length ? tabs() : (show(), tabs())) {
    click(tab)
    const { source, map } = entry.code[tab.dataset.language]
    const lines = source.split('\n')
    for (const [index, line] of [[0, 3], [1, 4], [2, 6]]) {
      show(index)
      expect(marked()).toBe(lines[map[line]])
    }
  }
})

test('switching language changes the code and is remembered', () => {
  show()
  click(tabs().find((tab) => tab.textContent === 'Python'))
  expect(selected().textContent).toBe('Python')
  expect(container.querySelector('code').textContent).toBe('def bubble_sort(a):')
  expect(localStorage.getItem('itera-code-language')).toBe('python')

  act(() => root.unmount())
  root = createRoot(container)
  show()
  expect(selected().textContent).toBe('Python')
})

test('arrow keys move between languages and stay out of the player', () => {
  show()
  const seen = vi.fn()
  window.addEventListener('keydown', seen)
  act(() => void tabs()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })))
  window.removeEventListener('keydown', seen)
  expect(selected().textContent).toBe('C')
  expect(seen).not.toHaveBeenCalled()
})

test('a stored language that does not exist falls back to the first', () => {
  localStorage.setItem('itera-code-language', 'cobol')
  show()
  expect(selected().textContent).toBe('C++')
})

test('copies the source of the chosen language', async () => {
  const writeText = vi.fn().mockResolvedValue()
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  show()
  await act(async () => container.querySelector('button[aria-label="Copy C++ code"]').click())
  expect(writeText).toHaveBeenCalledWith(entry.code.cpp.source)
  expect(container.querySelector('[role="status"]').textContent).toBe('Copied')
})

test('does not crash with a missing language or a broken map', () => {
  const broken = { ...entry, code: { cpp: { source: 'a\nb', map: [99, null] }, python: { source: 'x' } } }
  show(0, broken)
  expect(tabs().map((tab) => tab.textContent)).toEqual(['C++', 'Python'])
  expect(marked()).toBeUndefined()
})
