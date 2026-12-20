import { afterEach, expect, test, vi } from 'vitest'
import { isEntering, markEntrance } from './handoff.js'

afterEach(() => vi.restoreAllMocks())

test('the entrance is on for a short while after leaving the Splash page', () => {
  const clock = vi.spyOn(performance, 'now').mockReturnValue(1000)
  expect(isEntering()).toBe(false)
  markEntrance()
  expect(isEntering()).toBe(true)
  clock.mockReturnValue(3000)
  expect(isEntering()).toBe(false)
})
