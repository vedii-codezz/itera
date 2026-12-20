import { expect, test } from '@playwright/test'
import { presets } from '../src/data/presets.js'
import { createRaceSession, winners } from '../src/engine/raceSession.js'

const names = { bubble: 'Bubble Sort', insertion: 'Insertion Sort', merge: 'Merge Sort', quick: 'Quick Sort' }
const box = (page, name) => page.getByRole('checkbox', { name })
const lane = (page, name) => page.getByRole('region', { name })

test.beforeEach(({ page }) => page.goto('/race'))

test('takes two to four sorts, and no other algorithm', async ({ page }) => {
  await expect(page.getByRole('checkbox')).toHaveCount(7)
  await expect(box(page, 'Binary Search')).toHaveCount(0)
  await expect(box(page, 'Kadane')).toHaveCount(0)
  await box(page, 'Insertion Sort').check()
  for (const name of Object.values(names)) await expect(lane(page, name)).toBeVisible()
  await box(page, 'Bubble Sort').uncheck()
  await box(page, 'Insertion Sort').uncheck()
  await expect(box(page, 'Merge Sort')).toBeDisabled()
  await expect(box(page, 'Quick Sort')).toBeDisabled()
})

test('lanes run in step and the winner shows at the end', async ({ page }) => {
  const ids = ['bubble', 'merge', 'quick']
  const session = createRaceSession(presets[0].values, ids)
  const seek = page.getByRole('slider', { name: 'Timeline' })

  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThanOrEqual(3)
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  const tick = Number(await seek.inputValue())
  for (const { algorithmId, run } of session.lanes) {
    await expect(lane(page, names[algorithmId])).toContainText(`${tick + 1} / ${run.length}`)
  }
  await expect(page.getByText(/^(Winner|Tie):/)).toHaveCount(0)

  await seek.press('End')
  const won = winners(session, session.timeline.length - 1)
  await expect(page.getByText(/^(Winner|Tie):/)).toContainText(won.map((id) => names[id]).join(' and '))
  for (const id of ids) {
    await expect(lane(page, names[id]).getByText('Fewest steps')).toHaveCount(won.includes(id) ? 1 : 0)
    await expect(lane(page, names[id]).getByText(/^Finished in/)).toBeVisible()
  }
})
