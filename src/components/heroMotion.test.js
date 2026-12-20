import { expect, test } from 'vitest'
import { particleConfig, stepOffsets, streamPoint, swapPoint } from './heroMotion.js'

test('the guide values', () => {
  expect(particleConfig).toEqual({ interactionRadius: 110, repulsionStrength: 0.35, returnStrength: 0.08, friction: 0.92, particleSize: 1.3, idleDrift: 0.15 })
})

const calm = { ...particleConfig, idleDrift: 0 }
const state = () => ({ offsets: new Float32Array(4), velocities: new Float32Array(4) })
const places = Float32Array.from([100, 100, 0, 0, 0, 500, 500, 0, 0, 0])
const run = (motion, seconds, fps, pointer) => {
  for (let i = 0; i < seconds * fps; i++) stepOffsets(motion, places, 1 / fps, pointer, 0, calm)
  return motion.offsets
}

test('the pointer moves near particles away a little, and leaves far ones', () => {
  const offsets = run(state(), 1, 60, { x: 80, y: 100 })
  expect(offsets[0]).toBeGreaterThan(1)
  expect(offsets[0]).toBeLessThan(20)
  expect([offsets[2], offsets[3]]).toEqual([0, 0])
})

test('particles ease back once the pointer leaves', () => {
  const motion = state()
  run(motion, 1, 60, { x: 80, y: 100 })
  expect(Math.abs(run(motion, 3, 60, null)[0])).toBeLessThan(0.05)
})

test('the motion depends on time, not on the frame rate', () => {
  const pointer = { x: 80, y: 100 }
  const [slow, fast] = [run(state(), 0.5, 30, pointer)[0], run(state(), 0.5, 120, pointer)[0]]
  expect(Math.abs(slow - fast)).toBeLessThan(Math.abs(slow) * 0.15)
})

test('a swap goes over one way and under the other', () => {
  const [a, b] = [{ x: 0, y: 100 }, { x: 80, y: 100 }]
  expect(swapPoint(a, b, 0.5).y).toBeLessThan(100)
  expect(swapPoint(b, a, 0.5).y).toBeGreaterThan(100)
  expect(swapPoint(a, b, 1)).toEqual(b)
})

test('the stream starts on the letter and ends on the bar', () => {
  const [from, to] = [{ x: 0, y: 0 }, { x: 300, y: 200 }]
  for (const n of [0, 0.5, 0.99]) {
    expect(streamPoint(from, to, 0, n)).toEqual(from)
    expect(streamPoint(from, to, 1, n).x).toBeCloseTo(300)
  }
})
