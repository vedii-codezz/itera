import { describe, expect, test } from 'vitest'
import { buildRun } from '../engine/buildRun.js'
import { algorithms } from '../engine/registry.js'
import { LAB_LIMITS } from './parseInput.js'
import { presets } from './presets.js'

const { min, max, minLength, maxLength } = LAB_LIMITS
const isInputValue = (value) => Number.isInteger(value) && value >= min && value <= max

test('has the 8 presets in the Input Studio order, with unique ids', () => {
  expect(presets.map((p) => p.name)).toEqual([
    'Random', 'Sorted', 'Reversed', 'Nearly sorted', 'Few unique', 'All equal', 'Mixed signs', 'Small',
  ])
  expect(new Set(presets.map((p) => p.id)).size).toBe(8)
})

describe.each(presets)('preset $name', (preset) => {
  test('follows the input rules', () => {
    expect(preset.values.length).toBeGreaterThanOrEqual(minLength)
    expect(preset.values.length).toBeLessThanOrEqual(maxLength)
    expect(preset.values.every(isInputValue)).toBe(true)
    expect(isInputValue(preset.target)).toBe(true)
  })

  test.each(algorithms.filter((a) => !a.input))('runs $name to the end', (entry) => {
    const target = entry.needsTarget ? preset.target : undefined
    const { snapshots, truncated } = buildRun(entry.run(preset.values, target))
    expect(truncated).toBe(false)
    expect(snapshots.at(-1).done).toBe(true)
  })
})
