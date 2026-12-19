import { expect, test } from 'vitest'
import { shares, toShape } from '../components/sketchParticles.js'
import { algorithms } from '../engine/registry.js'
import { algorithmSketches } from './algorithmSketches.js'

test.each(algorithms)('$id has a labelled sketch that fits the stage', ({ id }) => {
  const sketch = algorithmSketches[id]
  expect(sketch.label).toBeTruthy()
  expect(shares([sketch], 7000).length).toBeLessThanOrEqual(16)
  for (const name of sketch.highlight) expect(sketch.items).toHaveProperty(name)
  for (const item of Object.values(sketch.items)) {
    const [ax, ay, bx, by, half] = toShape(item, true, 1)
    // `half` is the width across the shape, so a box's edges are that far from its centre line.
    const side = ax === bx ? half : 0
    for (const x of [ax - side, bx + side]) expect(x >= 0 && x <= 100).toBe(true)
    for (const y of [ay, by]) expect(y >= 0 && y <= 60).toBe(true)
  }
})
