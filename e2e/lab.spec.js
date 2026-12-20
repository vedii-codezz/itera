import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// The inner screens' shared parts, at the Redesign Guide's sizes.
const SIZES = [
  [360, 800],
  [800, 360],
  [1280, 815],
]
const position = (page) => page.locator('[data-position]')
const severe = async (page) => {
  const { violations } = await new AxeBuilder({ page }).analyze()
  return violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => v.id)
}
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)

// These set their own sizes, so one project is enough.
test.beforeEach(({ viewport }) => test.skip(viewport.width < 640))

for (const [width, height] of SIZES) {
  test(`at ${width}x${height} the header is reached by Tab in order, with visible focus`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/visualizer')
    const header = page.locator('header')
    const controls = header.locator('a, button')
    await expect(controls).toHaveCount(7)
    const names = []
    await page.keyboard.press('Tab') // the skip link
    for (let i = 0; i < 7; i++) {
      await page.keyboard.press('Tab')
      const focused = page.locator(':focus')
      await expect(focused).toHaveCSS('outline-style', 'solid')
      names.push((await focused.textContent()).trim())
    }
    const links = ['Visualizer', 'Race Mode', 'Library', 'Approach Sketch']
    // Below 940px the links are the second row.
    expect(names).toEqual(width > 940 ? ['Itera', ...links, 'Keys', 'Settings'] : ['Itera', 'Keys', 'Settings', ...links])
    expect(await overflow(page)).toBeLessThanOrEqual(0)
    // One row of links: it scrolls sideways inside itself rather than wrapping.
    const rows = await header.locator('nav a').evaluateAll((links) => new Set(links.map((a) => a.offsetTop)).size)
    expect(rows).toBe(1)
    if (width > 940) expect((await header.boundingBox()).height).toBeGreaterThanOrEqual(76)
    expect(await severe(page)).toEqual([])
  })
}

test('the screens take the guide’s colours and fonts; the Landing page keeps its own', async ({ page }) => {
  await page.goto('/visualizer')
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(10, 12, 13)')
  await expect(page.locator('[data-position]')).toHaveCSS('font-family', /DM Mono/)
  // The nav reads its colour once, so it has to be there from the first render.
  await page.goto('/sketch')
  await expect(page.locator('.gooey-nav__fallback, .gooey-nav canvas').first()).toBeAttached()
  await page.goto('/home')
  await expect(page.locator('html')).not.toHaveAttribute('data-lab')
})

test('keys open and close the input dialog, and a bad draft is kept', async ({ page }) => {
  await page.goto('/visualizer')
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(position(page)).toContainText('2 /')
  await page.keyboard.press('e')
  const dialog = page.getByRole('dialog', { name: 'Edit input' })
  await expect(dialog).toBeVisible()
  expect(await severe(page)).toEqual([])
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(position(page)).toContainText('2 /') // nothing changed

  await page.getByRole('button', { name: 'Edit input' }).click()
  const values = dialog.getByRole('textbox', { name: /^Values/ })
  await values.fill('9, 4.5, 2')
  await dialog.getByRole('button', { name: 'Visualize' }).click()
  await expect(dialog.getByRole('alert').filter({ hasText: 'not a whole number' })).toBeVisible()
  await expect(values).toHaveValue('9, 4.5, 2')
  await values.fill('9, 4, 2')
  await dialog.getByRole('button', { name: 'Visualize' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(position(page)).toContainText('1 /')
  await expect(page.getByRole('img', { name: 'Array values: 9, 4, 2' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible()
})

test('the Keys list opens from the header and gives focus back', async ({ page }) => {
  await page.goto('/visualizer')
  const keys = page.getByRole('button', { name: 'Keys' })
  await keys.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog', { name: 'Keys' })).toContainText('Reset playback')
  await page.keyboard.press('Escape')
  await expect(keys).toBeFocused()
})

test('settings are kept: solid bars, no values, reduced motion', async ({ page }) => {
  await page.goto('/visualizer')
  await page.getByRole('button', { name: 'Settings' }).click()
  for (const name of ['Solid bars', 'Show bar values', 'Reduce motion']) await page.getByRole('checkbox', { name }).click()
  await page.reload()
  await expect(page.locator('[data-bar]').first()).toBeVisible()
  await expect(page.locator('main canvas')).toHaveCount(0)
  await expect(page.locator('[data-bar] text')).toHaveCount(0)
  await expect(page.locator('main svg[data-motion="off"]')).toBeVisible()
})

test('leaving a playing screen for the Library stops its timer', async ({ page }) => {
  // Counts the step timers that are waiting: 710ms at 1x.
  await page.addInitScript(() => {
    window.__steps = new Set()
    const set = window.setTimeout
    const clear = window.clearTimeout
    window.setTimeout = (fn, ms, ...rest) => {
      const id = set(() => {
        window.__steps.delete(id)
        fn(...rest)
      }, ms)
      if (ms === 710) window.__steps.add(id)
      return id
    }
    window.clearTimeout = (id) => {
      window.__steps.delete(id)
      clear(id)
    }
  })
  const waiting = () => page.evaluate(() => window.__steps.size)
  await page.goto('/visualizer')
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect.poll(waiting).toBe(1)
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Library' }).click()
  await expect(page).toHaveURL('/library')
  // Sooner than a step: a timer left behind would still be there.
  await expect.poll(waiting, { timeout: 500 }).toBe(0)
})

test('on a phone the current link is scrolled into view', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/sketch')
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Approach Sketch' })).toBeInViewport({ ratio: 1 })
})
