// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App.jsx'
import { presets } from '../data/presets.js'
import { STEP_MS } from '../playback/playbackController.js'

let root
let container

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
  container = document.createElement('div')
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
  vi.unstubAllGlobals()
})

const button = (name) => container.querySelector(`button[aria-label="${name}"]`)
const click = (name) => act(() => button(name).click())
const barCount = () => container.querySelectorAll('[data-bar]').length
const choose = (nth, value) =>
  act(() => {
    const select = container.querySelectorAll('select')[nth]
    select.value = value
    select.dispatchEvent(new Event('change', { bubbles: true }))
  })

test('offers all six algorithms and the presets, and draws one bar per value', () => {
  const [algorithm, input] = container.querySelectorAll('select')
  expect(algorithm.options).toHaveLength(6)
  expect(input.options).toHaveLength(8)
  expect(barCount()).toBe(presets[0].values.length)
  choose(1, 'small')
  expect(barCount()).toBe(5)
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
  choose(0, 'merge')
  expect(container.textContent).toContain('Step 1 /')
})

test('passes the preset target to Binary Search and marks the gap', () => {
  choose(1, 'small')
  choose(0, 'binary-search')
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
  choose(0, 'merge')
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

    choose(0, 'merge')
    click('Play')
    quarterStep()
    expect(container.textContent).toContain('Step 2 /')
  } finally {
    vi.useRealTimers()
  }
})
