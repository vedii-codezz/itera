// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { algorithms } from '../engine/registry.js'
import CardDiagram from './CardDiagram.jsx'

let root
let container
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  root = createRoot(container)
})
afterEach(() => act(() => root.unmount()))

const entry = (id, category) => ({ ...(algorithms.find((a) => a.id === id) ?? {}), id, category })
const draw = (e) => act(() => root.render(<CardDiagram entry={e} />))

test.each([
  ['bubble', 'Sorting', /bars of different heights/i],
  ['binary-search', 'Searching', /row of numbered cells/i],
  ['bfs', 'Graphs', /points joined by lines/i],
])('%s has a picture with a title a screen reader can read', (id, category, title) => {
  draw(entry(id, category))
  const svg = container.querySelector('svg')
  expect(svg.getAttribute('role')).toBe('img')
  expect(svg.querySelector('title').textContent).toMatch(title)
  expect(svg.getAttribute('aria-labelledby')).toBe(svg.querySelector('title').id)
})

test('the found cell has a check as well as its colour, and every outline is one width and radius', () => {
  draw(entry('binary-search', 'Searching'))
  expect(container.querySelectorAll('path.fill-state-sorted')).toHaveLength(1)
  expect(new Set([...container.querySelectorAll('[stroke-width]')].map((el) => el.getAttribute('stroke-width')))).toEqual(new Set(['2']))
  expect(new Set([...container.querySelectorAll('rect')].map((el) => el.getAttribute('rx')))).toEqual(new Set(['3']))
})

test('the same card always draws the same picture', () => {
  draw(entry('bubble', 'Sorting'))
  const first = container.innerHTML
  draw(entry('bubble', 'Sorting'))
  expect(container.innerHTML).toBe(first)
})
