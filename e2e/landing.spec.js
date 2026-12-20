import { expect, test } from '@playwright/test'
import { countDraws, draws, frames, pretendGpu } from './helpers.js'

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

/** Notes the strongest push, the widest light and the ripple draws the shader was told of. */
const watchEffects = (page) =>
  page.addInitScript(() => {
    window.__effects = { push: 0, light: 0, ripple: 0 }
    const names = new WeakMap()
    const gl = WebGL2RenderingContext.prototype
    const { getUniformLocation, uniform3f, uniform4f } = gl
    gl.getUniformLocation = function (program, name) {
      const at = getUniformLocation.call(this, program, name)
      if (at) names.set(at, name)
      return at
    }
    gl.uniform4f = function (at, x, y, radius, strength) {
      if (names.get(at) === 'uPointer') window.__effects.push = Math.max(window.__effects.push, strength)
      return uniform4f.call(this, at, x, y, radius, strength)
    }
    gl.uniform3f = function (at, x, y, z) {
      if (names.get(at) === 'uLight') window.__effects.light = Math.max(window.__effects.light, z)
      // A ripple's age is below 0 when there is none.
      if (names.get(at) === 'uRipple' && z >= 0) window.__effects.ripple++
      return uniform3f.call(this, at, x, y, z)
    }
  })
const effects = (page) => page.evaluate(() => window.__effects)

for (const reducedMotion of ['no-preference', 'reduce']) {
  test(`a mouse brightens the hero without pushing it (motion: ${reducedMotion})`, async ({ page }) => {
    await watchEffects(page)
    await page.emulateMedia({ reducedMotion })
    await page.goto('/home')
    await expect.poll(() => draws(page)).toBeGreaterThan(0)
    await page.mouse.move(20, 200)
    await page.mouse.click(20, 300)
    if (reducedMotion === 'reduce') {
      await frames(page)
      expect(await effects(page)).toEqual({ push: 0, light: 0, ripple: 0 })
    } else {
      await expect.poll(async () => (await effects(page)).light).toBe(60)
      await expect.poll(async () => (await effects(page)).ripple).toBeGreaterThan(5)
      await frames(page)
      expect((await effects(page)).push).toBe(0)
    }
  })
}

test('a touch has no pointer effect on the hero', async ({ page }) => {
  await watchEffects(page)
  await page.goto('/home')
  await expect.poll(() => draws(page)).toBeGreaterThan(0)
  await page.evaluate(() => {
    const touch = { bubbles: true, pointerType: 'touch', clientX: 100, clientY: 200 }
    for (const type of ['pointerdown', 'pointermove']) document.body.dispatchEvent(new PointerEvent(type, touch))
  })
  await frames(page)
  expect(await effects(page)).toEqual({ push: 0, light: 0, ripple: 0 })
})

test('the sections below the hero still make way for the pointer', async ({ page }) => {
  await watchEffects(page)
  await page.goto('/home')
  await expect.poll(() => draws(page)).toBeGreaterThan(0)
  await page.getByRole('heading', { level: 2, name: 'Sorting' }).scrollIntoViewIfNeeded()
  await page.locator('[data-morph="bars"]').evaluate((el) => el.scrollIntoView())
  await page.mouse.move(20, 200)
  await expect.poll(async () => (await effects(page)).push).toBeGreaterThan(0.9)
})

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

test('the orb sits behind the headline, clear of the buttons and the bars', async ({ page }) => {
  await pretendGpu(page)
  await page.goto('/home')
  await expect(orb(page)).toBeVisible()
  await expect(orb(page)).toHaveCSS('pointer-events', 'none')
  const box = await orb(page).boundingBox()
  const overlaps = async (target) => {
    const other = await target.boundingBox()
    return box.x < other.x + other.width && other.x < box.x + box.width && box.y < other.y + other.height && other.y < box.y + box.height
  }
  expect(await overlaps(page.getByRole('heading', { level: 1 }))).toBe(true)
  for (const target of [
    page.getByRole('link', { name: 'Open visualizer' }).first(),
    page.getByRole('link', { name: 'Browse algorithms' }),
    page.locator('[data-values]'),
    page.getByText('Click to shuffle'),
  ]) {
    expect(await overlaps(target)).toBe(false)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})

test('the orb moves, and waits while paused and while off screen', async ({ page }) => {
  // A pretended graphics card also turns on the gradient, which the tests draw in software.
  test.slow()
  await pretendGpu(page)
  await countOrbDraws(page)
  await page.goto('/home')
  await expect.poll(() => orbDraws(page)).toBeGreaterThan(5)
  const holds = async () => {
    await frames(page)
    const before = await orbDraws(page)
    await frames(page, 30)
    expect(await orbDraws(page)).toBe(before)
  }
  await page.getByRole('button', { name: 'Pause background animation' }).click()
  await holds()
  await page.getByRole('button', { name: 'Play background animation' }).click()
  const paused = await orbDraws(page)
  await expect.poll(() => orbDraws(page)).toBeGreaterThan(paused)
  await page.locator('footer').scrollIntoViewIfNeeded()
  await holds()
})

for (const [why, gpu, reducedMotion] of [
  ['with reduced motion', true, 'reduce'],
  ['without a graphics card', false, 'no-preference'],
]) {
  test(`there is no orb ${why}`, async ({ page }) => {
    if (gpu) await pretendGpu(page)
    await page.emulateMedia({ reducedMotion })
    await page.goto('/home')
    await expect(page.getByRole('button', { name: 'Shuffle and restart the sort' })).toBeVisible()
    await frames(page)
    await expect(orb(page)).toHaveCount(0)
  })
}
