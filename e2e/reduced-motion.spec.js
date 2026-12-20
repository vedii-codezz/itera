import { expect, test } from '@playwright/test'
import { countDraws, draws, expectMoving, expectStill, frames } from './helpers.js'

test.beforeEach(({ page }) => countDraws(page))

// Each "still" check has a control without reduced motion, which shows that the probe can see movement.
for (const reducedMotion of ['reduce', 'no-preference']) {
  const still = reducedMotion === 'reduce'
  const check = still ? expectStill : expectMoving

  test.describe(`motion preference: ${reducedMotion}`, () => {
    test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion }))

    test('Splash page', async ({ page }) => {
      await page.goto('/')
      await expect(page.locator('canvas:not([data-orb])')).toBeAttached()
      // The heading stays hidden only while the particles stand in for it.
      await expect(page.getByRole('heading', { name: 'Itera' })).toHaveClass('sr-only')
      await check(page)
    })

    test('Landing page', async ({ page }) => {
      await page.goto('/home')
      await check(page)
      const pause = page.getByRole('button', { name: 'Pause background animation' })
      await expect(pause).toHaveCount(still ? 0 : 1)
    })

    test(`Approach Sketch ${still ? 'jumps' : 'travels'} between steps`, async ({ page }) => {
      await page.goto('/sketch')
      await expectStill(page) // at rest before the step, whatever the preference
      const before = await draws(page)
      await page.getByRole('button', { name: 'Next' }).click()
      await expect(page.getByText('Step 2 /')).toBeVisible()
      await expect.poll(() => draws(page)).toBeGreaterThan(before)
      await frames(page, 60) // longer than the 500 ms tween
      if (still) expect(await draws(page)).toBe(before + 1)
      else expect(await draws(page)).toBeGreaterThan(before + 5)
    })
  })
}
