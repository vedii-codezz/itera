import { expect, test } from '@playwright/test'

const cards = (page) => page.getByRole('main').getByRole('listitem')

test('search and filter chips narrow the cards', async ({ page }) => {
  await page.goto('/library')
  await expect(cards(page)).toHaveCount(6)
  await page.getByRole('searchbox', { name: 'Search' }).fill('pivot')
  await expect(cards(page)).toHaveCount(1)
  await page.getByRole('searchbox', { name: 'Search' }).fill('')
  for (const [chip, count] of [['Sorting', 4], ['Searching', 1], ['Array problems', 1], ['All', 6]]) {
    await page.getByRole('group', { name: 'Filter by kind' }).getByText(chip, { exact: true }).click()
    await expect(page.getByRole('radio', { name: chip })).toBeChecked()
    await expect(cards(page)).toHaveCount(count)
  }
})

test('a card opens its page, and "Open in Visualizer" selects the algorithm', async ({ page }) => {
  await page.goto('/library')
  await page.getByRole('link', { name: 'Kadane' }).click()
  await expect(page).toHaveURL('/library/kadane')
  await expect(page.getByRole('button', { name: 'Add to Race' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Open in Visualizer' }).click()
  await expect(page).toHaveURL('/visualizer')
  await expect(page.getByRole('combobox', { name: 'Algorithm' })).toHaveValue('kadane')
})

test('"Add to Race" opens Race Mode with the sort picked', async ({ page }) => {
  await page.goto('/library/insertion')
  await page.getByRole('button', { name: 'Add to Race' }).click()
  await expect(page).toHaveURL('/race')
  await expect(page.getByRole('checkbox', { name: 'Insertion Sort' })).toBeChecked()
  await expect(page.getByRole('region', { name: 'Insertion Sort' })).toBeVisible()
})
