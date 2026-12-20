import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { markPoints, orbFrame, spherePoints, spring } from './orbPoints.js'

const triples = (buffer) => Array.from({ length: buffer.length / 3 }, (_, i) => buffer.slice(i * 3, i * 3 + 3))
const fives = (buffer) => Array.from({ length: buffer.length / 5 }, (_, i) => buffer.slice(i * 5, i * 5 + 5))
const base = {
  shell: spherePoints(200),
  mark: markPoints(60),
  size: 300,
  time: 3,
  reveal: 1,
  tilt: [0, 0],
  squeeze: 0,
  muted: [0, 1, 0],
  accent: [1, 0, 0],
}
const spread = (frame) => Math.max(...fives(orbFrame(frame)).map(([x]) => Math.abs(x - 150)))

test('the shell lies on the sphere and the mark well inside it', () => {
  for (const p of triples(spherePoints(500))) expect(Math.hypot(...p)).toBeCloseTo(1, 5)
  for (const p of triples(markPoints(200))) expect(Math.hypot(...p)).toBeLessThan(0.6)
})

test('the mark is an I: a narrow stem between two wider bars', () => {
  const points = triples(markPoints(300))
  const widest = (from, to) => Math.max(...points.filter(([, y]) => y >= from && y <= to).map(([x]) => Math.abs(x)))
  expect(widest(-0.2, 0.2)).toBeLessThanOrEqual(0.081)
  expect(widest(-0.43, -0.3)).toBeGreaterThan(0.2)
  expect(widest(0.3, 0.43)).toBeGreaterThan(0.2)
})

test('the mark is drawn in the accent, the shell is not, and all stay in the square', () => {
  for (const time of [0, 2, 5, 11]) {
    const drawn = fives(orbFrame({ ...base, time, tilt: [1, -1] }))
    expect(drawn.filter(([, , r]) => r === 1)).toHaveLength(60)
    expect(drawn.every(([x, y]) => x >= 0 && x <= 300 && y >= 0 && y <= 300)).toBe(true)
  }
})

test('nothing shows before the reveal, and a squeeze draws it in', () => {
  expect(fives(orbFrame({ ...base, reveal: 0 })).every(([x]) => x === -100)).toBe(true)
  expect(spread({ ...base, squeeze: 0.1 })).toBeLessThan(spread(base))
})

test('a squeeze springs back to rest', () => {
  let state = [0, 3]
  const seen = []
  for (let i = 0; i < 90; i++) {
    state = spring(...state, 1 / 30)
    seen.push(state[0])
  }
  expect(Math.max(...seen)).toBeLessThan(0.2)
  expect(Math.min(...seen)).toBeLessThan(0) // it overshoots
  expect(Math.abs(state[0])).toBeLessThan(0.001)
})

describe('contrast', () => {
  const css = readFileSync('src/styles/index.css', 'utf8')
  const rgb = (name) => {
    const hex = css.match(new RegExp(`--color-${name}: #([0-9a-f]{6})`, 'i'))[1]
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
  }
  const luminance = (color) => {
    const [r, g, b] = color.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const opacity = Number(readFileSync('src/components/ParticleOrb.jsx', 'utf8').match(/opacity-(\d+)/)[1]) / 100

  // The worst case: text over an orb particle that is itself over the lightest thing behind the page.
  test.each(['muted', 'accent'])('text over a %s particle keeps 4.5:1', (particle) => {
    const under = rgb('surface')
    const seen = rgb(particle).map((v, i) => opacity * v + (1 - opacity) * under[i])
    expect((luminance(rgb('text')) + 0.05) / (luminance(seen) + 0.05)).toBeGreaterThanOrEqual(4.5)
  })
})
