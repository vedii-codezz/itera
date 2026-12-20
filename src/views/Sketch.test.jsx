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
const equation = () => container.querySelector('[data-equation]').textContent
const steps = () => [...container.querySelectorAll('ol button')]
const current = () => container.querySelector('[aria-current="step"]').textContent
const values = () => [...container.querySelectorAll('[data-cell]')].map((c) => Number(c.children[1].textContent))
const set = (element, value, type) =>
  act(() => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value').set.call(element, value)
    element.dispatchEvent(new Event(type, { bubbles: true }))
  })
const select = () => container.querySelector('select[aria-label="Pattern"]')
const choose = (id) => set(select(), id, 'change')
const apply = (...fields) => {
  click('Edit input')
  container.querySelectorAll('dialog input').forEach((input, i) => set(input, fields[i], 'input'))
  click('Apply')
}

test('Next, Back, Reset and the walkthrough move through the frames', () => {
  expect(caption()).toBe('14 exceeds 10. Move R left to try a smaller value.')
  expect(equation()).toBe('1 + 13 = 14')
  expect(button('Back').disabled).toBe(true)
  click('Next')
  expect(equation()).toBe('1 + 11 = 12')
  expect(current()).toBe('02Move R from 7 to 6')
  click('Back')
  expect(equation()).toBe('1 + 13 = 14')
  act(() => steps()[2].click())
  expect(equation()).toBe('1 + 9 = 10')
  expect(container.querySelectorAll('[data-dim]')).toHaveLength(2)
  click('Reset')
  expect(current()).toContain('01')
})

test('arrow keys step, but not while typing or scrolling the cells', () => {
  const press = (target) => act(() => void target.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })))
  press(container.querySelector('textarea'))
  press(container.querySelector('[aria-label="Indexed cells"]'))
  expect(current()).toContain('01')
  press(document.body)
  expect(current()).toContain('02')
})

test('play advances slowly, stops at the answer and offers a replay', () => {
  vi.useFakeTimers()
  click('Play')
  act(() => vi.advanceTimersByTime(2000))
  expect(current()).toContain('01')
  act(() => vi.advanceTimersByTime(60000))
  expect(current()).toBe('04Pair found')
  expect(button('Replay')).toBeDefined()
})

test('New example and Edit input restart the walk with other numbers', () => {
  click('Next')
  apply('3, 5, 8', '13')
  expect(values()).toEqual([3, 5, 8])
  expect(current()).toContain('01')
  expect(equation()).toBe('3 + 8 = 11')
  const before = values().join()
  click('New example')
  expect(values().join()).not.toBe(before)
})

test('a bad draft is explained and kept, and Cancel changes nothing', () => {
  choose('sliding-window')
  click('Next')
  apply('2, 1, 5', '4')
  expect(container.querySelector('[role="alert"]').textContent).toBe('The window width must be a whole number from 1 to 3.')
  expect(container.querySelector('dialog input').value).toBe('2, 1, 5')
  click('Cancel')
  expect(values()).toEqual([2, 1, 5, 1, 3, 2, 6])
  expect(current()).toContain('02')
  apply('1, 2, 3, 4, 5, 6, 7, 8, 9', '2')
  expect(container.querySelector('[role="alert"]').textContent).toContain('The most is 8')
})

test('Prefix Sum and Monotonic Stack line a second row up by index, and end with an answer', () => {
  for (const [id, row, answer] of [
    ['prefix-sum', ['3', '2', '6', '8', '5', '10'], 'add up to 7'],
    ['stack', ['5', '6', '6', '8', '8', '-'], '[5, 6, 6, 8, 8, -]'],
  ]) {
    choose(id)
    act(() => steps().at(-1).click())
    expect([...container.querySelectorAll('[data-second]')].map((e) => e.textContent)).toEqual(row)
    expect(caption()).toContain(answer)
  }
})

test('pasted text only suggests; choosing the pattern restarts at step 1', () => {
  set(container.querySelector('textarea'), 'longest substring', 'input')
  expect(select().value).toBe('two-pointers')
  click('Next')
  click('Use Sliding Window')
  expect(select().value).toBe('sliding-window')
  expect(caption()).toBe(patterns.find((p) => p.id === 'sliding-window').examples[1].keyframes[0].caption)
  expect(current()).toContain('01')
  expect(button('Edit input')).toBeUndefined()
})

test('without WebGL a sketch keeps a plain panel and its text', () => {
  choose('hash-map')
  const picture = container.querySelector('[role="img"]')
  expect(picture.className).toContain('bg-surface')
  expect(picture.querySelector('canvas')).toBeNull()
  expect(picture.getAttribute('aria-label')).toContain('step 1 of')
})

test('a named problem brings its own sketch', () => {
  const example = () => container.querySelector('[data-example]').textContent
  click('Next')
  set(container.querySelector('textarea'), 'Which container holds the most water?', 'input')
  expect(example()).toBe('Example: Container with most water')
  expect(current()).toContain('01')
})
