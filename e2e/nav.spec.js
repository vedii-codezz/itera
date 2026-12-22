import { expect, test } from '@playwright/test'
import { frames, goTo, openNav } from './helpers.js'

const nav = (page) => page.getByRole('navigation', { name: 'Main' })
const phone = (page) => page.viewportSize().width < 768
const menu = (page) => page.getByRole('button', { name: 'Menu', exact: true })
const sheet = (page) => page.locator('#nav-sheet')

test('exactly the current page is marked, or none', async ({ page }) => {
  for (const [path, name] of [
    ['/nope', null],
    ['/visualizer', 'Visualizer'],
    ['/input', null],
    ['/race', 'Race Mode'],
    ['/sketch', 'Approach Sketch'],
    ['/library', 'Library'],
    ['/library/bubble', 'Library'],
    ['/home', null],
  ]) {
    await page.goto(path)
    await expect(nav(page).locator('a')).toHaveCount(4)
    await expect(nav(page).locator('[aria-current="page"]')).toHaveText(name ? [name] : [])
  }
})

test('the links change screen without reloading, by mouse and by keyboard', async ({ page }) => {
  await page.goto('/sketch')
  await page.evaluate(() => (window.__same = true))
  for (const [name, path] of [
    ['Visualizer', '/visualizer'],
    ['Race Mode', '/race'],
    ['Library', '/library'],
  ]) {
    await goTo(page, name)
    await expect(page).toHaveURL(path)
    await expect(nav(page).locator(`a[href="${path}"]`)).toHaveAttribute('aria-current', 'page')
  }
  await nav(page).getByRole('link', { name: 'Visualizer' }).focus()
  await page.keyboard.press('Tab')
  await expect(nav(page).getByRole('link', { name: 'Race Mode' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/race')
  expect(await page.evaluate(() => window.__same)).toBe(true)
})

test('the arrow keys, Home and End move between the screens without stepping the playback', async ({ page }) => {
  await page.goto('/visualizer')
  const link = (name) => nav(page).getByRole('link', { name })
  await link('Visualizer').focus()
  await page.keyboard.press('ArrowRight')
  await expect(link('Race Mode')).toBeFocused()
  await page.keyboard.press('End')
  await expect(link('Approach Sketch')).toBeFocused()
  await page.keyboard.press('ArrowRight') // wraps round
  await expect(link('Visualizer')).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(link('Approach Sketch')).toBeFocused()
  await page.keyboard.press('Home')
  await expect(link('Visualizer')).toBeFocused()
  await expect(page.locator('[data-position]')).toContainText('1 /') // ArrowRight did not step the Visualizer
})

test('the controls are at least 44px tall and nothing overflows', async ({ page }) => {
  await page.goto('/visualizer')
  await openNav(page)
  const controls = page.locator('header, #nav-sheet').locator('a:visible, button:visible')
  expect(await controls.count()).toBeGreaterThan(2)
  for (const control of await controls.all()) {
    expect((await control.boundingBox()).height).toBeGreaterThanOrEqual(44)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})

test('the bar floats, stays on screen, and shrinks after 24px of scroll', async ({ page }) => {
  await page.goto('/home')
  const bar = page.locator('header > div')
  const at = async () => ({ top: (await bar.boundingBox()).y, height: (await bar.boundingBox()).height })
  const first = await at()
  expect(first.top).toBeGreaterThan(0) // detached from the top edge
  expect(await nav(page).locator('.liquid-glass').evaluate((el) => getComputedStyle(el).borderRadius)).not.toBe('0px')
  await page.mouse.wheel(0, 20)
  await frames(page, 4)
  await expect(bar).not.toHaveAttribute('data-scrolled')
  await page.mouse.wheel(0, 600)
  await expect(bar).toHaveAttribute('data-scrolled', 'true')
  await expect.poll(async () => (await at()).height).toBeLessThan(first.height)
  await expect.poll(async () => (await at()).top).toBeLessThan(first.top)
  expect((await bar.boundingBox()).y).toBeGreaterThanOrEqual(0) // still on screen: sticky
  await page.mouse.wheel(0, -2000)
  await expect(bar).not.toHaveAttribute('data-scrolled')
})

const contour = (page) => nav(page).locator('svg path.stroke-primary')

for (const reducedMotion of ['no-preference', 'reduce']) {
  test(`the contour ${reducedMotion === 'reduce' ? 'jumps' : 'slides'} to the new page (motion: ${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await page.goto('/visualizer')
    await expect(contour(page)).toHaveCount(1)
    // The bump's left edge in every frame after the click.
    await page.evaluate(() => {
      window.__xs = []
      const sample = () => {
        const el = document.querySelector('nav svg path.stroke-primary')
        if (el) window.__xs.push(Math.round(el.getBoundingClientRect().x))
        window.__raf = requestAnimationFrame(sample)
      }
      sample()
    })
    await goTo(page, 'Library')
    await expect(page).toHaveURL('/library')
    await frames(page, 40)
    const xs = await page.evaluate(() => (cancelAnimationFrame(window.__raf), new Set(window.__xs).size))
    // From one place to another: a jump is the old place and the new (a scrollbar appearing can shift the bar
    // once more), a slide is a position in nearly every frame.
    if (reducedMotion === 'reduce') expect(xs).toBeLessThanOrEqual(3)
    else expect(xs).toBeGreaterThan(3)
    // At rest it is centred on the link.
    const link = await nav(page).getByRole('link', { name: 'Library' }).boundingBox()
    const box = await contour(page).boundingBox()
    expect(Math.abs(box.x + box.width / 2 - (link.x + link.width / 2))).toBeLessThan(2)
  })
}

test('the contour is hidden where no screen is current (the Landing page)', async ({ page }) => {
  await page.goto('/home')
  await expect(contour(page)).toHaveCSS('opacity', '0')
  await page.goto('/race')
  await expect(contour(page)).toHaveCSS('opacity', '1')
})

test.describe('the phone menu', () => {
  test.beforeEach(({ page }) => test.skip(!phone(page), 'a phone has the menu button'))

  test('opens a sheet that keeps focus inside, locks scrolling, and closes on Esc', async ({ page }) => {
    await page.goto('/home')
    await expect(nav(page).getByRole('link')).toHaveCount(4) // the screens stay in the bar; the menu holds the rest
    await menu(page).click()
    await expect(sheet(page)).toBeVisible()
    await expect(menu(page)).toHaveAttribute('aria-expanded', 'true')
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden')
    // Tab never reaches the page behind the sheet (it may leave to the browser's own controls, which is body).
    for (let i = 0; i < 14; i++) {
      await page.keyboard.press('Tab')
      expect(await page.evaluate(() => document.activeElement === document.body || Boolean(document.activeElement.closest('#nav-sheet')))).toBe(true)
    }
    // The page behind does not scroll.
    await page.mouse.wheel(0, 600)
    await frames(page, 4)
    expect(await page.evaluate(() => scrollY)).toBe(0)
    await page.keyboard.press('Escape')
    await expect(sheet(page)).toHaveCount(0)
    await expect(menu(page)).toBeFocused()
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('')
    await page.mouse.wheel(0, 600)
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)
  })

  test('has big tap targets, and Open lab closes it and changes screen', async ({ page }) => {
    await page.goto('/home')
    await menu(page).click()
    for (const control of await sheet(page).locator('a:visible, button:visible').all()) {
      expect((await control.boundingBox()).height).toBeGreaterThanOrEqual(44)
    }
    await sheet(page).getByRole('link', { name: 'Open lab' }).click()
    await expect(page).toHaveURL('/visualizer')
    await expect(sheet(page)).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('')
  })

  test('Keys opens from the sheet', async ({ page }) => {
    await page.goto('/visualizer')
    await menu(page).click()
    await sheet(page).getByRole('button', { name: 'Keys' }).click()
    await expect(page.getByRole('dialog', { name: 'Keys' })).toBeVisible()
    await expect(sheet(page)).toHaveCount(0)
  })
})

test('leaving and returning many times does not pile up WebGL contexts', async ({ page }) => {
  test.slow() // more round trips than the browser's limit of 16 contexts
  const warnings = []
  page.on('console', (message) => /WebGL contexts/i.test(message.text()) && warnings.push(message.text()))
  await page.goto('/')
  for (let i = 0; i < 20; i++) {
    await page.getByRole('link', { name: 'Enter' }).click()
    await expect(page).toHaveURL('/home')
    await expect(page.locator('canvas[data-stage]')).toHaveCount(1)
    await page.goBack()
    await expect(page.locator('canvas[data-orb]')).toHaveCount(1)
  }
  expect(warnings).toEqual([])
})
