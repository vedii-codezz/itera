import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { openNav } from './helpers.js'
import { presets } from '../src/data/presets.js'
import { buildRun } from '../src/engine/buildRun.js'
import { algorithms } from '../src/engine/registry.js'

for (const id of ['bubble', 'binary-search', 'kadane']) {
  const entry = algorithms.find((a) => a.id === id)
  // The same run the page builds from its default preset.
  const { snapshots } = buildRun(entry.run(presets[0].values, entry.needsTarget ? presets[0].target : undefined))

  test(`${entry.name}: play, step, change speed and follow the pseudocode`, async ({ page }) => {
    await page.goto('/visualizer')
    await page.getByRole('button', { name: 'Bubble Sort' }).click()
    await page.getByRole('dialog').getByRole('button', { name: entry.name, exact: true }).click()
    const seek = page.getByRole('slider', { name: 'Timeline' })
    const metrics = page.getByRole('region', { name: 'Metrics' })
    const code = page.getByRole('region', { name: 'Pseudocode' })

    // The highlighted line and the metrics are the ones of the step shown.
    async function expectStep(index) {
      await expect(seek).toHaveAttribute('aria-valuetext', `Step ${index + 1} of ${snapshots.length}`)
      await expect(code.locator('[aria-current="step"] code')).toHaveText(entry.pseudocode[snapshots[index].line], {
        useInnerText: false,
      })
      const counted = id === 'binary-search' ? 'Probes' : id === 'kadane' ? 'Best sum' : 'Comparisons'
      const key = id === 'kadane' ? 'bestSum' : 'comparisons'
      const value = metrics.locator(`div:has(> dt:text-is("${counted}")) > dd`)
      await expect(value).toHaveText(String(snapshots[index].metrics[key]))
    }

    await page.getByRole('button', { name: 'Play', exact: true }).click()
    await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThanOrEqual(2)
    await page.getByRole('button', { name: 'Pause', exact: true }).click()
    await expectStep(Number(await seek.inputValue()))

    await page.getByRole('button', { name: 'Reset' }).click()
    const last = Math.min(8, snapshots.length - 1)
    for (let i = 1; i <= last; i++) {
      await page.getByRole('button', { name: 'Next' }).click()
      await expectStep(i)
    }
    await page.getByRole('button', { name: 'Back' }).click()
    await expectStep(last - 1)

    await page.getByRole('combobox', { name: 'Speed' }).selectOption('4')
    await page.getByRole('button', { name: 'Play', exact: true }).click()
    await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThanOrEqual(last) // the step back left it at last - 1
  })
}

// The guide's three sizes, and the desktop one at 200% zoom (half as many CSS pixels). One project is enough.
for (const [name, width, height] of [['360x800', 360, 800], ['800x360', 800, 360], ['1280x815', 1280, 815], ['200% zoom', 640, 408]]) {
  test(`the Visualizer at ${name}: 18 values, no sideways scroll, axe clean`, async ({ page, viewport }) => {
    test.skip(viewport.width < 640)
    await page.setViewportSize({ width, height })
    await page.goto('/visualizer/heap-sort')
    await openNav(page)
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Visualizer' })).toHaveAttribute('aria-current', 'page')
    await page.keyboard.press('Escape') // a phone's menu sheet
    await page.getByRole('button', { name: 'Edit input' }).click()
    await page.getByRole('textbox', { name: /^Values/ }).fill(Array.from({ length: 18 }, (_, i) => (i % 2 ? -99 + i : 99 - i)).join(' '))
    await page.getByRole('button', { name: 'Visualize' }).click()
    await expect(page.locator('[data-bar]')).toHaveCount(18)
    await page.getByRole('button', { name: 'Next' }).click()

    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(await overflow()).toBe(0)
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => v.id)).toEqual([])

    // The keyboard goes from the title to the actions beside it, then into the chart panel.
    await page.getByRole('button', { name: 'Heap Sort' }).focus()
    for (const next of ['Shuffle', 'Edit input', 'Full screen']) {
      await page.keyboard.press('Tab')
      await expect(page.getByRole('button', { name: next })).toBeFocused()
      await expect(page.getByRole('button', { name: next })).toHaveCSS('outline-style', 'solid')
    }
    await page.keyboard.press('Enter')
    await expect(page.getByRole('button', { name: 'Exit full screen' })).toBeVisible()
    expect(await overflow()).toBe(0)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('button', { name: 'Full screen' })).toBeVisible()
  })
}

test('seeking back in the middle of a swap leaves every bar in its place', async ({ page }) => {
  await page.goto('/visualizer/bubble')
  const places = () => page.locator('[data-bar] rect:first-of-type').evaluateAll((all) => all.map((r) => r.getBoundingClientRect().x))
  const before = await places()
  await page.getByRole('button', { name: 'Next' }).click() // a swap: the two bars start in each other's places
  await page.getByRole('button', { name: 'Back' }).click()
  expect(await places()).toEqual(before)
})

test('an unknown algorithm in the address is not found', async ({ page }) => {
  await page.goto('/visualizer/nope')
  await expect(page.getByRole('heading', { name: 'Algorithm not found' })).toBeVisible()
})

for (const reducedMotion of ['reduce', 'no-preference']) {
  test(`a swap counts the same and ${reducedMotion === 'reduce' ? 'is instant' : 'slides'} (${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await page.goto('/visualizer/bubble')
    const places = () => page.locator('[data-bar] rect:first-of-type').evaluateAll((all) => all.slice(0, 2).map((r) => Math.round(r.getBoundingClientRect().x)))
    const [first, second] = await places()
    // Where the two bars are on the first frame after the click.
    const after = await page.evaluate(
      () =>
        new Promise((done) => {
          ;[...document.querySelectorAll('button')].find((b) => b.textContent === 'Next').click()
          requestAnimationFrame(() =>
            done([...document.querySelectorAll('[data-bar] rect:first-of-type')].slice(0, 2).map((r) => Math.round(r.getBoundingClientRect().x))),
          )
        }),
    )
    const metrics = page.getByRole('region', { name: 'Metrics' })
    await expect(metrics.locator('div:has(> dt:text-is("Comparisons")) > dd')).toHaveText('1')
    await expect(metrics.locator('div:has(> dt:text-is("Writes")) > dd')).toHaveText('2')
    if (reducedMotion === 'reduce') {
      expect(after).toEqual([first, second])
      await expect(page.getByRole('img', { name: /^Array values/ })).toHaveAttribute('data-motion', 'off')
    } else {
      // The control: the probe can see a slide. Both bars are still on their way.
      expect(after).not.toEqual([first, second])
    }
  })
}
