// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App.jsx'
import { presets } from '../data/presets.js'
import { algorithms } from '../engine/registry.js'

let root
let container

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
  // Attached, because jsdom does not submit a form that is outside the document.
  container = document.body.appendChild(document.createElement('div'))
  root = createRoot(container)
  act(() =>
    root.render(
      <MemoryRouter initialEntries={['/visualizer']}>
        <App />
      </MemoryRouter>,
    ),
  )
})
afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.unstubAllGlobals()
})

const button = (name) => [...container.querySelectorAll('button')].find((b) => b.textContent === name) ?? null
const click = (name) => act(() => button(name).click())
const position = () => container.querySelector('[data-position]').textContent
const barCount = () => container.querySelectorAll('[data-bar]').length
const title = () => container.querySelector('h1 button')
const choose = (id) => {
  act(() => title().click())
  const name = algorithms.find((a) => a.id === id).name
  act(() => [...container.querySelectorAll('dialog button')].find((b) => b.textContent === name).click())
}
const chooseSpeed = (value) =>
  act(() => {
    const select = container.querySelector('select[aria-label="Speed"]')
    select.value = value
    select.dispatchEvent(new Event('change', { bubbles: true }))
  })
const byText = (name) => [...container.querySelectorAll('button')].find((b) => b.textContent === name)
const press = (name) => act(() => byText(name).click())
const type = (selector, value) =>
  act(() => {
    const element = container.querySelector(selector)
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value').set.call(element, value)
    element.dispatchEvent(new Event('input', { bubbles: true }))
  })
const usePreset = (name) => {
  press('Edit input')
  press(name)
  press('Visualize')
}
const enter = (values) => {
  press('Edit input')
  type('textarea', values)
  press('Visualize')
}

test('offers every algorithm and draws one bar per value of the applied input', () => {
  act(() => title().click())
  expect(container.querySelectorAll('dialog li button')).toHaveLength(algorithms.length)
  press('Close')
  expect(barCount()).toBe(presets[0].values.length)
  usePreset('Small')
  expect(barCount()).toBe(5)
  expect(container.textContent).toContain('Input: Small')
})

test('Edit input opens a dialog, and focus returns to the button after applying or cancelling', () => {
  for (const way of ['Visualize', 'Cancel']) {
    byText('Edit input').focus()
    press('Edit input')
    expect(container.querySelector('dialog')).not.toBeNull()
    press(way)
    expect(container.querySelector('dialog')).toBeNull()
    expect(document.activeElement).toBe(byText('Edit input'))
  }
})

test('a valid input builds a new run from step 1, even with the same values', () => {
  click('Next')
  usePreset('Random')
  expect(position()).toMatch(/^1 /)
  click('Next')
  enter(Array.from({ length: 18 }, (_, i) => i - 9).join(' '))
  expect(barCount()).toBe(18)
  expect(position()).toMatch(/^1 /)
})

test('editing or submitting a bad draft leaves the run alone', () => {
  click('Next')
  click('Next')
  const counter = position
  const before = counter()
  enter('1, two')
  expect(container.querySelector('textarea')).not.toBeNull()
  expect(counter()).toBe(before)
  expect(barCount()).toBe(12)
})

test('custom values entered without a target field still work in Binary Search', () => {
  enter('5, 1, 9')
  choose('binary-search')
  expect(barCount()).toBe(3)
  expect(container.querySelector('[data-cue="gap"], [data-cue="target"]')).not.toBeNull()
})

test('a target that is not in the values ends with the gap marker', () => {
  choose('binary-search')
  press('Edit input')
  type('input[type="text"]', '-50')
  press('Visualize')
  expect(container.querySelector('[data-cue="gap"]')).not.toBeNull()
})

test('steps forward, back and restarts', () => {
  expect(position()).toMatch(/^1 /)
  expect(button('Back').disabled).toBe(true)
  click('Next')
  click('Next')
  expect(position()).toMatch(/^3 /)
  click('Back')
  expect(position()).toMatch(/^2 /)
  click('Reset')
  expect(position()).toMatch(/^1 /)
})

test('switches between play and pause, and resets on a new algorithm', () => {
  click('Play')
  expect(button('Pause')).not.toBeNull()
  click('Next')
  expect(button('Play')).not.toBeNull()
  choose('merge')
  expect(position()).toMatch(/^1 /)
})

test('passes the preset target to Binary Search and marks the gap', () => {
  usePreset('Small')
  choose('binary-search')
  expect(container.querySelector('[data-cue="gap"]')).not.toBeNull()
})

test('highlights the pseudocode line of the current step', () => {
  const current = () => container.querySelector('li[aria-current="step"] code').textContent.trim()
  expect(current()).toBe('if a[i] > a[i + 1]')
  click('Next')
  expect(current()).toBe('swap a[i] and a[i + 1]')
})

test('lays the parts out in the mobile order', () => {
  const parts = [...container.querySelectorAll('[data-bar="0"], [aria-label="Playback controls"], h2')]
  expect(parts.map((p) => p.getAttribute('aria-label') ?? (p.textContent && p.tagName === 'H2' ? p.textContent : 'bars'))).toEqual(
    ['bars', 'Playback controls', 'Pseudocode', 'Metrics'],
  )
})

test('keeps the chosen speed for the next run', () => {
  const speed = () => container.querySelector('select[aria-label="Speed"]').value
  chooseSpeed('4')
  choose('merge')
  expect(speed()).toBe('4')
})

test('plays at the chosen speed, mid-run and on the next run', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  try {
    const quarterStep = () => act(() => void vi.advanceTimersByTime(710 / 4))
    click('Play')
    quarterStep()
    expect(position()).toMatch(/^1 /)
    chooseSpeed('4')
    quarterStep()
    expect(position()).toMatch(/^2 /)

    choose('merge')
    click('Play')
    quarterStep()
    expect(position()).toMatch(/^2 /)
  } finally {
    vi.useRealTimers()
  }
})

test('keys typed in the Input Studio fields do not control playback', () => {
  click('Next')
  press('Edit input')
  const field = container.querySelector('textarea')
  for (const key of [' ', 'ArrowLeft', 'ArrowRight']) {
    act(() => void field.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })))
  }
  expect(position()).toMatch(/^2 /)
  expect(button('Pause')).toBeNull()
})

const metrics = () => Object.fromEntries([...container.querySelectorAll('dt')].map((dt) => [dt.textContent, dt.nextSibling.textContent]))

test('the default input follows the guide: compare on line 4, then swap on line 5, and back again', () => {
  const frame = () => [
    container.querySelector('li[aria-current="step"] code').previousSibling.textContent,
    metrics().Comparisons,
    metrics().Writes,
    container.querySelector('[data-action]').textContent,
  ]
  const first = frame()
  expect(first.slice(0, 3)).toEqual(['4', '1', '0'])
  click('Next')
  const second = frame()
  expect(second.slice(0, 3)).toEqual(['5', '1', '2'])
  click('Back')
  expect(frame()).toEqual(first)
  click('Next')
  expect(frame()).toEqual(second)
})

test('switching the inspector tab leaves the step where it is', () => {
  click('Next')
  press('Overview')
  expect(position()).toMatch(/^2 /)
  expect(container.querySelector('#panel-Pseudocode').hidden).toBe(true)
  expect(container.querySelector('#panel-Overview').hidden).toBe(false)
  // Bubble Sort has real code, so its tabs are Pseudocode, Code, Overview.
  const left = (name) => act(() => void byText(name).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true })))
  left('Overview')
  expect(container.querySelector('#panel-Code').hidden).toBe(false)
  left('Code')
  expect(container.querySelector('#panel-Pseudocode').hidden).toBe(false)
  expect(position()).toMatch(/^2 /)
})

test('Shuffle reorders the same values; Binary Search randomizes around a value that is there', () => {
  const drawn = () => container.querySelector('svg[role="img"]').getAttribute('aria-label')
  const sorted = () => drawn().split(': ')[1].split(', ').map(Number).sort((a, b) => a - b)
  const [before, values] = [drawn(), sorted()]
  click('Next')
  press('Shuffle')
  expect(drawn()).not.toBe(before)
  expect(sorted()).toEqual(values)
  expect(position()).toMatch(/^1 /)
  choose('binary-search')
  press('Randomize')
  expect(sorted().map(String)).toContain(metrics().Target)
  expect(container.textContent).toContain('Sorted copy of the input')
})

test('full screen is left with Esc, after any open dialog', () => {
  const panel = () => container.querySelector('[data-full]')
  const escape = () => act(() => void window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })))
  press('Full screen')
  expect(panel()).not.toBeNull()
  press('Edit input')
  escape()
  expect(panel()).not.toBeNull()
  press('Cancel')
  escape()
  expect(panel()).toBeNull()
})
