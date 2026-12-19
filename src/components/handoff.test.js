import { afterEach, expect, test, vi } from 'vitest'
import { dropParticles, entryBuffer, heldParticles, holdParticles } from './handoff.js'

afterEach(() => {
  dropParticles()
  vi.restoreAllMocks()
})

test('holds a copy of the points, for a short while', () => {
  const now = vi.spyOn(performance, 'now').mockReturnValue(100)
  const points = Float32Array.from([1, 2])
  holdParticles(points)
  points[0] = 9
  expect([...heldParticles()]).toEqual([1, 2])
  now.mockReturnValue(5000)
  expect(heldParticles()).toBeNull()
})

test('nothing to hold, or dropped, gives null', () => {
  holdParticles(null)
  expect(heldParticles()).toBeNull()
  holdParticles(Float32Array.from([1, 2]))
  dropParticles()
  expect(heldParticles()).toBeNull()
})

test('fills every particle from the points, repeating them', () => {
  const buffer = entryBuffer(Float32Array.from([1, 2, 3, 4]), 3, [0, 0.5, 1])
  expect([...buffer]).toEqual([1, 2, 0, 0.5, 1, 3, 4, 0, 0.5, 1, 1, 2, 0, 0.5, 1])
})
