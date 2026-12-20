// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { presets } from '../data/presets.js'
import { algorithms } from '../engine/registry.js'
import InputStudio from './InputStudio.jsx'

const bubble = algorithms.find((a) => a.id === 'bubble')
const binary = algorithms.find((a) => a.id === 'binary-search')
let root
let container
let applied

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  applied = []
  container = document.body.appendChild(document.createElement('div'))
  root = createRoot(container)
})
afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const show = (entry = bubble) =>
  act(() => root.render(<InputStudio applied={presets[0]} entry={entry} onApply={(input) => applied.push(input)} />))
const find = (selector) => container.querySelector(selector)
const button = (name) => [...container.querySelectorAll('button')].find((b) => b.textContent === name)
const press = (name) => act(() => button(name).click())
const text = () => find('textarea')
const target = () => find('input')
const type = (element, value) =>
  act(() => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value').set.call(element, value)
    element.dispatchEvent(new Event('input', { bubbles: true }))
  })
const alerts = () => [...container.querySelectorAll('[role="alert"]')].map((a) => a.textContent).join('')

test('starts from the applied input, with a count and a preview', () => {
  show()
  expect(text().value).toBe(presets[0].values.join(', '))
  expect(container.textContent).toContain('12 / 18')
  expect(container.querySelectorAll('[data-preview] rect')).toHaveLength(12)
})

test('loads each of the 8 presets without applying it', () => {
  show()
  for (const preset of presets) {
    press(preset.name)
    expect(text().value).toBe(preset.values.join(', '))
  }
  expect(applied).toEqual([])
  press('Visualize')
  expect(applied).toEqual([{ name: 'Small', values: [9, 4, 17, 2, 12], target: 8 }])
})

test('applies typed values as Custom', () => {
  show()
  type(text(), '3, -1 2,')
  press('Visualize')
  expect(applied).toEqual([{ name: 'Custom', values: [3, -1, 2], target: 26 }])
})

test('shows an announced error, focuses the field and applies nothing', () => {
  show()
  expect(container.querySelectorAll('[role="alert"]')).toHaveLength(1)
  type(text(), '1, 2.5')
  expect(alerts()).toBe('') // not while typing
  press('Visualize')
  expect(alerts()).toBe('Value 2 ("2.5") is not a whole number.')
  expect(text().getAttribute('aria-invalid')).toBe('true')
  expect(document.getElementById(text().getAttribute('aria-describedby')).textContent).toBe(alerts())
  expect(document.activeElement).toBe(text())
  expect(applied).toEqual([])
  type(text(), '1, 2')
  expect(alerts()).toBe('')
})

test('submits on Enter in the values field', () => {
  show()
  act(() => void text().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })))
  expect(applied).toHaveLength(1)
})

test('has a target field only when the algorithm needs one, defaulting to the preset target', () => {
  show()
  expect(target()).toBeNull()
  show(binary)
  expect(target().value).toBe('26')
  press('Mixed signs')
  expect(target().value).toBe('13')
})

test('does not apply an empty target', () => {
  show(binary)
  type(target(), '')
  press('Visualize')
  expect(alerts()).toBe('Enter a target.')
  expect(document.activeElement).toBe(target())
  expect(applied).toEqual([])
})

test('notes that unsorted input will be sorted, only where that applies', () => {
  const noted = () => container.textContent.includes('will be sorted')
  show()
  expect(noted()).toBe(false)
  show(binary)
  expect(noted()).toBe(true)
  type(text(), '1, 2, 2, 5')
  expect(noted()).toBe(false)
})

test('randomizes the values and keeps the target; Reset returns to the applied input', () => {
  show(binary)
  press('Randomize')
  expect(text().value.split(', ')).toHaveLength(12)
  expect(target().value).toBe('26')
  type(text(), 'x')
  type(target(), '5')
  press('Reset')
  expect(text().value).toBe(presets[0].values.join(', '))
  expect(target().value).toBe('26')
})
