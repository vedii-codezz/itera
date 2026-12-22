import { expect, test } from '@playwright/test'
import { goTo } from './helpers.js'

// The guide's smallest width. This sets its own size, so one project is enough.
test.beforeEach(({ page, viewport }) => {
  test.skip(viewport.width < 640)
  return page.setViewportSize({ width: 360, height: 740 })
})

/**
 * What is wrong with the page as it stands at 360px: sideways scroll, anything past the right edge that is not
 * inside a scrolling box, and controls under 44px. Text links in a sentence, hidden helpers (the skip link, the
 * visually hidden radios) and a checkbox inside its label do not count.
 */
const problems = (page) =>
  page.evaluate(() => {
    const out = []
    const shown = (e) => {
      const r = e.getBoundingClientRect()
      const s = getComputedStyle(e)
      return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'
    }
    const scrolls = (e) => {
      for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) {
        if (getComputedStyle(a).overflowX !== 'visible') return true
      }
      return false
    }
    const label = (e) => (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 30)
    if (document.documentElement.scrollWidth > innerWidth) out.push(`sideways scroll: ${document.documentElement.scrollWidth}px`)
    for (const e of document.querySelectorAll('body *')) {
      if (!shown(e) || (e.closest('svg') && e.tagName !== 'svg')) continue
      const r = e.getBoundingClientRect()
      if ((r.right > innerWidth + 1 || r.left < -1) && !scrolls(e) && getComputedStyle(e).position !== 'fixed') {
        out.push(`past the edge: ${e.tagName} "${label(e)}" ${Math.round(r.left)}..${Math.round(r.right)}`)
      }
      if (!e.matches('a[href], button, input, select, textarea, [role=tab]')) continue
      const hidden = e.closest('.sr-only') || e.matches('.sr-only')
      const inline = e.tagName === 'A' && getComputedStyle(e).display === 'inline'
      const boxed = e.type === 'checkbox' && e.closest('label')
      if ((r.width < 44 || r.height < 44) && !hidden && !inline && !boxed) {
        out.push(`small control: ${e.tagName} "${label(e)}" ${Math.round(r.width)}x${Math.round(r.height)}`)
      }
    }
    return out
  })

for (const path of ['/home', '/visualizer', '/visualizer/quick', '/visualizer/bfs', '/race', '/library', '/library/red-black-tree', '/library/binary-search', '/sketch', '/input', '/nope']) {
  test(`${path} at 360px: no sideways scroll, nothing past the edge, controls at least 44px`, async ({ page }) => {
    await page.goto(path)
    await page.waitForTimeout(500)
    expect(await problems(page)).toEqual([])
  })
}

test('the Visualizer tabs, the input dialog and the menu sheet at 360px', async ({ page }) => {
  await page.goto('/visualizer/quick')
  for (const tab of ['Code', 'Overview', 'Pseudocode']) {
    await page.getByRole('tab', { name: tab, exact: true }).click()
    expect(await problems(page), tab).toEqual([])
  }
  await page.getByRole('button', { name: 'Edit input' }).click()
  expect(await problems(page), 'Edit input').toEqual([])
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  expect(await problems(page), 'menu sheet').toEqual([])
})

test('18 values stay inside the screen in the Visualizer and in Race Mode', async ({ page }) => {
  await page.goto('/input')
  await page.getByRole('textbox', { name: /^Values/ }).fill(Array.from({ length: 18 }, (_, i) => (i % 2 ? -99 + i : 99 - i)).join(' '))
  await page.getByRole('button', { name: 'Visualize' }).click()
  await expect(page.locator('[data-bar]')).toHaveCount(18)
  expect(await problems(page), 'Visualizer').toEqual([])
  await goTo(page, 'Race Mode')
  await expect(page.locator('[data-bar]')).toHaveCount(54)
  expect(await problems(page), 'Race Mode').toEqual([])
})
