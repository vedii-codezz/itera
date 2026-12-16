import { describe, expect, test } from 'vitest'
import { buildRun } from './buildRun.js'
import { algorithms } from './registry.js'

const usesAux = ['insertion', 'merge']
const input = [2, 3, 1, 2]
const run = (id) => {
  const entry = algorithms.find((a) => a.id === id)
  return buildRun(entry.run(input, entry.needsTarget ? input[0] : undefined)).snapshots
}

describe('Snapshot aux', () => {
  // Covers algorithms added later, too.
  test.each(algorithms.filter((a) => !usesAux.includes(a.id)))('$name never sets it', ({ id }) => {
    expect(run(id).filter((s) => 'aux' in s)).toEqual([])
  })

  test.each(usesAux)('is deep-frozen for %s', (id) => {
    const withAux = run(id).filter((s) => s.aux)
    expect(withAux.length).toBeGreaterThan(0)
    for (const { aux } of withAux) {
      expect(Object.isFrozen(aux)).toBe(true)
      for (const buffer of aux) {
        expect(Object.isFrozen(buffer)).toBe(true)
        expect(Object.isFrozen(buffer.values)).toBe(true)
      }
    }
  })

  test('holds the Insertion Sort key until it is placed', () => {
    const snapshots = run('insertion')
    // Take, compare and shift lines carry the key; placing it and done do not.
    for (const s of snapshots) expect('aux' in s).toBe([1, 3, 4].includes(s.line))
    // Second key (1, taken from position 2), after it has been overwritten in the array.
    const shifted = snapshots.find((s) => s.line === 4)
    expect(shifted.aux).toEqual([{ label: 'key', values: [1], start: 2, next: 0 }])
  })

  test('holds both Merge Sort halves and tracks the next value of each', () => {
    const snapshots = run('merge')
    // Splits and done carry nothing.
    for (const s of snapshots) expect('aux' in s).toBe(![2, 11].includes(s.line))
    // The last merge, [2, 3] + [1, 2]: copy, then three compare and write pairs, then the leftover.
    const last = snapshots.filter((s) => s.aux).slice(-8)
    expect(last[0].aux).toEqual([
      { label: 'left', values: [2, 3], start: 0, next: 0 },
      { label: 'right', values: [1, 2], start: 2, next: 0 },
    ])
    expect(last.map((s) => s.aux.map((b) => b.next))).toEqual([
      [0, 0], [0, 0], [0, 1], [0, 1], [1, 1], [1, 1], [1, 2], [2, 2],
    ])
  })
})
