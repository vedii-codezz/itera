import { expect, test } from '@playwright/test'
import { presets } from '../src/data/presets.js'
import { buildRun } from '../src/engine/buildRun.js'
import { algorithms } from '../src/engine/registry.js'

// Every algorithm added after the first six: it runs, steps both ways and the pseudocode follows.
const FIRST = ['bubble', 'insertion', 'merge', 'quick', 'binary-search', 'kadane']

for (const entry of algorithms.filter((a) => !FIRST.includes(a.id))) {
  test(`${entry.name} steps forward and back with its pseudocode`, async ({ page }) => {
    const { snapshots } = buildRun(entry.run(presets[0].values))
    const current = page.locator('[aria-current="step"] code')
    const line = (i) => entry.pseudocode[snapshots[i].line].trim()

    await page.goto(`/library/${entry.id}`)
    await page.getByRole('button', { name: 'Open in Visualizer' }).click()
    await expect(page.getByRole('combobox', { name: 'Algorithm' })).toHaveValue(entry.id)
    await expect(current).toHaveText(line(0))
    for (const i of [1, 2]) {
      await page.getByRole('button', { name: 'Step forward' }).click()
      await expect(current).toHaveText(line(i))
      await expect(page.getByText(snapshots[i].explanation)).toBeVisible()
    }
    await page.getByRole('button', { name: 'Step back' }).click()
    await expect(current).toHaveText(line(1))
  })
}
