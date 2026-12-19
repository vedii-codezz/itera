import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// Each route with something that shows its screen is there.
for (const [path, ready] of [
  ['/', 'Enter'],
  ['/home', 'Open visualizer'],
  ['/visualizer', 'Step forward'],
  ['/input', 'Visualize'],
  ['/race', 'Edit input'],
  ['/library', 'Bubble Sort'],
  ['/library/bubble', 'Open in Visualizer'],
  ['/library/nope', 'Back to the Algorithm Library'],
  ['/sketch', 'Next'],
]) {
  test(`${path} has no serious or critical axe violations`, async ({ page }, info) => {
    await page.goto(path)
    const control = page.getByRole('button', { name: ready, exact: true }).or(page.getByRole('link', { name: ready, exact: true }))
    await expect(control.first()).toBeVisible()
    const { violations } = await new AxeBuilder({ page }).analyze()
    for (const v of violations) info.annotations.push({ type: `axe ${v.impact}`, description: v.id })
    const severe = violations.filter((v) => ['serious', 'critical'].includes(v.impact))
    expect(severe.map((v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([])
  })
}
