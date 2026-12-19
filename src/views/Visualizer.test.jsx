// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App.jsx'
import { presets } from '../data/presets.js'
import { algorithms } from '../engine/registry.js'
import { STEP_MS } from '../playback/playbackController.js'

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

const button = (name) => container.querySelector(`button[aria-label="${name}"]`)
const click = (name) => act(() => button(name).click())
const barCount = () => container.querySelectorAll('[data-bar]').length
const choose = (value) =>
  act(() => {
    const select = container.querySelector('select')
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
  expect(container.querySelector('select').options).toHaveLength(algorithms.length)
  expect(barCount()).toBe(presets[0].values.length)
  usePreset('Small')
  expect(barCount()).toBe(5)
  expect(container.textContent).toContain('Input: Small')
})

test('opens Input Studio, and returns focus to the button after applying', () => {
  expect(byText('Edit input').getAttribute('aria-expanded')).toBe('false')
  press('Edit input')
  expect(byText('Edit input').getAttribute('aria-expanded')).toBe('true')
  press('Visualize')
  expect(container.querySelector('textarea')).toBeNull()
  expect(document.activeElement).toBe(byText('Edit input'))
})

test('a valid input builds a new run from step 1, even with the same values', () => {
  click('Step forward')
  usePreset('Random')
  expect(container.textContent).toContain('Step 1 /')
  click('Step forward')
  enter(Array.from({ length: 48 }, (_, i) => i - 24).join(' '))
  expect(barCount()).toBe(48)
  expect(container.textContent).toContain('Step 1 /')
})

test('editing or submitting a bad draft leaves the run alone', () => {
  click('Step forward')
  click('Step forward')
  const counter = () => container.textContent.match(/Step \d+ \/ \d+/)[0]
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
  type('input[type="text"]', '-500')
  press('Visualize')
  expect(container.querySelector('[data-cue="gap"]')).not.toBeNull()
})

test('steps forward, back and restarts', () => {
  expect(container.textContent).toContain('Step 1 /')
  expect(button('Step back').disabled).toBe(true)
  click('Step forward')
  click('Step forward')
  expect(container.textContent).toContain('Step 3 /')
  click('Step back')
  expect(container.textContent).toContain('Step 2 /')
  click('Restart')
  expect(container.textContent).toContain('Step 1 /')
})

test('switches between play and pause, and resets on a new algorithm', () => {
  click('Play')
  expect(button('Pause')).not.toBeNull()
  click('Step forward')
  expect(button('Play')).not.toBeNull()
  choose('merge')
  expect(container.textContent).toContain('Step 1 /')
})

test('passes the preset target to Binary Search and marks the gap', () => {
  usePreset('Small')
  choose('binary-search')
  expect(container.querySelector('[data-cue="gap"]')).not.toBeNull()
})

test('highlights the pseudocode line of the current step', () => {
  const current = () => container.querySelector('li[aria-current="step"] code').textContent.trim()
  expect(current()).toBe('if a[i] > a[i + 1]')
  click('Step forward')
  expect(current()).toBe('swap a[i] and a[i + 1]')
})

test('lays the parts out in the mobile order', () => {
  const parts = [...container.querySelectorAll('[data-bar="0"], [aria-label="Playback controls"], h2')]
  expect(parts.map((p) => p.getAttribute('aria-label') ?? (p.textContent && p.tagName === 'H2' ? p.textContent : 'bars'))).toEqual(
    ['bars', 'Playback controls', 'Metrics', 'Pseudocode'],
  )
})

test('keeps the chosen speed for the next run', () => {
  const speed = () => container.querySelector('input[type="radio"]:checked').value
  act(() => container.querySelector('input[type="radio"][value="4"]').click())
  choose('merge')
  expect(speed()).toBe('4')
})

test('plays at the chosen speed, mid-run and on the next run', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  try {
    const quarterStep = () => act(() => void vi.advanceTimersByTime(STEP_MS / 4))
    click('Play')
    quarterStep()
    expect(container.textContent).toContain('Step 1 /')
    act(() => container.querySelector('input[type="radio"][value="4"]').click())
    quarterStep()
    expect(container.textContent).toContain('Step 2 /')

    choose('merge')
    click('Play')
    quarterStep()
    expect(container.textContent).toContain('Step 2 /')
  } finally {
    vi.useRealTimers()
  }
})

test('keys typed in the Input Studio fields do not control playback', () => {
  click('Step forward')
  press('Edit input')
  const field = container.querySelector('textarea')
  for (const key of [' ', 'ArrowLeft', 'ArrowRight']) {
    act(() => void field.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })))
  }
  expect(container.textContent).toContain('Step 2 /')
  expect(button('Pause')).toBeNull()
})
