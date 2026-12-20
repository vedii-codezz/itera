import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const css = readFileSync(new URL('./index.css', import.meta.url), 'utf8')
const rgb = (name) => {
  const hex = css.match(new RegExp(`--color-${name}: #([0-9a-f]{6});`))[1]
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
}
const luminance = (color) => {
  const [r, g, b] = color.map((c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a, b) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (high + 0.05) / (low + 0.05)
}
test.each([
  ['text', 'bg'],
  ['text', 'surface'],
  ['muted', 'bg'],
  ['muted', 'surface'],
  ['accent', 'bg'],
  ['accent', 'surface'],
  ['bg', 'accent'], // the primary buttons
  ['bg', 'text'], // the chosen speed and filter, and a hovered primary button
])('text %s on %s is at least 4.5:1', (text, background) => {
  expect(ratio(rgb(text), rgb(background))).toBeGreaterThanOrEqual(4.5)
})

// Particles and borders are not text: 3:1 on the page. (`line` on `surface` is lower: see DESIGN.md.)
test.each(['line', 'muted', 'accent'])('%s on bg is at least 3:1', (name) => {
  expect(ratio(rgb(name), rgb('bg'))).toBeGreaterThanOrEqual(3)
})

// The /home palette. The smallest chart labels may sit over the brightest part of the mint glow.
const glow = () => rgb('obsidian').map((c, i) => 0.08 * rgb('mint')[i] + 0.92 * c)
test.each(['ivory', 'silver', 'mint', 'champagne'])('%s text on the glow is at least 4.5:1', (name) => {
  expect(ratio(rgb(name), glow())).toBeGreaterThanOrEqual(4.5)
})

test.each(['ivory', 'mint'])('the primary button: obsidian on %s is at least 4.5:1', (name) => {
  expect(ratio(rgb('obsidian'), rgb(name))).toBeGreaterThanOrEqual(4.5)
})

test('line is never used as a text colour', () => {
  const sources = import.meta.glob('../**/*.jsx', { query: '?raw', import: 'default', eager: true })
  for (const source of Object.values(sources)) expect(source).not.toMatch(/\b(text|fill)-line\b/)
})
