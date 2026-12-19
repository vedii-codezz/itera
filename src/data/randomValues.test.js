import { expect, test } from 'vitest'
import { parseValues } from './parseInput.js'
import { randomValues } from './randomValues.js'

test.each([
  [0, 1],
  [0.999999, 49],
])('gives 12 valid values when random() is %s', (random, value) => {
  const values = randomValues(() => random)
  expect(values).toEqual(Array(12).fill(value))
  expect(parseValues(values.join(' ')).ok).toBe(true)
})
