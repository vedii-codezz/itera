import { expect, test } from 'vitest'
import { algorithmSketches } from '../data/algorithmSketches.js'
import { barField, blend, sketchField } from './heroField.js'

const box = { left: 100, top: 50, width: 400, height: 200 }
const colors = { bg: [0, 0, 0], line: [0, 0, 1], muted: [0, 1, 0], accent: [1, 0, 0] }
const points = (buffer) => Array.from({ length: buffer.length / 5 }, (_, i) => buffer.slice(i * 5, i * 5 + 5))
const inside = ([x, y]) => x >= 90 && x <= 510 && y >= 40 && y <= 260

test('bars fill the box, with the compared ones in the accent', () => {
  const buffer = barField([2, 1, 3, 4], [0], box, 401, colors)
  expect(buffer).toHaveLength(401 * 5)
  const shown = points(buffer).filter(([x]) => x >= 0)
  expect(shown).toHaveLength(400)
  expect(shown.every(inside)).toBe(true)
  const accented = shown.filter(([, , r]) => r === 1)
  expect(accented).toHaveLength(100)
  expect(accented.every(([x]) => x < 200)).toBe(true)
})

test('a swap moves the same particles to the other place', () => {
  const x = (values) => barField(values, [], box, 400, colors)[0] // a particle of value 1
  expect(x([1, 2, 3, 4])).toBeLessThan(200)
  expect(x([2, 1, 3, 4])).toBeGreaterThan(200)
})

test.each(Object.keys(algorithmSketches))('the %s sketch fits the box', (id) => {
  const buffer = sketchField(algorithmSketches[id], box, 2800, colors)
  expect(buffer).toHaveLength(2800 * 5)
  expect(points(buffer).filter(([x]) => x >= 0).every(inside)).toBe(true)
})

test('blend starts at one buffer and ends at the other', () => {
  const [from, to] = [Float32Array.from([0]), Float32Array.from([10])]
  expect([blend(from, to, 0)[0], blend(from, to, 0.5)[0], blend(from, to, 1)[0]]).toEqual([0, 5, 10])
})
