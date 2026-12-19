import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { presets } from '../src/data/presets.js'
import { defaultInputs } from '../src/data/structureInputs.js'
import { buildRun } from '../src/engine/buildRun.js'
import { algorithms } from '../src/engine/registry.js'

// Every algorithm added after the first six: it runs, steps both ways and the pseudocode follows.
const FIRST = ['bubble', 'insertion', 'merge', 'quick', 'binary-search', 'kadane']

for (const entry of algorithms.filter((a) => !FIRST.includes(a.id))) {
  test(`${entry.name} steps forward and back with its pseudocode`, async ({ page }) => {
    const { snapshots } = buildRun(entry.run(entry.input ? defaultInputs[entry.input].value : presets[0].values))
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

// The largest input of each, at 4x: the same step budget as the 48 bars (performance.spec.js).
for (const entry of algorithms.filter((a) => a.input)) {
  test(`${entry.name} keeps up at 4x with its largest input`, async ({ page }, info) => {
    await page.goto(`/library/${entry.id}`)
    await page.getByRole('button', { name: 'Open in Visualizer' }).click()
    await page.getByRole('button', { name: 'Edit input' }).click()
    await page.getByRole('button', { name: 'Largest' }).click()
    await page.getByRole('button', { name: 'Visualize' }).click()
    await expect(page.locator('[data-particles]')).toBeVisible()
    await page.getByRole('group', { name: 'Speed' }).getByText('4x').click()

    await page.getByRole('slider', { name: 'Seek' }).evaluate((seek) => {
      window.__steps = [performance.now()]
      new MutationObserver(() => window.__steps.push(performance.now())).observe(seek, {
        attributeFilter: ['aria-valuetext'],
      })
    })
    await page.getByRole('button', { name: 'Play', exact: true }).click()
    const total = Number(await page.getByRole('slider', { name: 'Seek' }).getAttribute('max'))
    await page.waitForFunction((n) => window.__steps.length > n, Math.min(20, total))
    const steps = await page.evaluate(() => window.__steps)
    const slowest = Math.max(...steps.slice(1).map((time, i) => time - steps[i]))
    info.annotations.push({ type: 'performance', description: `slowest step ${Math.round(slowest)} ms` })
    expect(slowest).toBeLessThan(500)
  })
}

test('a bad operation is explained, and nothing changes', async ({ page }) => {
  await page.goto('/library/stack')
  await page.getByRole('button', { name: 'Open in Visualizer' }).click()
  await page.getByRole('button', { name: 'Edit input' }).click()
  await page.getByRole('textbox', { name: /^Operations/ }).fill('push 1, jump')
  await page.getByRole('button', { name: 'Visualize' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Operation 2' })).toBeVisible()
  await expect(page.getByText('Input: Push and pop')).toBeVisible()
})

// One of each kind of drawing.
for (const id of ['stack', 'singly-linked-list', 'hash-chaining', 'lcs', 'tree-traversals', 'dijkstra']) {
  test(`${id} in the Visualizer has no serious axe violations`, async ({ page }) => {
    await page.goto(`/library/${id}`)
    await page.getByRole('button', { name: 'Open in Visualizer' }).click()
    await page.getByRole('button', { name: 'Edit input' }).click()
    await page.getByRole('button', { name: 'Step forward' }).click()
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => v.id)).toEqual([])
  })
}

test('with reduced motion a structure is a still drawing', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/library/singly-linked-list')
  await page.getByRole('button', { name: 'Open in Visualizer' }).click()
  await expect(page.getByRole('img', { name: /^list:/ })).toHaveAttribute('data-motion', 'off')
  await expect(page.locator('main canvas')).toHaveCount(0)
})
