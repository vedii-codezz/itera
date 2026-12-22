import { expect } from '@playwright/test'

/** On a phone, Keys and Settings are behind the menu button: opens the sheet. On a wider screen they are in the bar. */
export async function openNav(page) {
  const menu = page.getByRole('button', { name: 'Menu', exact: true })
  if (await menu.isVisible()) await menu.click()
}

/** Follows a top bar link. The four screens are in the glass bar at every width. */
export async function goTo(page, name) {
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name }).click()
}

/**
 * Counts WebGL draw calls, so that a test can tell a still drawing from a moving one. The orb is left out: it
 * would hide a stall in the drawing under test.
 */
export const countDraws = (page) =>
  page.addInitScript(() => {
    window.__draws = 0
    const draw = WebGL2RenderingContext.prototype.drawArrays
    WebGL2RenderingContext.prototype.drawArrays = function (...args) {
      if (args[0] === this.POINTS && !this.canvas.hasAttribute('data-orb')) window.__draws++ // particles only, not the gradient
      return draw.apply(this, args)
    }
  })

export const draws = (page) => page.evaluate(() => window.__draws)

/** Lets the browser render `count` frames: the window in which something could move. */
export const frames = (page, count = 20) =>
  page.evaluate(
    (count) =>
      new Promise((done) => {
        const next = (left) => (left ? requestAnimationFrame(() => next(left - 1)) : done())
        next(count)
      }),
    count,
  )

/** Draws at least once, then stays as it is. */
export async function expectStill(page) {
  await expect.poll(() => draws(page)).toBeGreaterThan(0)
  await frames(page)
  const before = await draws(page)
  await frames(page)
  expect(await draws(page)).toBe(before)
}

/** Keeps drawing. The control for `expectStill`. */
export async function expectMoving(page) {
  await expect.poll(() => draws(page)).toBeGreaterThan(0)
  const before = await draws(page)
  await expect.poll(() => draws(page)).toBeGreaterThan(before + 5)
}

/** Makes the software renderer of the tests pass for a graphics card. */
export const pretendGpu = (page) =>
  page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    const get = gl.getParameter
    gl.getParameter = function (name) {
      return name === 0x9246 ? 'A graphics card' : get.call(this, name) // UNMASKED_RENDERER_WEBGL
    }
  })
