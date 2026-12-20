import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { catalog } from '../src/data/catalog.js'

const cards = (page) => page.getByRole('main').getByRole('listitem').filter({ has: page.getByRole('heading') })
const search = (page) => page.getByRole('searchbox', { name: 'Search' })
const filter = (page, name) => page.getByRole('group', { name: 'Filter' }).getByText(name, { exact: true })
const showing = (page, count) => expect(page.getByRole('status')).toContainText(`Showing ${count} of`)

test('filters and search narrow the cards, and a miss can be cleared', async ({ page }) => {
  await page.goto('/library')
  await showing(page, catalog.length)
  await filter(page, 'Patterns').click()
  await showing(page, 4)
  await filter(page, 'All').click()
  await search(page).pressSequentially('heap-sort')
  await showing(page, 1)
  await expect(search(page)).toBeFocused()
  await search(page).fill('zzz')
  await expect(page.getByRole('status')).toHaveText('No lesson matches “zzz”.')
  await page.getByRole('button', { name: 'Clear search and filter' }).click()
  await expect(search(page)).toHaveValue('')
  await expect(search(page)).toBeFocused()
  await showing(page, catalog.length)
})

test('save a lesson, find it under Saved after a reload, open it, return and remove it', async ({ page }) => {
  await page.goto('/library')
  await filter(page, 'Saved').click()
  await expect(page.getByRole('status')).toContainText('Nothing saved yet')
  await filter(page, 'All').click()
  await search(page).fill('Merge')
  await page.getByRole('button', { name: 'Save Merge Sort', exact: true }).click()
  await expect(page).toHaveURL(/q=Merge/)
  await page.reload()
  await search(page).fill('')
  await filter(page, 'Saved').click()
  await showing(page, 1)
  await page.getByRole('link', { name: 'Merge Sort', exact: true }).click()
  await expect(page).toHaveURL('/visualizer/merge')
  await page.goBack()
  await expect(page.getByRole('radio', { name: 'Saved' })).toBeChecked()
  await page.getByRole('button', { name: 'Save Merge Sort', exact: true }).click()
  await expect(cards(page)).toHaveCount(0)
  await filter(page, 'All').click()
  await expect(page.getByRole('link', { name: 'Merge Sort', exact: true })).toBeVisible()
})

test('R and E typed in search are only letters', async ({ page }) => {
  await page.goto('/library')
  await search(page).pressSequentially('re r e')
  await expect(search(page)).toHaveValue('re r e')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('a pattern card opens its sketch, and Back returns to the catalog', async ({ page }) => {
  await page.goto('/library')
  await filter(page, 'Patterns').click()
  await page.getByRole('link', { name: 'Monotonic stack' }).click()
  await expect(page).toHaveURL('/sketch?pattern=stack')
  await expect(page.getByRole('combobox', { name: 'Pattern' })).toHaveValue('stack')
  await page.goBack()
  await expect(page.getByRole('radio', { name: 'Patterns' })).toBeChecked()
})

for (const [name, width, height, columns] of [['360x800', 360, 800, 1], ['800x360', 800, 360, 2], ['1280x815', 1280, 815, 3], ['200% zoom', 640, 408, 1]]) {
  test(`the Library at ${name}: ${columns} columns, no sideways scroll, axe clean`, async ({ page, viewport }) => {
    test.skip(viewport.width < 640)
    await page.setViewportSize({ width, height })
    await page.goto('/library')
    await filter(page, 'Sorting').click()
    const lefts = await cards(page).evaluateAll((all) => all.map((c) => Math.round(c.getBoundingClientRect().left)))
    expect(new Set(lefts).size).toBe(columns)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
    await expect(filter(page, 'Saved')).toBeVisible()
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => v.id)).toEqual([])
    // Save is its own tab stop, before the card's link.
    await page.getByRole('button', { name: 'Save Bubble Sort' }).focus()
    await page.keyboard.press('Tab')
    await expect(cards(page).first().getByRole('link')).toBeFocused()
  })
}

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
  await page.goto('/library/kadane')
  await expect(page.getByRole('button', { name: 'Add to Race' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Open in Visualizer' }).click()
  await expect(page).toHaveURL('/visualizer/kadane')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kadane’s Algorithm')
})

test('"Add to Race" opens Race Mode with the sort picked', async ({ page }) => {
  await page.goto('/library/insertion')
  await page.getByRole('button', { name: 'Add to Race' }).click()
  await expect(page).toHaveURL('/race')
  await expect(page.getByRole('region', { name: 'Insertion Sort' })).toBeVisible()
})
