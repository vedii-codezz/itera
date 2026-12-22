import { expect, test } from '@playwright/test'
import { presets } from '../src/data/presets.js'
import { buildRun } from '../src/engine/buildRun.js'
import { codeLineFor } from '../src/engine/codeLine.js'
import { algorithms } from '../src/engine/registry.js'

const entry = algorithms.find((a) => a.id === 'bubble')
// The same run the page builds from its default preset.
const { snapshots } = buildRun(entry.run(presets[0].values))
const markedLine = (language, step) => {
  const sample = entry.code[language]
  return sample.source.split('\n')[codeLineFor(sample, snapshots[step].line)]
}

test('the Code tab switches language, and the marked line follows playback', async ({ page }) => {
  await page.goto('/visualizer')
  await page.getByRole('tab', { name: 'Code', exact: true }).click()
  const code = page.getByRole('region', { name: 'Code', exact: true })
  const marked = code.locator('li[aria-current="step"] code')
  const cpp = code.getByRole('tab', { name: 'C++', exact: true })
  const python = code.getByRole('tab', { name: 'Python', exact: true })

  await expect(cpp).toHaveAttribute('aria-selected', 'true')
  await expect(code.locator('code').first()).toHaveText('void bubbleSort(std::vector<int>& a) {')

  // The marked line is the mapped line of the step shown, after each Next.
  for (let step = 0; step < 6; step++) {
    await expect(marked).toHaveText(markedLine('cpp', step))
    await page.getByRole('button', { name: 'Next', exact: true }).click()
  }

  // Another language shows other code, with the same step marked in it.
  await python.click()
  await expect(python).toHaveAttribute('aria-selected', 'true')
  await expect(code.locator('code').first()).toHaveText('def bubble_sort(a):')
  await expect(marked).toHaveText(markedLine('python', 6))
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(marked).toHaveText(markedLine('python', 7))

  // Stepping back moves the mark back too.
  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await expect(marked).toHaveText(markedLine('python', 6))
})

test('the language is remembered, and long lines scroll instead of wrapping', async ({ page }) => {
  await page.goto('/visualizer')
  await page.getByRole('tab', { name: 'Code', exact: true }).click()
  await page.getByRole('region', { name: 'Code', exact: true }).getByRole('tab', { name: 'Java', exact: true }).click()

  await page.reload()
  await page.getByRole('tab', { name: 'Code', exact: true }).click()
  const code = page.getByRole('region', { name: 'Code', exact: true })
  await expect(code.getByRole('tab', { name: 'Java', exact: true })).toHaveAttribute('aria-selected', 'true')
  await expect(code.locator('code').first()).toHaveText('static void bubbleSort(int[] a) {')
  await expect(code.locator('code').first()).toHaveCSS('white-space', 'pre')
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', await page.evaluate(() => document.documentElement.clientWidth))
})

test('an algorithm without real code has no Code tab', async ({ page }) => {
  await page.goto('/visualizer/selection')
  await expect(page.getByRole('tab', { name: 'Pseudocode' })).toBeVisible()
  await expect(page.getByRole('tab', { name: 'Code', exact: true })).toHaveCount(0)
})
