import { expect, test } from '@playwright/test'
import { pretendGpu } from './helpers.js'

/** The reflection's state, as the browser has it. */
const drift = (button) =>
  button.locator('.metallic__rim').evaluate((rim) => getComputedStyle(rim).animationPlayState)

for (const [gpu, reducedMotion, state] of [
  [true, 'no-preference', 'running'],
  [true, 'reduce', 'paused'],
  [false, 'no-preference', 'paused'],
]) {
  test(`the reflection is ${state} (GPU: ${gpu}, motion: ${reducedMotion})`, async ({ page }) => {
    if (gpu) await pretendGpu(page)
    await page.emulateMedia({ reducedMotion })
    await page.goto('/')
    const button = page.getByRole('link', { name: 'Enter' })
    await expect.poll(() => drift(button)).toBe(state)
  })
}

test('the reflection pauses off screen', async ({ page }) => {
  await pretendGpu(page)
  await page.setViewportSize({ width: page.viewportSize().width, height: 420 })
  await page.goto('/library/bubble')
  const button = page.getByRole('button', { name: 'Open in Visualizer' })
  await expect.poll(() => drift(button)).toBe('running')
  await page.mouse.wheel(0, 4000)
  await expect(button).not.toBeInViewport()
  await expect.poll(() => drift(button)).toBe('paused')
})

test('a disabled button is dimmed, not see-through', async ({ page }) => {
  await page.goto('/sketch')
  const next = page.getByRole('button', { name: 'Next' })
  while (await next.isEnabled()) await next.click()
  await expect(next).toHaveCSS('opacity', '1')
  await expect(next).toHaveCSS('color', 'rgb(141, 169, 173)') // --muted
  await expect.poll(() => drift(next)).toBe('paused')
})

test('the links are real links, 44px tall, and follow without a reload', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => (window.__same = true))
  const link = page.getByRole('link', { name: 'Enter' })
  await expect(link).toHaveAttribute('href', '/home')
  expect((await link.boundingBox()).height).toBeGreaterThanOrEqual(44)
  await link.focus()
  await expect(link).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/home')
  expect((await page.getByRole('link', { name: 'Open Visualizer' }).first().boundingBox()).height).toBe(52)
  expect(await page.evaluate(() => window.__same)).toBe(true)
})
