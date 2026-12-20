import { expect, test } from '@playwright/test'
import { catalog, STATUSES } from '../src/data/catalog.js'

const cards = (page) => page.getByRole('main').getByRole('listitem').filter({ has: page.getByRole('heading') })

const showing = (page, count) => expect(page.getByRole('status')).toContainText(`Showing ${count} of`)

test('search and the status filter narrow the cards', async ({ page }) => {
  await page.goto('/library')
  await expect(cards(page).first()).toContainText('Visualized')
  await page.getByRole('searchbox', { name: 'Search' }).fill('pivot')
  await showing(page, 1)
  await page.getByRole('searchbox', { name: 'Search' }).fill('')
  for (const [chip, count] of [...STATUSES.map((s) => [s[0].toUpperCase() + s.slice(1), catalog.filter((e) => e.status === s).length]), ['All', catalog.length]]) {
    await page.getByRole('group', { name: 'Filter by status' }).getByText(chip, { exact: true }).click()
    await expect(page.getByRole('radio', { name: chip, exact: true })).toBeChecked()
    await showing(page, count)
    await expect(cards(page)).toHaveCount(count)
  }
})

test('the category tree filters by category and subcategory, by keyboard', async ({ page }) => {
  await page.goto('/library')
  const tree = page.getByRole('navigation', { name: 'Categories' })
  // Narrow screens keep the tree behind a button.
  const openTree = async () => {
    const toggle = tree.getByRole('button', { name: /^Category:/ })
    if (await toggle.isVisible()) await toggle.press('Enter')
  }
  await openTree()
  await tree.getByRole('button', { name: /^Sorting/ }).press('Enter')
  await showing(page, 11)
  await openTree()
  await tree.getByRole('button', { name: /^Linear data structures/ }).press('Enter')
  await openTree()
  await tree.getByRole('button', { name: /^Stack \d/ }).press('Enter')
  await showing(page, 2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBe(0)
})

test('a planned card opens a page with prerequisites and no dead buttons', async ({ page }) => {
  await page.goto('/library')
  await page.getByRole('link', { name: 'Prim', exact: true }).click()
  await expect(page.getByText('Not built yet.')).toBeVisible()
  await expect(page.getByRole('main').getByRole('button')).toHaveCount(0)
  await page.getByRole('main').getByRole('link', { name: 'Priority queue' }).click()
  await expect(page).toHaveURL('/library/priority-queue')
})

test('a card opens its page, and "Open in Visualizer" selects the algorithm', async ({ page }) => {
  await page.goto('/library')
  await page.getByRole('link', { name: 'Kadane' }).click()
  await expect(page).toHaveURL('/library/kadane')
  await expect(page.getByRole('button', { name: 'Add to Race' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Open in Visualizer' }).click()
  await expect(page).toHaveURL('/visualizer/kadane')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kadane’s Algorithm')
})

test('"Add to Race" opens Race Mode with the sort picked', async ({ page }) => {
  await page.goto('/library/insertion')
  await page.getByRole('button', { name: 'Add to Race' }).click()
  await expect(page).toHaveURL('/race')
  await expect(page.getByRole('checkbox', { name: 'Insertion Sort' })).toBeChecked()
  await expect(page.getByRole('region', { name: 'Insertion Sort' })).toBeVisible()
})
