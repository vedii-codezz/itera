// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test } from 'vitest'
import Cells from './Cells.jsx'

let root
let container
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  root = createRoot(container)
})
afterEach(() => act(() => root.unmount()))

const frame = { active: [1], dim: [2], pointers: { 1: 'i' }, row: null }
const draw = () => act(() => root.render(<Cells values={[4, 7, 9]} frame={frame} />))
const cell = (i) => container.querySelector(`[data-cell="${i}"]`)

test('the cell in play has the compare colour and a pointer label; a dropped cell is dashed', () => {
  draw()
  const box = (i) => cell(i).querySelectorAll('span')[1].className
  expect(box(1)).toContain('border-state-compare')
  expect(cell(1).querySelector('[data-pointer]').textContent).toBe('i')
  expect(box(2)).toContain('border-dashed')
  expect(box(0)).toContain('border-state-rest')
})

test('every cell has the same border width and corner radius', () => {
  draw()
  for (const i of [0, 1, 2]) {
    const { className } = cell(i).querySelectorAll('span')[1]
    expect(className).toContain('border-2')
    expect(className).toContain('rounded-[3px]')
  }
})
