import { expect, test } from '@playwright/test'
import { presets } from '../src/data/presets.js'

const values = (page) => page.getByRole('textbox', { name: /^Values/ })
const visualize = (page) => page.getByRole('button', { name: 'Visualize' })

test.beforeEach(({ page }) => page.goto('/input'))

test('valid input reaches the Visualizer', async ({ page }) => {
  await values(page).fill('5, 3 1')
  await visualize(page).click()
  await expect(page).toHaveURL('/visualizer')
  await expect(page.getByText('Input: Custom')).toBeVisible()
  await expect(page.getByRole('img', { name: 'Array values: 5, 3, 1' })).toBeVisible()
})

for (const [name, text, error] of [
  ['empty', '', 'Enter at least one number.'],
  ['not a number', '1, abc', 'Value 2 ("abc") is not a whole number.'],
  ['too many values', Array(19).fill(1).join(' '), 'Too many values: 19. The most is 18.'],
]) {
  test(`${name} input shows an error and stays`, async ({ page }) => {
    await values(page).fill(text)
    await visualize(page).click()
    await expect(page.getByRole('alert').filter({ hasText: error })).toBeVisible()
    await expect(values(page)).toHaveAttribute('aria-invalid', 'true')
    await expect(page).toHaveURL('/input')
  })
}

test('every preset fills the field, and the chosen one is visualized', async ({ page }) => {
  for (const preset of presets) {
    await page.getByRole('button', { name: preset.name, exact: true }).click()
    await expect(values(page)).toHaveValue(preset.values.join(', '))
  }
  await page.getByRole('button', { name: 'Reversed', exact: true }).click()
  await visualize(page).click()
  await expect(page.getByText('Input: Reversed')).toBeVisible()
})
