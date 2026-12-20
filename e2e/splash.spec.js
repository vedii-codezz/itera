import { expect, test } from '@playwright/test'
import { frames } from './helpers.js'

const orb = (page) => page.locator('canvas[data-orb]')

/** Counts the orb's own draws. */
const countOrbDraws = (page) =>
  page.addInitScript(() => {
    window.__orb = 0
    const draw = WebGL2RenderingContext.prototype.drawArrays
    WebGL2RenderingContext.prototype.drawArrays = function (...args) {
      if (this.canvas.hasAttribute('data-orb')) window.__orb++
      return draw.apply(this, args)
    }
  })
const orbDraws = (page) => page.evaluate(() => window.__orb)

test('the orb is large, centred, and does not block Enter', async ({ page }) => {
  await page.goto('/')
  await expect(orb(page)).toBeVisible()
  const { width, height } = page.viewportSize()
  const box = await orb(page).boundingBox()
  const sphere = box.width * 0.88
  if (width < 640) expect(sphere / width).toBeCloseTo(0.9, 1)
  else expect(sphere / height).toBeCloseTo(0.7, 1)
  expect(box.x + box.width / 2).toBeCloseTo(width / 2, 0)
  expect(box.y + box.height / 2).toBeCloseTo(height / 2, 0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  // click() fails if anything would take the click instead.
  await page.getByRole('link', { name: 'Enter' }).click()
  await expect(page).toHaveURL('/home')
  await expect(orb(page)).toHaveCount(0) // faded out, then gone
})

test('the orb waits in a hidden tab', async ({ page }) => {
  await countOrbDraws(page)
  await page.goto('/')
  await expect.poll(() => orbDraws(page)).toBeGreaterThan(5)
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await frames(page)
  const before = await orbDraws(page)
  await frames(page, 30)
  expect(await orbDraws(page)).toBe(before)
})

test('with reduced motion the orb is one still frame', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await countOrbDraws(page)
  await page.goto('/')
  await expect.poll(() => orbDraws(page)).toBeGreaterThan(0)
  await frames(page)
  const before = await orbDraws(page)
  await frames(page, 30)
  expect(await orbDraws(page)).toBe(before)
})

test('without WebGL there is the plain name and no orb', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Itera' })).toHaveCSS('opacity', '1')
  await expect(orb(page)).toHaveCount(0)
})

test('the Landing page has no orb of its own', async ({ page }) => {
  await page.goto('/home')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await frames(page)
  await expect(orb(page)).toHaveCount(0)
})
