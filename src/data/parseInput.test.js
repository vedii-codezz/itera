import { describe, expect, test } from 'vitest'
import { LAB_LIMITS, parseTarget, parseValues } from './parseInput.js'
import { presets } from './presets.js'

const values = (text) => parseValues(text).values
const error = (text) => parseValues(text).error
const list = (n) => Array.from({ length: n }, (_, i) => i).join(' ')

describe('parseValues', () => {
  test.each([
    ['1,2,3', [1, 2, 3]],
    ['1 2 3', [1, 2, 3]],
    ['  1 ,  2,3  ', [1, 2, 3]],
    ['1, 2, 3,', [1, 2, 3]],
    [',1,,2', [1, 2]],
    ['1\n2\t3', [1, 2, 3]],
    ['-999, -1, 0, +7, 999', [-999, -1, 0, 7, 999]],
    ['007', [7]],
  ])('reads %j', (text, expected) => {
    expect(values(text)).toEqual(expected)
  })

  test('turns -0 into 0', () => {
    expect(Object.is(values('-0')[0], 0)).toBe(true)
  })

  test.each(['', '   ', ',,,', undefined, null])('reports empty input for %j', (text) => {
    expect(error(text)).toBe('Enter at least one number.')
  })

  test.each(['4.5', '1.0', '1e2', '0x1F', '12abc', 'abc', '-', '--1', '1-2'])('rejects %j as not whole', (token) => {
    expect(error(`1, 2, ${token}`)).toBe(`Value 3 ("${token}") is not a whole number.`)
  })

  test.each(['1000', '-1000'])('rejects %s as out of range', (token) => {
    expect(error(`5 ${token}`)).toBe(`Value 2 ("${token}") is outside -999 to 999.`)
  })

  test('handles a very long number without throwing', () => {
    expect(error('9'.repeat(40))).toBe('Value 1 ("999999999999…") is outside -999 to 999.')
  })

  test('allows 48 values and rejects 49', () => {
    expect(values(list(48))).toHaveLength(48)
    expect(error(list(49))).toBe('Too many values: 49. The most is 48.')
  })

  test('reports a bad token before a range error and before the count', () => {
    expect(error(`${list(49)} 5000 x`)).toContain('is not a whole number')
    expect(error(`${list(49)} 5000`)).toContain('is outside')
  })

  test.each(presets.map((p) => [p.name, p.values]))('reads the %s preset back', (_, preset) => {
    expect(values(preset.join(', '))).toEqual(preset)
  })
})

describe('parseTarget', () => {
  test('reads one value', () => {
    expect(parseTarget(' -12 ')).toEqual({ ok: true, target: -12 })
  })

  test.each(['', '  ', undefined])('asks for a target for %j', (text) => {
    expect(parseTarget(text)).toEqual({ ok: false, error: 'Enter a target.' })
  })

  test.each(['4.5', '1000', 'x', '1 2', '1,'])('rejects %j', (text) => {
    expect(parseTarget(text).error).toBe('The target must be one whole number from -999 to 999.')
  })
})

test('the lab takes 2 to 18 values and a target from -99 to 99', () => {
  expect(parseValues('5', LAB_LIMITS).error).toBe('Enter at least 2 values.')
  expect(parseValues('-99, 99', LAB_LIMITS).values).toEqual([-99, 99])
  expect(parseValues('1 100', LAB_LIMITS).error).toContain('outside -99 to 99')
  expect(parseValues(Array(19).fill(1).join(' '), LAB_LIMITS).error).toContain('The most is 18')
  expect(parseValues('9, 4.5, 2', LAB_LIMITS).error).toContain('not a whole number')
  expect(parseTarget('100', LAB_LIMITS).ok).toBe(false)
})
