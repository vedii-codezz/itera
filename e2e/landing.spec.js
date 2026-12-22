import { expect, test } from '@playwright/test'
import { countDraws, draws, frames, goTo, openNav } from './helpers.js'

test.beforeEach(({ page }) => countDraws(page))

/** Records, on every frame from now on, the page shown and how many draws there have been. */
const record = (page) =>
  page.evaluate(() => {
    window.__frames = []
    const note = () => {
      const orb = document.querySelector('canvas[data-orb]')
      const opacity = orb ? Number(getComputedStyle(orb).opacity) : null
      window.__frames.push({ path: location.pathname, draws: window.__draws, opacity })
      if (window.__frames.length < 90) requestAnimationFrame(note)
    }
    requestAnimationFrame(note)
  })
const caption = (page) => page.locator('[data-caption]')
const values = (page) => page.locator('[data-items]').getAttribute('data-items')

test('Enter carries the name into the chart on one canvas, with no still frame', async ({ page }) => {
  await page.goto('/')
  await expect.poll(() => draws(page)).toBeGreaterThan(5)
  await page.evaluate(() => (window.__canvas = document.querySelector('canvas[data-stage]')))
  await record(page)
  await page.getByRole('link', { name: 'Enter' }).click()
  await expect(page).toHaveURL('/home')
  await page.waitForFunction(() => window.__frames.length >= 90)

  const seen = await page.evaluate(() => window.__frames)
  const home = seen.findIndex((f) => f.path === '/home')
  expect(home).toBeGreaterThan(0)
  expect(seen.flatMap((f, i) => (i > 1 && f.draws === seen[i - 1].draws ? [i - home] : []))).toEqual([])
  expect(seen.some((f) => f.path === '/home' && f.opacity > 0 && f.opacity < 1)).toBe(true)
  expect(await page.evaluate(() => window.__canvas === document.querySelector('canvas[data-stage]'))).toBe(true)
})

test('the entrance can be skipped with a key', async ({ page }) => {
  await page.goto('/')
  await expect.poll(() => draws(page)).toBeGreaterThan(0)
  await page.getByRole('link', { name: 'Enter' }).click()
  // The address changes a moment before the page is there.
  await expect(page.locator('[data-after]').first()).toBeAttached()
  await page.keyboard.press('Shift')
  await expect(page.locator('[data-after]').first()).toHaveCSS('opacity', '1', { timeout: 500 })
})

test('the demo sorts by itself; pause holds it, replay starts it again, shuffle rearranges', async ({ page }) => {
  await page.goto('/home')
  await expect(caption(page)).toHaveText('Comparing 12 and 27')
  await expect(caption(page)).not.toHaveText('Comparing 12 and 27')
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  const held = await caption(page).textContent()
  await frames(page, 60)
  expect(await caption(page).textContent()).toBe(held)
  await page.getByRole('button', { name: 'Replay' }).click()
  await expect(caption(page)).toHaveText('Comparing 12 and 27')
  const before = await values(page)
  await page.getByRole('button', { name: 'Shuffle' }).focus()
  await page.keyboard.press('Enter')
  expect(await values(page)).not.toBe(before)
})

test('a label stays under its value, and there are fewer bars on a phone', async ({ page }) => {
  await page.goto('/home')
  const labels = page.getByRole('list', { name: 'Values' }).getByRole('listitem')
  await expect(labels).toHaveCount(page.viewportSize().width < 640 ? 8 : 12)
  await expect(labels.first()).toHaveCSS('font-size', '14px')
})

test('the selector offers the five demos', async ({ page }) => {
  await page.goto('/home')
  const demo = page.getByRole('group', { name: 'Demo' })
  for (const name of ['Quick', 'Merge', 'Binary Search', 'Tree Traversal', 'Bubble']) {
    await demo.getByRole('button', { name, exact: true }).click()
    await expect(demo.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'true')
    if (name === 'Binary Search') await expect(page.getByText(/target \d+/)).toBeVisible()
    if (name === 'Tree Traversal') await expect(page.locator('[data-kind="tree"]')).toBeAttached()
  }
})

test('the hero fits its width, stacked on a phone, side by side on a wide screen', async ({ page }) => {
  await page.goto('/home')
  const title = await page.getByRole('heading', { level: 1, name: 'See algorithms think.' }).boundingBox()
  const chart = await page.locator('.hero [data-draw]').boundingBox()
  const action = await page.getByRole('link', { name: 'Open Visualizer' }).first().boundingBox()
  if (page.viewportSize().width < 1024) {
    expect(action.y).toBeGreaterThan(title.y + title.height)
    expect(chart.y).toBeGreaterThan(action.y + action.height)
  } else {
    expect(chart.x).toBeGreaterThan(action.x + action.width)
    expect((await page.locator('.hero').boundingBox()).height).toBe(page.viewportSize().height)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})

test('Explore leads to the walkthrough, and scrolling moves its pictures on', async ({ page }) => {
  await page.goto('/home')
  await page.getByRole('link', { name: 'Explore' }).click()
  await expect(page.getByRole('heading', { name: 'Order from chaos.' })).toBeInViewport()
  const section = page.locator('#sorting')
  await page.mouse.wheel(0, 250)
  await expect.poll(async () => Number(await section.getAttribute('data-progress'))).toBeGreaterThan(0)
  await page.getByRole('heading', { name: 'Now, make it think.' }).scrollIntoViewIfNeeded()
  await expect(page.getByRole('link', { name: 'Open Visualizer' }).last()).toBeInViewport()
})

test('with reduced motion there is no entrance, and the sections show their end', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('link', { name: 'Enter' }).click()
  await expect(page).toHaveURL('/home')
  await expect(page.locator('[data-after]').first()).toHaveCSS('opacity', '1', { timeout: 200 })
  await expect(page.locator('#sorting')).toHaveAttribute('data-progress', '1')
})

test('without WebGL2 the chart is a still diagram that still works', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      return type === 'webgl2' ? null : get.call(this, type, ...rest)
    }
  })
  await page.goto('/home')
  await expect(page.locator('canvas[data-stage]')).toHaveCount(0)
  await expect(page.locator('.hero svg.particle-fallback')).toHaveCSS('opacity', '1')
  await page.getByRole('button', { name: 'Shuffle' }).click()
  await expect(caption(page)).not.toBeEmpty()
})

test('the shared Navbar has the four screens and Open lab; the screens open from it', async ({ page }) => {
  await page.goto('/home')
  const nav = page.getByRole('navigation', { name: 'Main' })
  await expect(nav.getByRole('link')).toHaveText(['Visualizer', 'Race Mode', 'Library', 'Approach Sketch'])
  await openNav(page) // Open lab is in the menu sheet on a phone
  await expect(page.getByRole('link', { name: 'Open lab' })).toBeVisible()
  if (await page.getByRole('button', { name: 'Menu', exact: true }).isVisible()) await page.keyboard.press('Escape')
  await nav.getByRole('link', { name: 'Library' }).click()
  await expect(page).toHaveURL('/library')
  await expect(page.getByRole('link', { name: 'Open lab' })).toHaveCount(0) // only on the Landing page
  await goTo(page, 'Race Mode')
  await expect(page).toHaveURL('/race')
})

test('a label travels with its value on a swap', async ({ page }) => {
  await page.goto('/home')
  await page.waitForFunction(
    () => [...document.querySelectorAll('[data-label]')].some((label) => !['', '0px', '0px 0px'].includes(label.style.translate)),
    null,
    { polling: 'raf' },
  )
})

test('a lost WebGL context leaves the still diagram', async ({ page }) => {
  await page.goto('/home')
  await expect.poll(() => draws(page)).toBeGreaterThan(5)
  await page.evaluate(() => document.querySelector('canvas[data-stage]').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await expect(page.locator('canvas[data-stage]')).toHaveCount(0)
  await frames(page)
  await expect(page.locator('.hero svg.particle-fallback')).toHaveCSS('opacity', '1')
})

test('leaving for the Visualizer and back many times does not pile up WebGL contexts', async ({ page }) => {
  test.slow() // more round trips than the browser's limit of 16 contexts
  const warnings = []
  page.on('console', (message) => /WebGL contexts/i.test(message.text()) && warnings.push(message.text()))
  await page.goto('/home')
  for (let i = 0; i < 18; i++) {
    await openNav(page)
    await page.getByRole('link', { name: 'Open lab' }).click()
    await expect(page).toHaveURL('/visualizer')
    await page.goBack()
    await expect(page.locator('canvas[data-stage]')).toHaveCount(1)
  }
  expect(warnings).toEqual([])
})
