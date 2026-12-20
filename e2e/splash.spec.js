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

const enter = (page) => page.getByRole('link', { name: 'Enter' })

test('the artwork, the line and Enter are one centred column that fits', async ({ page }) => {
  await page.goto('/')
  const { width, height } = page.viewportSize()
  const art = await page.locator('[data-orb-box]').boundingBox()
  const line = await page.getByText('An interactive algorithm lab').boundingBox()
  const link = await enter(page).boundingBox()
  expect(art.width).toBeCloseTo(Math.min(width * 0.82, height * 0.8, 900), 0)
  expect(line.y).toBeGreaterThan(art.y + art.height - 1)
  expect(link.y).toBeGreaterThan(line.y + line.height)
  expect(link.width).toBeGreaterThanOrEqual(152)
  expect(link.height).toBeGreaterThanOrEqual(54)
  for (const box of [art, line, link]) expect(box.x + box.width / 2).toBeCloseTo(width / 2, 0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  // The guide's desktop balance: orb centre about 41% down, about 10% under the button.
  if (width < 640) return
  expect(Math.abs((art.y + art.height / 2) / height - 0.41)).toBeLessThan(0.03)
  expect(Math.abs((height - link.y - link.height) / height - 0.1)).toBeLessThan(0.03)
})

test('on a short sideways screen Enter can be reached', async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 })
  await page.goto('/')
  await enter(page).scrollIntoViewIfNeeded()
  await expect(enter(page)).toBeInViewport({ ratio: 1 })
  await expect(page.locator('[data-orb-box]')).toHaveCSS('width', '288px')
})

test('the keyboard reaches Enter first, with an outline, and the orb streams into /home', async ({ page }) => {
  await page.goto('/')
  await expect(orb(page)).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(enter(page)).toBeFocused()
  await expect(enter(page)).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/home')
  await expect(orb(page)).toHaveCount(0) // faded out, then gone
})

test('Enter goes to /home without a reload, to a 52px "Open Visualizer"', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => (window.__same = true))
  await enter(page).click()
  await expect(page).toHaveURL('/home')
  expect((await page.getByRole('link', { name: 'Open Visualizer' }).first().boundingBox()).height).toBe(52)
  expect(await page.evaluate(() => window.__same)).toBe(true)
})

test('going back at once brings a new orb, not the one that was leaving', async ({ page }) => {
  await page.goto('/')
  await expect(orb(page)).toBeVisible()
  await page.evaluate(() => (window.__orbCanvas = document.querySelector('canvas[data-orb]')))
  await enter(page).click()
  await expect(page).toHaveURL('/home')
  await page.goBack()
  await expect(page).toHaveURL('/')
  await expect.poll(() => page.evaluate(() => document.querySelector('canvas[data-orb]') !== window.__orbCanvas)).toBe(true)
  await expect(orb(page)).toHaveCount(1)
})

test.describe('touch', () => {
  test.use({ hasTouch: true })
  test('one tap enters', async ({ page }) => {
    await page.goto('/')
    await enter(page).tap()
    await expect(page).toHaveURL('/home')
  })
})

test('the pause button holds the orb still', async ({ page }) => {
  await countOrbDraws(page)
  await page.goto('/')
  await expect.poll(() => orbDraws(page)).toBeGreaterThan(5)
  await page.getByRole('button', { name: 'Pause animation' }).click()
  await page.waitForTimeout(1500) // the reveal finishes first
  const before = await orbDraws(page)
  await frames(page, 30)
  expect(await orbDraws(page)).toBe(before)
  await page.getByRole('button', { name: 'Play animation' }).click()
  await expect.poll(() => orbDraws(page)).toBeGreaterThan(before + 5)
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
