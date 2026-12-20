import { expect, test } from '@playwright/test'

const STEPS = 30
const STEP_BUDGET_MS = 500 // a step lasts 150 ms at 4x
const LONG_TASK_MS = 200

test('three race lanes of 18 values stay responsive at 4x', async ({ page }, info) => {
  await page.goto('/input')
  await page.getByRole('textbox', { name: /^Values/ }).fill(Array.from({ length: 18 }, (_, i) => 18 - i).join(' '))
  await page.getByRole('button', { name: 'Visualize' }).click()
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Race Mode' }).click()
  await expect(page.locator('[data-bar]')).toHaveCount(54)
  await page.getByRole('combobox', { name: 'Speed' }).selectOption('4')
  await page.getByRole('slider', { name: 'Timeline' }).evaluate((seek) => {
    window.__steps = [performance.now()]
    window.__long = []
    new MutationObserver(() => window.__steps.push(performance.now())).observe(seek, { attributeFilter: ['aria-valuetext'] })
    new PerformanceObserver((list) => window.__long.push(...list.getEntries().map((e) => e.duration))).observe({ type: 'longtask' })
  })
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await page.waitForFunction((n) => window.__steps.length > n, STEPS)
  const { steps, long } = await page.evaluate(() => ({ steps: window.__steps, long: window.__long }))
  const slowest = Math.max(...steps.slice(1).map((time, i) => time - steps[i]))
  const longest = Math.max(0, ...long)
  console.log(`${info.project.name} race: slowest step ${Math.round(slowest)} ms, longest task ${Math.round(longest)} ms`)
  expect(slowest).toBeLessThan(STEP_BUDGET_MS)
  expect(longest).toBeLessThanOrEqual(LONG_TASK_MS)
})

test('stays responsive with 18 values at 4x', async ({ page }, info) => {
  await page.goto('/input')
  const values = Array.from({ length: 18 }, (_, i) => 18 - i)
  await page.getByRole('textbox', { name: /^Values/ }).fill(values.join(' '))
  await page.getByRole('button', { name: 'Visualize' }).click()
  await expect(page.locator('[data-bar]')).toHaveCount(18)
  await page.getByRole('combobox', { name: 'Speed' }).selectOption('4')

  // Record, in the page, when each step appears and every long task from here on.
  await page.getByRole('slider', { name: 'Timeline' }).evaluate((seek) => {
    window.__steps = [performance.now()]
    window.__long = []
    new MutationObserver(() => window.__steps.push(performance.now())).observe(seek, {
      attributeFilter: ['aria-valuetext'],
    })
    new PerformanceObserver((list) => window.__long.push(...list.getEntries().map((e) => e.duration))).observe({
      type: 'longtask',
    })
  })
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await page.waitForFunction((n) => window.__steps.length > n, STEPS)

  const { steps, long } = await page.evaluate(() => ({ steps: window.__steps, long: window.__long }))
  const slowest = Math.max(...steps.slice(1).map((time, i) => time - steps[i]))
  const longest = Math.max(0, ...long)
  const summary = `slowest step ${Math.round(slowest)} ms, longest task ${Math.round(longest)} ms`
  console.log(`${info.project.name}: ${summary}`)
  info.annotations.push({ type: 'performance', description: summary })
  expect(slowest).toBeLessThan(STEP_BUDGET_MS)
  expect(longest).toBeLessThanOrEqual(LONG_TASK_MS)
})
