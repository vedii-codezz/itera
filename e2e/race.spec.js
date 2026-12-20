import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { presets } from '../src/data/presets.js'
import { createRaceSession, fewest } from '../src/engine/raceSession.js'

const names = { bubble: 'Bubble Sort', merge: 'Merge Sort', quick: 'Quick Sort' }
const lane = (page, name) => page.getByRole('region', { name })

test.beforeEach(({ page }) => page.goto('/race'))

test('takes two or three sorts, and says why otherwise', async ({ page }) => {
  await page.getByRole('button', { name: 'Choose algorithms' }).click()
  await expect(page.getByRole('checkbox')).toHaveCount(6)
  await page.getByRole('checkbox', { name: 'Heap Sort' }).check()
  await page.getByRole('button', { name: 'Apply' }).click()
  await expect(page.getByRole('alert')).toHaveText('Choose 2 or 3 algorithms: 4 chosen.')
  await page.getByRole('checkbox', { name: 'Bubble Sort' }).uncheck()
  await page.getByRole('button', { name: 'Apply' }).click()
  await expect(lane(page, 'Heap Sort')).toBeVisible()
  await expect(lane(page, 'Bubble Sort')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Choose algorithms' })).toBeFocused()
})

test('lanes run in step, freeze when finished and report the ties at the end', async ({ page }) => {
  const ids = ['bubble', 'merge', 'quick']
  const session = createRaceSession(presets[0].values, ids)
  const seek = page.getByRole('slider', { name: 'Timeline' })
  const steps = (id) => lane(page, names[id]).locator('div:has(> dt:text-is("Steps")) > dd')

  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThanOrEqual(3)
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  const tick = Number(await seek.inputValue())
  for (const id of ids) await expect(steps(id)).toHaveText(String(tick + 1))
  await expect(page.locator('[data-finished]')).toHaveCount(0)

  await seek.press('End')
  const best = fewest(session, session.timeline.length - 1)
  const result = page.locator('[data-result]')
  for (const id of best.comparisons.ids) await expect(result).toContainText(names[id])
  await expect(result).toContainText(`Fewest writes`)
  await expect(page.locator('[data-finished]')).toHaveCount(3)
  for (const { algorithmId, run } of session.lanes) await expect(steps(algorithmId)).toHaveText(String(run.length))

  await page.getByRole('button', { name: 'Reset' }).click()
  await expect(page.locator('[data-finished]')).toHaveCount(0)
  await expect(result).toBeEmpty()
})

for (const [name, width, height] of [['360x800', 360, 800], ['800x360', 800, 360], ['1280x815', 1280, 815], ['200% zoom', 640, 408]]) {
  test(`Race Mode at ${name}: no sideways scroll, lanes level or stacked, axe clean`, async ({ page, viewport }) => {
    test.skip(viewport.width < 640)
    await page.setViewportSize({ width, height })
    await page.getByRole('slider', { name: 'Timeline' }).press('End')
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
    const tops = await page.locator('main section').evaluateAll((all) => all.map((s) => Math.round(s.getBoundingClientRect().top)))
    expect(new Set(tops).size).toBe(width > 720 ? 1 : 3)
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => v.id)).toEqual([])
    if (width <= 720) {
      // Scrolled to the end, the result is clear of the player, which stays at the foot.
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
      const result = await page.locator('[data-result]').boundingBox()
      const player = await page.getByRole('group', { name: 'Playback controls' }).boundingBox()
      expect(result.y + result.height).toBeLessThanOrEqual(player.y)
      await expect(page.getByRole('button', { name: 'Reset' })).toBeInViewport()
    }
  })
}
