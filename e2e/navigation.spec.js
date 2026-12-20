import { expect, test } from '@playwright/test'
import { goTo } from './helpers.js'

test('the Splash page leads to the Landing page', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'Itera' })).toBeAttached()
  await page.getByRole('link', { name: 'Enter' }).click()
  await expect(page).toHaveURL('/home')
  await expect(page.getByRole('link', { name: 'Open Visualizer' }).first()).toBeVisible()
})

test('the top bar reaches every screen', async ({ page }) => {
  await page.goto('/visualizer')
  const screens = [
    ['Visualizer', '/visualizer', 'Visualizer'],
    ['Input Studio', '/input', 'Input Studio'],
    ['Race Mode', '/race', 'Race Mode'],
    ['Library', '/library', 'Algorithm Library'],
    ['Approach Sketch', '/sketch', 'Approach Sketch'],
  ]
  for (const [link, path, heading] of screens) {
    await goTo(page, link)
    await expect(page).toHaveURL(path)
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeAttached()
  }
})
