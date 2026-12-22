// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test } from 'vitest'
import StageDiagram from './StageDiagram.jsx'

let root
let container
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  root = createRoot(container)
})
afterEach(() => act(() => root.unmount()))

const items = [
  { id: 1, shapes: [[0, 0, 0, 10, 4, 0, 'mint']] },
  { id: 2, shapes: [[10, 0, 10, 10, 4, 0, 'champagne']] },
  { id: 3, shapes: [[20, 0, 20, 10, 4, 0, 'dim']] },
]
const draw = (label) => act(() => root.render(<StageDiagram items={items} width={30} height={10} label={label} />))

test('with a label the picture is an image a screen reader can name; without one it is left out', () => {
  draw('Bubble Sort, drawn step by step')
  const svg = container.querySelector('svg')
  expect(svg.getAttribute('role')).toBe('img')
  expect(svg.getAttribute('aria-label')).toBe('Bubble Sort, drawn step by step')
  expect(svg.getAttribute('aria-hidden')).toBeNull()
  draw(undefined)
  expect(container.querySelector('svg').getAttribute('aria-hidden')).toBe('true')
})

test('the highlight is the compare colour of every diagram', () => {
  draw('x')
  expect([...container.querySelectorAll('line')].map((l) => l.getAttribute('class'))).toEqual([
    'stroke-mint',
    'stroke-state-compare',
    'stroke-deep',
  ])
})
