import { expect, test } from 'vitest'
import { shares, sketchFrame, toShape } from '../components/sketchParticles.js'
import { patterns } from './patterns.js'
import { WALKS } from './walks.js'

const colors = { bg: [0, 0, 0], line: [0, 0, 1], muted: [0, 1, 1], accent: [1, 1, 1] }

test('the eight patterns are there', () => {
  expect(patterns.map((p) => p.id).sort()).toEqual(
    ['bfs-dfs', 'binary-search', 'dp', 'hash-map', 'prefix-sum', 'sliding-window', 'stack', 'two-pointers'],
  )
})

const examples = patterns.flatMap((p) => p.examples.filter((e) => e.keyframes).map((e) => ({ ...e, id: p.id })))

test('the first example of each worked pattern is computed, not drawn', () => {
  expect(patterns.filter((p) => !p.examples[0].keyframes).map((p) => p.id).sort()).toEqual(Object.keys(WALKS).sort())
})

test.each(patterns)('$id has a name, a use, keywords and an example', (p) => {
  expect(p.name && p.when).toBeTruthy()
  expect(p.keywords.length).toBeGreaterThan(0)
  expect(p.examples.length).toBeGreaterThan(0)
})

test.each(examples)('$id: $name has keyframes that fit the stage', (p) => {
  expect(p.name).toBeTruthy()
  expect(p.keyframes.length).toBeGreaterThan(1)
  const slots = shares(p.keyframes, 7000)
  expect(slots.length).toBeLessThanOrEqual(16)
  for (const { caption, items, highlight = [] } of p.keyframes) {
    // Captions describe the approach, never code.
    expect(caption).not.toMatch(/[;{}[\]]|\+\+|--|==|<=|>=|\w\(/)
    for (const id of highlight) expect(items).toHaveProperty(id)
    for (const item of Object.values(items)) {
      const shape = toShape(item, true, 1)
      expect(shape.every(Number.isFinite)).toBe(true)
      for (const x of [shape[0], shape[2]]) expect(x >= 0 && x <= 100).toBe(true)
      for (const y of [shape[1], shape[3]]) expect(y >= 0 && y <= 60).toBe(true)
    }
  }
})

test.each(examples)('$id: $name keeps each slot on the same particles, under the cap', (p) => {
  for (const budget of [7000, 2800]) {
    const slots = shares(p.keyframes, budget)
    const total = slots.reduce((sum, [, count]) => sum + count, 0)
    expect(total).toBeLessThanOrEqual(budget)
    for (const keyframe of p.keyframes) {
      const { to } = sketchFrame(null, keyframe, { slots, scale: 6, ...colors })
      expect(to).toHaveLength(total * 5)
      expect(to.every(Number.isFinite)).toBe(true)
      let offset = 0
      for (const [id, count] of slots) {
        // Present slots are drawn on the stage, absent ones are parked off it.
        expect(to[offset * 5] > -100).toBe(id in keyframe.items)
        offset += count
      }
    }
  }
})

test.each(patterns)('$id has a named problem example of 4 to 6 highlighted keyframes', (p) => {
  const named = p.examples.filter((e) => e.keywords.length > 0)
  expect(named.length).toBeGreaterThan(0)
  const added = p.examples.at(-1)
  expect(added.keyframes.length).toBeGreaterThanOrEqual(4)
  expect(added.keyframes.length).toBeLessThanOrEqual(6)
  expect(added.keyframes.filter((k) => k.highlight).length).toBeGreaterThanOrEqual(4)
})
