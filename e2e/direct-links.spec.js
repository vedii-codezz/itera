import { expect, test } from '@playwright/test'

// `vite preview` falls back to index.html, as the rewrite in vercel.json does on the live site.
for (const [path, heading] of [
  ['/race', 'Race Mode'],
  ['/input', 'Input Studio'],
  ['/visualizer', 'Bubble Sort'],
  ['/library/bubble', 'Bubble Sort'],
  ['/sketch', 'Approach Sketch'],
]) {
  test(`${path} loads directly`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeAttached()
  })
}

test('an unknown algorithm shows a not-found state', async ({ page }) => {
  await page.goto('/library/nope')
  await expect(page.getByRole('heading', { name: 'Algorithm not found' })).toBeVisible()
  await page.getByRole('link', { name: 'Back to the Algorithm Library' }).click()
  await expect(page).toHaveURL('/library')
})

test('an unknown route shows a not-found state', async ({ page }) => {
  await page.goto('/nope')
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible()
  await expect(page).toHaveTitle('Not found')
  await expect(page.getByRole('link', { name: 'Back to the start' })).toHaveAttribute('href', '/')
  await page.getByRole('link', { name: 'Go to the home page' }).click()
  await expect(page).toHaveURL('/home')
})
