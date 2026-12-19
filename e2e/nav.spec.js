import { expect, test } from '@playwright/test'
import { frames, goTo } from './helpers.js'

/** Counts the nav's draws: it alone draws a four-corner strip. */
const countNavDraws = (page) =>
  page.addInitScript(() => {
    window.__nav = 0
    const gl = WebGL2RenderingContext.prototype
    const draw = gl.drawArrays
    gl.drawArrays = function (...args) {
      if (args[0] === this.TRIANGLE_STRIP) window.__nav++
      return draw.apply(this, args)
    }
  })
const navDraws = (page) => page.evaluate(() => window.__nav)
const nav = (page) => page.getByRole('navigation', { name: 'Main' })
const openMenu = async (page) => {
  const menu = page.getByRole('button', { name: 'Menu' })
  if (await menu.isVisible()) await menu.click()
}

test('exactly the current page is marked, or none', async ({ page }) => {
  for (const [path, name] of [
    ['/home', null],
    ['/nope', null],
    ['/visualizer', 'Visualizer'],
    ['/input', 'Input Studio'],
    ['/race', 'Race Mode'],
    ['/sketch', 'Approach Sketch'],
    ['/library', 'Library'],
    ['/library/bubble', 'Library'],
  ]) {
    await page.goto(path)
    await openMenu(page)
    await expect(nav(page).locator('a')).toHaveCount(5)
    await expect(nav(page).locator('[aria-current="page"]')).toHaveText(name ? [name] : [])
  }
})

test('the links change screen without reloading, by mouse and by keyboard', async ({ page }) => {
  await page.goto('/home')
  await page.evaluate(() => (window.__same = true))
  for (const [name, path] of [
    ['Visualizer', '/visualizer'],
    ['Race Mode', '/race'],
    ['Library', '/library'],
  ]) {
    await goTo(page, name)
    await expect(page).toHaveURL(path)
    // By id: on a narrow screen the menu has closed again by now.
    await expect(page.locator(`#main-nav a[href="${path}"]`)).toHaveAttribute('aria-current', 'page')
  }
  await openMenu(page)
  await nav(page).getByRole('link', { name: 'Visualizer' }).focus()
  await page.keyboard.press('Tab')
  await expect(nav(page).getByRole('link', { name: 'Input Studio' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/input')
  expect(await page.evaluate(() => window.__same)).toBe(true)
})

test('the links are at least 44px tall and nothing overflows', async ({ page }) => {
  await page.goto('/visualizer')
  await openMenu(page)
  for (const link of await nav(page).locator('a').all()) {
    expect((await link.boundingBox()).height).toBeGreaterThanOrEqual(44)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})

/** Makes the software renderer of the tests pass for a graphics card. */
const pretendGpu = (page) =>
  page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    const get = gl.getParameter
    gl.getParameter = function (name) {
      return name === 0x9246 ? 'A graphics card' : get.call(this, name) // UNMASKED_RENDERER_WEBGL
    }
  })

for (const [gpu, reducedMotion, travels] of [
  [true, 'no-preference', true],
  [true, 'reduce', false],
  [false, 'no-preference', false],
]) {
  test(`the pill ${travels ? 'travels' : 'jumps'}, then stops drawing (GPU: ${gpu}, motion: ${reducedMotion})`, async ({
    page,
  }) => {
    await countNavDraws(page)
    if (gpu) await pretendGpu(page)
    await page.emulateMedia({ reducedMotion })
    await page.goto('/visualizer')
    await openMenu(page)
    await expect.poll(() => navDraws(page)).toBeGreaterThan(0)
    await page.mouse.move(0, 400)
    await frames(page, 40)
    const before = await navDraws(page)
    await nav(page).getByRole('link', { name: 'Library' }).focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL('/library')
    // A jump is one drawing; droplets take many.
    if (travels) {
      await expect.poll(async () => (await navDraws(page)) - before).toBeGreaterThan(5)
    } else {
      await frames(page, 20)
      expect((await navDraws(page)) - before).toBeLessThanOrEqual(3)
    }
  })
}

test('without WebGL2 a plain pill still marks the page', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      return type === 'webgl2' ? null : get.call(this, type, ...rest)
    }
  })
  await page.goto('/race')
  await openMenu(page)
  const pill = await page.locator('.gooey-nav__fallback').boundingBox()
  const link = await nav(page).getByRole('link', { name: 'Race Mode' }).boundingBox()
  expect(Math.abs(pill.x - link.x)).toBeLessThan(2)
  expect(Math.abs(pill.width - link.width)).toBeLessThan(2)
  await expect(page.locator('.gooey-nav__fallback')).toHaveCSS('background-color', 'rgb(200, 199, 147)')
})

test('leaving and returning many times does not pile up WebGL contexts', async ({ page }) => {
  test.slow() // more round trips than the browser's limit of 16 contexts
  const warnings = []
  page.on('console', (message) => /WebGL contexts/i.test(message.text()) && warnings.push(message.text()))
  await page.goto('/')
  for (let i = 0; i < 20; i++) {
    await page.getByRole('link', { name: 'Enter' }).click()
    await expect(page).toHaveURL('/home')
    await expect(page.locator('header canvas')).toHaveCount(1)
    await page.goBack()
    await expect(page.locator('header canvas')).toHaveCount(0)
  }
  expect(warnings).toEqual([])
})
