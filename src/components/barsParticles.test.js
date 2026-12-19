import { expect, test } from 'vitest'
import { barFrame, isJump, stepMotion, travelMs } from './barsParticles.js'
import { layoutBars } from './barsLayout.js'

const shot = (array, extra = {}) => ({ array, highlights: [], ...extra })

test('a swap sends each value to the other bar', () => {
  expect([...stepMotion(shot([5, 1, 9]), shot([1, 5, 9]))]).toEqual([
    [0, ['bar', 1]],
    [1, ['bar', 0]],
  ])
})

test('a write comes from the buffer, or from a neighbour', () => {
  const merging = shot([3, 4], { aux: [{ label: 'right', values: [2], start: 1, next: 0 }] })
  expect([...stepMotion(merging, shot([2, 4]))]).toEqual([[0, ['aux', 1]]])
  expect([...stepMotion(shot([7, 2]), shot([7, 7]))]).toEqual([[1, ['bar', 0]]])
})

test('a jump or a new input has no travel', () => {
  expect(stepMotion(shot([1, 2, 3]), shot([3, 1, 2])).size).toBe(0)
  expect(stepMotion(shot([1, 2]), shot([1, 2, 3])).size).toBe(0)
  expect(stepMotion(null, shot([1])).size).toBe(0)
})

test('4x skips to the end state; slower speeds fit inside a step', () => {
  expect(travelMs(4)).toBe(0)
  expect(travelMs(0.25)).toBeLessThan(600 * 4)
  expect(travelMs(1)).toBeGreaterThan(travelMs(2))
})

test('swapped particles start on the other bar and end on their own, within the budget', () => {
  const laid = (array) => ({ snapshot: shot(array), view: layoutBars(shot(array), 200) })
  const [before, after] = [laid([9, 1]), laid([1, 9])]
  const { from, to } = barFrame(before, after, { budget: 1000, hasAux: false, color: () => [1, 1, 1] })
  expect(from).toHaveLength(to.length)
  expect(to.length / 5).toBeLessThanOrEqual(1000)
  const [left, right] = after.view.bars
  expect(to[0]).toBeLessThan(left.x + left.width + 1)
  expect(from[0]).toBeGreaterThan(right.x - 1)
})

test('a step can travel; a seek or a new input jumps', () => {
  expect(isJump(shot([2, 1, 3]), shot([1, 2, 3]))).toBe(false)
  expect(isJump(shot([3, 1, 2]), shot([1, 2, 3]))).toBe(true)
  expect(isJump(shot([1]), shot([1, 2]))).toBe(true)
})

test('buffers do not push the particles over the budget', () => {
  const snapshot = shot([3, 4, 1], { aux: [{ label: 'key', values: [3], start: 0, next: 0 }] })
  const frame = { snapshot, view: layoutBars(snapshot, 200, { hasAux: true }) }
  const { to } = barFrame(null, frame, { budget: 3000, hasAux: true, color: () => [1, 1, 1] })
  expect(to.length / 5).toBeLessThanOrEqual(3000)
})
