import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { patterns } from '../src/data/patterns.js'

// Our own wording of the "Container With Most Water" problem.
const PROBLEM =
  'Container With Most Water. Each number is the height of a vertical line. Pick two lines that, ' +
  'with the floor, form a container holding the most water.'

test('suggests two pointers and steps through the container example', async ({ page }) => {
  const pattern = patterns.find((p) => p.id === 'two-pointers')
  const captions = pattern.examples.find((e) => e.name === 'Container with most water').keyframes.map((k) => k.caption)
  const caption = page.locator('[data-caption]')

  await page.goto('/sketch')
  await page.getByRole('combobox', { name: 'Pattern' }).selectOption('stack')
  await page.getByRole('textbox', { name: /^Problem/ }).fill(PROBLEM)
  await page.getByRole('button', { name: 'Use Two Pointers' }).click()

  await expect(page.getByRole('combobox', { name: 'Pattern' })).toHaveValue('two-pointers')
  await expect(page.getByText('Example: Container with most water')).toBeVisible()
  await expect(caption).toHaveText(captions[0])
  for (const text of captions.slice(1)) {
    await page.getByRole('button', { name: 'Next' }).click()
    await expect(caption).toHaveText(text)
  }
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled()
  await page.getByRole('button', { name: 'Back' }).click()
  await expect(caption).toHaveText(captions.at(-2))
})

test('Two Pointers walks to the pair, and a walkthrough step pauses and seeks', async ({ page }) => {
  await page.goto('/sketch')
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await page.getByRole('button', { name: /Move R from 6 to 5/ }).click()
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible()
  await expect(page.locator('[data-equation]')).toHaveText('1 + 9 = 10')
  await expect(page.locator('[aria-current="step"]')).toContainText('03')
  await page.getByRole('button', { name: /Pair found/ }).click()
  await expect(page.locator('[data-caption]')).toHaveText('Answer: 1 and 9, at indices 0 and 5, add up to 10.')
})

for (const [name, width, height] of [['360x800', 360, 800], ['800x360', 800, 360], ['1280x815', 1280, 815], ['200% zoom', 640, 408]]) {
  test(`Approach Sketch at ${name}: eight negative values, no page scroll, axe clean`, async ({ page, viewport }) => {
    test.skip(viewport.width < 640)
    await page.setViewportSize({ width, height })
    await page.goto('/sketch?pattern=prefix-sum')
    await page.getByRole('button', { name: 'Edit input' }).click()
    await page.getByRole('textbox', { name: /^Values/ }).fill('-20 -19 -18 -17 -16 -15 -14 -13')
    await page.getByRole('button', { name: 'Apply' }).click()
    await page.getByRole('button', { name: /Answer/ }).click()
    await expect(page.locator('[data-cell]')).toHaveCount(8)
    await expect(page.locator('[data-second]').last()).toHaveText('-132')
    // No sign or digit spills out of its cell: the row scrolls instead.
    const spilled = await page.locator('[data-cell] span').evaluateAll((all) => all.filter((e) => e.scrollWidth > e.clientWidth).map((e) => e.textContent))
    expect(spilled).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
    // The last cell can be reached by scrolling the row itself.
    await page.locator('[data-cell="7"]').scrollIntoViewIfNeeded()
    await expect(page.locator('[data-cell="7"]')).toBeInViewport({ ratio: 1 })
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => v.id)).toEqual([])
  })
}
