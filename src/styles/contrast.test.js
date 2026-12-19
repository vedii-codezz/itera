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
// The lightest a text panel can get: 70% ink over a sand particle.
const panel = rgb('ink').map((c, i) => 0.7 * c + 0.3 * rgb('sand')[i])

test.each([
  ['fog', 'panel'],
  ['snow', 'panel'],
  ['fog', 'ink'],
  ['sage', 'ink'], // the footer, which has no particles behind it
  ['snow', 'wine'], // the main button
])('Landing text %s on %s is at least 4.5:1', (text, background) => {
  expect(ratio(rgb(text), background === 'panel' ? panel : rgb(background))).toBeGreaterThanOrEqual(4.5)
})
