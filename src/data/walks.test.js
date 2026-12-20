import { expect, test } from 'vitest'
import { WALKS } from './walks.js'

const walk = (id, input = WALKS[id].example) => WALKS[id].run(input)
const last = ({ frames }) => frames.at(-1)

test('Two Pointers finds 1 and 9 at indices 0 and 5, by way of 14 and 12', () => {
  const result = walk('two-pointers')
  expect(result.frames.map((f) => f.equation)).toEqual(['1 + 13 = 14', '1 + 11 = 12', '1 + 9 = 10', '1 + 9 = 10'])
  expect(result.frames[1]).toMatchObject({ title: 'Move R from 7 to 6', caption: '12 exceeds 10. Move R left to try a smaller value.' })
  expect(result.answer).toEqual([0, 5])
})

test('Sliding Window sums 8, 7, 9, 6, 11 and keeps [3, 2, 6]', () => {
  const result = walk('sliding-window')
  expect(result.frames.slice(0, -1).map((f) => Number(f.equation.split('= ')[1]))).toEqual([8, 7, 9, 6, 11])
  expect(last(result).caption).toBe('Answer: the best window is [3, 2, 6], with a sum of 11.')
})

test('Prefix Sum reveals the totals and answers 10 − 3 = 7', () => {
  const result = walk('prefix-sum')
  expect(last(result).row).toEqual([3, 2, 6, 8, 5, 10])
  expect(last(result)).toMatchObject({ equation: '10 − 3 = 7', caption: 'Answer: the values from index 1 to 5 add up to 7.' })
})

test('Monotonic Stack answers 5, 6, 6, 8, 8 and a dash', () => {
  expect(walk('stack').answer).toEqual([5, 6, 6, 8, 8, '-'])
})

test('the guide’s edge cases each end with an answer', () => {
  const none = walk('two-pointers', { values: [1, 2, 3], target: 20 })
  expect(none.answer).toBeNull()
  expect(last(none).caption).toContain('no pair adds up to 20')
  const whole = walk('sliding-window', { values: [2, -4, 1], width: 3 })
  expect(whole.answer).toEqual({ sum: -1, from: 0 })
  expect(whole.frames).toHaveLength(2)
  const negative = walk('prefix-sum', { values: [-5, 2, -1], from: 0, to: 2 })
  expect(last(negative)).toMatchObject({ row: [-5, -3, -4], equation: '-4 − 0 = -4' })
  expect(walk('stack', { values: [7, 7, 7] }).answer).toEqual(['-', '-', '-'])
})

test.each(Object.keys(WALKS))('%s: new examples stay inside the input limits', (id) => {
  let seed = 7
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647
  for (let i = 0; i < 200; i++) {
    const input = WALKS[id].random(random)
    expect(input.values.length).toBeGreaterThanOrEqual(2)
    expect(input.values.length).toBeLessThanOrEqual(8)
    for (const value of [...input.values, input.target ?? 0]) expect(Math.abs(value)).toBeLessThanOrEqual(20)
    if (input.width !== undefined) expect(input.width).toBeLessThanOrEqual(input.values.length)
    expect(walk(id, input).frames.length).toBeGreaterThan(1)
  }
})
