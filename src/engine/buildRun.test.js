import { describe, expect, test } from 'vitest'
import { buildRun, SNAPSHOT_CAP } from './buildRun.js'

// Reuses one array and one metrics object on purpose, like a careless generator would.
function* steps(count) {
  const array = [2, 1]
  const metrics = { comparisons: 0 }
  for (let i = 0; i < count; i++) {
    metrics.comparisons++
    const highlights = [{ role: 'compare', indices: [0, 1] }]
    yield { array, highlights, line: 0, explanation: 'step', metrics, done: i === count - 1 }
  }
}

describe('buildRun', () => {
  test('deep-freezes each snapshot', () => {
    const [s] = buildRun(steps(1)).snapshots
    for (const part of [s, s.array, s.highlights, s.highlights[0], s.highlights[0].indices, s.metrics]) {
      expect(Object.isFrozen(part)).toBe(true)
    }
    expect(() => {
      s.array[0] = 9
    }).toThrow(TypeError)
  })

  test('keeps earlier snapshots when the generator reuses objects', () => {
    const { snapshots } = buildRun(steps(3))
    expect(snapshots.map((s) => s.metrics.comparisons)).toEqual([1, 2, 3])
  })

  test('a run of exactly the cap is not truncated', () => {
    const { snapshots, truncated } = buildRun(steps(SNAPSHOT_CAP))
    expect(snapshots).toHaveLength(SNAPSHOT_CAP)
    expect(truncated).toBe(false)
    expect(snapshots.at(-1).done).toBe(true)
  })

  test('stops an endless generator at the cap and closes it', () => {
    const generator = steps(Infinity)
    const { snapshots, truncated } = buildRun(generator)
    expect(snapshots).toHaveLength(SNAPSHOT_CAP)
    expect(truncated).toBe(true)
    expect(snapshots.at(-1).done).toBe(false)
    expect(generator.next().done).toBe(true)
  })
})
