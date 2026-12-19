import { expect, test } from '@playwright/test'
import { presets } from '../src/data/presets.js'
import { buildRun } from '../src/engine/buildRun.js'
import { algorithms } from '../src/engine/registry.js'

for (const id of ['bubble', 'binary-search', 'kadane']) {
  const entry = algorithms.find((a) => a.id === id)
  // The same run the page builds from its default preset.
  const { snapshots } = buildRun(entry.run(presets[0].values, entry.needsTarget ? presets[0].target : undefined))

  test(`${entry.name}: play, step, change speed and follow the pseudocode`, async ({ page }) => {
    await page.goto('/visualizer')
    await page.getByRole('combobox', { name: 'Algorithm' }).selectOption(id)
    const seek = page.getByRole('slider', { name: 'Seek' })
    const metrics = page.getByRole('region', { name: 'Metrics' })
    const code = page.getByRole('region', { name: 'Pseudocode' })

    // The highlighted line and the metrics are the ones of the step shown.
    async function expectStep(index) {
      await expect(seek).toHaveAttribute('aria-valuetext', `Step ${index + 1} / ${snapshots.length}`)
      await expect(code.locator('[aria-current="step"] code')).toHaveText(entry.pseudocode[snapshots[index].line], {
        useInnerText: false,
      })
      const comparisons = metrics.locator('div:has(> dt:text-is("Comparisons")) > dd')
      await expect(comparisons).toHaveText(String(snapshots[index].metrics.comparisons))
    }

    await page.getByRole('button', { name: 'Play', exact: true }).click()
    await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThanOrEqual(2)
    await page.getByRole('button', { name: 'Pause', exact: true }).click()
    await expectStep(Number(await seek.inputValue()))

    await page.getByRole('button', { name: 'Restart' }).click()
    const last = Math.min(8, snapshots.length - 1)
    for (let i = 1; i <= last; i++) {
      await page.getByRole('button', { name: 'Step forward' }).click()
      await expectStep(i)
    }
    await page.getByRole('button', { name: 'Step back' }).click()
    await expectStep(last - 1)

    await page.getByRole('group', { name: 'Speed' }).getByText('4x').click()
    await expect(page.getByRole('radio', { name: '4x' })).toBeChecked()
    await page.getByRole('button', { name: 'Play', exact: true }).click()
    await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThanOrEqual(last) // the step back left it at last - 1
  })
}
