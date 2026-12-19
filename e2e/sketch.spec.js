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
  await page.getByRole('button', { name: 'Use Two pointers' }).click()

  await expect(page.getByRole('combobox', { name: 'Pattern' })).toHaveValue('two-pointers')
  await expect(page.getByText('Example: Container with most water')).toBeVisible()
  await expect(caption).toHaveText(captions[0])
  for (const text of captions.slice(1)) {
    await page.getByRole('button', { name: 'Next' }).click()
    await expect(caption).toHaveText(text)
  }
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled()
  await page.getByRole('button', { name: 'Previous' }).click()
  await expect(caption).toHaveText(captions.at(-2))
})
