// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { patterns } from '../data/patterns.js'
import { MemoryRouter } from 'react-router'
import Sketch from './Sketch.jsx'

let root
let container

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null) // no WebGL
  container = document.body.appendChild(document.createElement('div'))
  root = createRoot(container)
  act(() =>
    root.render(
      <MemoryRouter>
        <Sketch />
      </MemoryRouter>,
    ),
  )
})
afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

const button = (name) => [...container.querySelectorAll('button')].find((b) => b.textContent === name)
const click = (name) => act(() => button(name).click())
const caption = () => container.querySelector('[data-caption]').textContent
const current = () => container.querySelector('[aria-current="step"]').textContent
const captions = (id) => patterns.find((p) => p.id === id).examples[0].keyframes.map((k) => k.caption)
const set = (element, value, type) =>
  act(() => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value').set.call(element, value)
    element.dispatchEvent(new Event(type, { bubbles: true }))
  })
const select = () => container.querySelector('select')

test('Next, Back, Reset and the step list move through the keyframes', () => {
  const list = captions('two-pointers')
  expect(caption()).toBe(list[0])
  expect(button('Back').disabled).toBe(true)
  click('Next')
  expect(caption()).toBe(list[1])
  expect(current()).toBe(`2.${list[1]}`)
  click('Back')
  expect(caption()).toBe(list[0])
  click(`4.${list[3]}`)
  expect(caption()).toBe(list[3])
  click('Reset')
  expect(caption()).toBe(list[0])
})

test('arrow keys step, but not while typing', () => {
  const press = (target) => act(() => void target.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })))
  press(container.querySelector('textarea'))
  expect(current()).toContain('1.')
  press(document.body)
  expect(current()).toContain('2.')
})

test('play advances slowly, stops at the last step and offers a replay', () => {
  vi.useFakeTimers()
  click('Play')
  act(() => vi.advanceTimersByTime(2000))
  expect(current()).toContain('1.')
  act(() => vi.advanceTimersByTime(60000))
  expect(current()).toContain(`${captions('two-pointers').length}.`)
  expect(button('Replay')).toBeDefined()
})

test('pasted text only suggests; choosing the pattern restarts at step 1', () => {
  set(container.querySelector('textarea'), 'longest substring', 'input')
  expect(select().value).toBe('two-pointers')
  click('Next')
  click('Use Sliding window')
  expect(select().value).toBe('sliding-window')
  expect(caption()).toBe(patterns.find((p) => p.id === 'sliding-window').examples[1].keyframes[0].caption)
  expect(current()).toContain('1.')
})

test('without WebGL a plain panel and the text remain', () => {
  const picture = container.querySelector('[role="img"]')
  expect(picture.className).toContain('bg-surface')
  expect(picture.querySelector('canvas')).toBeNull()
  expect(picture.getAttribute('aria-label')).toContain('step 1 of')
})

test('the example follows the pasted text and says when it is generic', () => {
  const example = () => container.querySelector('[data-example]').textContent
  expect(example()).toBe('Example: Sorted pair sum (Showing a generic example)')
  click('Next')
  set(container.querySelector('textarea'), 'Which container holds the most water?', 'input')
  expect(example()).toBe('Example: Container with most water')
  expect(current()).toContain('1.')
})
