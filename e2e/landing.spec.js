import { expect, test } from '@playwright/test'
import { countDraws, draws, frames } from './helpers.js'

/** Records, on every frame from now on, the page shown and how many draws there have been. */
const record = (page) =>
  page.evaluate(() => {
    window.__frames = []
    window.__entering = false
    const note = () => {
      window.__entering ||= document.querySelector('canvas[data-entering]') !== null
      window.__frames.push({ path: location.pathname, draws: window.__draws })
      if (window.__frames.length < 90) requestAnimationFrame(note)
    }
    requestAnimationFrame(note)
  })

test.beforeEach(({ page }) => countDraws(page))

test('Enter morphs the name into the Landing page, with no still frame between', async ({ page }) => {
  await page.goto('/')
  await expect.poll(() => draws(page)).toBeGreaterThan(5)
  await record(page)
  await page.getByRole('link', { name: 'Enter' }).click()
  await expect(page).toHaveURL('/home')
  await page.waitForFunction(() => window.__frames.length >= 90)

  const { seen, entering } = await page.evaluate(() => ({ seen: window.__frames, entering: window.__entering }))
  expect(entering).toBe(true)
  expect(seen.some((f) => f.path === '/home')).toBe(true)
  // A still or blank frame is one with no draw since the frame before. Listed by distance from the
  // first Landing frame, so that a failure shows whether it happened at the change of page.
  const home = seen.findIndex((f) => f.path === '/home')
  const stalls = seen.flatMap((f, i) => (i > 1 && f.draws === seen[i - 1].draws ? [i - home] : []))
  expect(stalls).toEqual([])
  await expect(page.locator('canvas[data-entering]')).toHaveCount(0)
})

test('with reduced motion, Enter is a plain cut', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect.poll(() => draws(page)).toBeGreaterThan(0)
  await record(page)
  await page.getByRole('link', { name: 'Enter' }).click()
  await expect(page).toHaveURL('/home')
  await page.waitForFunction(() => window.__frames.length >= 90)
  expect(await page.evaluate(() => window.__entering)).toBe(false)
})

const demo = (page) => {
  const bars = page.getByRole('img', { name: /^Array values/ })
  return {
    values: async () => (await bars.getAttribute('aria-label')).replace('Array values: ', '').split(', ').map(Number),
    press: (name) => page.getByRole('button', { name, exact: true }).click(),
    status: page.locator('[data-demo-status]'),
  }
}
const sorted = (list) => [...list].sort((a, b) => a - b)

test('the playground buttons shuffle, sort and search', async ({ page }) => {
  await page.goto('/home')
  const { values, press, status } = demo(page)
  const first = await values()
  await press('Shuffle')
  await expect.poll(values).not.toEqual(first)

  // Plays step by step: the bars change while it runs.
  const shuffled = await values()
  await press('Sort')
  await expect.poll(values, { timeout: 15_000 }).not.toEqual(shuffled)

  await press('Search')
  await expect(status).toContainText(/found at position/, { timeout: 15_000 })
  const after = await values()
  expect(after).toEqual(sorted(after))
})

test('with reduced motion the playground shows the result at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/home')
  const { values, press, status } = demo(page)
  await press('Sort')
  await expect(status).toHaveText('The array is sorted.')
  expect(await values()).toEqual(sorted(await values()))
})

/** Notes whether the shader was ever told of a pointer push, or of a ripple. */
const watchEffects = (page) =>
  page.addInitScript(() => {
    window.__push = 0
    window.__ripple = 0
    const gl = WebGL2RenderingContext.prototype
    const { uniform3f, uniform4f } = gl
    gl.uniform4f = function (at, x, y, radius, strength) {
      window.__push = Math.max(window.__push, strength)
      return uniform4f.call(this, at, x, y, radius, strength)
    }
    // Of the three-number uniforms, only a ripple's place is in pixels.
    gl.uniform3f = function (at, x, y, age) {
      if (x > 1) window.__ripple++
      return uniform3f.call(this, at, x, y, age)
    }
  })
const effects = (page) => page.evaluate(() => ({ push: window.__push, ripple: window.__ripple }))

for (const reducedMotion of ['no-preference', 'reduce']) {
  test(`the hero answers the pointer and a click (motion: ${reducedMotion})`, async ({ page }) => {
    await watchEffects(page)
    await page.emulateMedia({ reducedMotion })
    await page.goto('/home')
    await expect.poll(() => draws(page)).toBeGreaterThan(0)
    await page.mouse.move(20, 200)
    await page.mouse.click(20, 300)
    if (reducedMotion === 'reduce') {
      await frames(page)
      expect(await effects(page)).toEqual({ push: 0, ripple: 0 })
    } else {
      await expect.poll(async () => (await effects(page)).push).toBeGreaterThan(0.9)
      await expect.poll(async () => (await effects(page)).ripple).toBeGreaterThan(5)
    }
  })
}

test('the hero sorts by itself, a click reshuffles, and a name morphs the field', async ({ page }) => {
  await page.goto('/home')
  await expect(page.getByRole('heading', { level: 1, name: 'See algorithms think.' })).toBeVisible()
  const field = page.getByRole('button', { name: 'Shuffle and restart the sort' })
  const caption = page.locator('[data-caption]')
  await expect(caption).toHaveText(/^(Compare|Swap)/)
  const first = await caption.textContent()
  await expect(caption).not.toHaveText(first)

  const values = await field.getAttribute('data-values')
  await field.click()
  await expect(field).not.toHaveAttribute('data-values', values)

  const kadane = page.getByRole('list', { name: 'Algorithms' }).getByRole('link', { name: 'Kadane' })
  await kadane.focus()
  await expect(field).toHaveAttribute('data-shape', 'kadane')
  await expect(caption).toContainText('Kadane:')
  await kadane.blur()
  await expect(field).not.toHaveAttribute('data-shape')
})

test('the sort waits while paused and while off screen', async ({ page }) => {
  await page.goto('/home')
  const caption = page.locator('[data-caption]')
  const holds = async () => {
    await frames(page)
    const before = await caption.textContent()
    await frames(page, 40) // several steps' worth
    expect(await caption.textContent()).toBe(before)
  }
  await expect(caption).toHaveText(/^(Compare|Swap)/)
  await page.getByRole('button', { name: 'Pause background animation' }).click()
  await holds()
  await page.getByRole('button', { name: 'Play background animation' }).click()
  const paused = await caption.textContent()
  await expect(caption).not.toHaveText(paused)
  await page.locator('footer').scrollIntoViewIfNeeded()
  await holds()
})

test('the whole hero fits the screen, with the headline above the field on a narrow one', async ({ page }) => {
  await page.goto('/home')
  const title = await page.getByRole('heading', { level: 1 }).boundingBox()
  const field = await page.locator('[data-values]').boundingBox()
  if (page.viewportSize().width < 768) expect(field.y).toBeGreaterThan(title.y + title.height)
  else expect(field.x).toBeGreaterThan(title.x + title.width - 1)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  const names = await page.getByRole('list', { name: 'Algorithms', exact: true }).boundingBox()
  expect(names.y + names.height).toBeLessThanOrEqual(page.viewportSize().height)
})
