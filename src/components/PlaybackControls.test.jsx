// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { fakeScheduler } from '../playback/fakeScheduler.js'
import { STEP_MS } from '../playback/playbackController.js'
import { usePlayback } from '../playback/usePlayback.js'
import PlaybackControls from './PlaybackControls.jsx'

const snapshots = [{}, {}, {}, {}]
let root
let container
let scheduler
let speeds

function Harness() {
  const playback = usePlayback(snapshots, { scheduler })
  return (
    <>
      <input type="text" />
      <select />
      <PlaybackControls playback={playback} speed={1} onSpeedChange={(value) => speeds.push(value)} />
    </>
  )
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  scheduler = fakeScheduler()
  speeds = []
  // Attached to the document, so key events reach window.
  container = document.body.appendChild(document.createElement('div'))
  root = createRoot(container)
  act(() => root.render(<Harness />))
})
afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const find = (selector) => container.querySelector(selector)
const button = (name) => [...container.querySelectorAll('button')].find((b) => b.textContent === name)
const click = (element) => act(() => element.click())
const disabled = () => [...container.querySelectorAll('button')].map((b) => b.disabled)
const press = (key, target = document.body, extra = {}) => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra })
  act(() => void target.dispatchEvent(event))
  return event
}
const step = () => find('[data-position]').textContent.split(' / ')[0]

test('disables what cannot act at the start and at the end', () => {
  expect(disabled()).toEqual([true, true, false, false])
  for (let i = 0; i < 3; i++) click(button('Next'))
  expect(step()).toBe('4')
  expect(disabled()).toEqual([false, false, false, true])
  // At the end Play replays from the first step.
  click(button('Replay'))
  expect(step()).toBe('1')
  expect(button('Pause')).not.toBeNull()
})

test('space plays and pauses, arrows step', () => {
  expect(press(' ').defaultPrevented).toBe(true)
  expect(button('Pause')).toBeDefined()
  act(() => scheduler.advance(STEP_MS))
  expect(step()).toBe('2')
  press(' ')
  expect(button('Play')).not.toBeNull()
  press('ArrowRight')
  expect(step()).toBe('3')
  press('ArrowLeft')
  expect(step()).toBe('2')
})

test.each(['input[type="text"]', 'select'])('ignores shortcuts in %s', (selector) => {
  for (const key of [' ', 'ArrowRight']) expect(press(key, find(selector)).defaultPrevented).toBe(false)
  expect(step()).toBe('1')
  expect(button('Play')).not.toBeNull()
})

test('leaves space to a focused button and arrows to the slider', () => {
  expect(press(' ', button('Next')).defaultPrevented).toBe(false)
  expect(press('ArrowRight', find('input[type="range"]')).defaultPrevented).toBe(false)
  press('ArrowRight', document.body, { ctrlKey: true })
  press(' ', document.body, { repeat: true })
  expect(step()).toBe('1')
  expect(button('Play')).toBeDefined()
})

test('R resets, and keys wait while a dialog is open', () => {
  press('ArrowRight')
  press('r')
  expect(step()).toBe('1')
  const dialog = document.body.appendChild(document.createElement('dialog'))
  dialog.setAttribute('open', '')
  press('ArrowRight')
  expect(step()).toBe('1')
  dialog.remove()
})

test('a hidden tab pauses', () => {
  click(button('Play'))
  Object.defineProperty(document, 'hidden', { configurable: true, value: true })
  act(() => void document.dispatchEvent(new Event('visibilitychange')))
  expect(button('Play')).toBeDefined()
  delete document.hidden
})

test('seeks with the slider', () => {
  const slider = find('input[type="range"]')
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
  act(() => {
    setValue.call(slider, '2')
    slider.dispatchEvent(new Event('input', { bubbles: true }))
  })
  expect(step()).toBe('3')
  expect(slider.getAttribute('aria-valuetext')).toBe('Step 3 of 4')
})

test('offers the six speeds and reports the chosen one', () => {
  const menu = find('select[aria-label="Speed"]')
  expect([...menu.options].map((o) => o.value)).toEqual(['0.25', '0.5', '1', '1.5', '2', '4'])
  expect(menu.value).toBe('1')
  act(() => {
    menu.value = '4'
    menu.dispatchEvent(new Event('change', { bubbles: true }))
  })
  expect(speeds).toEqual([4])
})
