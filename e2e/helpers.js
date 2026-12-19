import { expect } from '@playwright/test'

/** Follows a top bar link. On narrow screens the links are behind the Menu button. */
export async function goTo(page, name) {
  const menu = page.getByRole('button', { name: 'Menu' })
  if (await menu.isVisible()) await menu.click()
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name }).click()
}

/** Counts WebGL draw calls, so that a test can tell a still drawing from a moving one. */
export const countDraws = (page) =>
  page.addInitScript(() => {
    window.__draws = 0
    const draw = WebGL2RenderingContext.prototype.drawArrays
    WebGL2RenderingContext.prototype.drawArrays = function (...args) {
      if (args[0] === this.POINTS) window.__draws++ // particles only, not the gradient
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
