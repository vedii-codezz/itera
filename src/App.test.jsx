// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { catalog } from './data/catalog.js'
import App from './App.jsx'

let root
let container

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  // Reduced motion, and no WebGL: the pages are still and have no canvas.
  vi.stubGlobal('matchMedia', (query) => ({
    matches: query.includes('reduced-motion'),
    addEventListener() {},
    removeEventListener() {},
  }))
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  container = document.body.appendChild(document.createElement('div'))
  root = createRoot(container)
})
afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const render = (path) =>
  act(() =>
    root.render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    ),
  )
const click = (element) => act(() => element.click())
const byText = (selector, text) => [...container.querySelectorAll(selector)].find((e) => e.textContent === text)
const current = () => [...container.querySelectorAll('nav a[aria-current="page"]')].map((a) => a.textContent)
const menu = () => container.querySelector('button[aria-label="Menu"]')

test.each([
  ['/', 'IteraAn interactive algorithm labEnter', []],
  ['/home', 'Watch each comparison', []],
  ['/visualizer', 'Edit input', ['Visualizer']],
  ['/input', 'Values (integers', ['Input Studio']],
  ['/race', 'Only the sorting algorithms are offered', ['Race Mode']],
  ['/sketch', 'Pattern', ['Approach Sketch']],
  ['/library', 'Algorithm Library', ['Library']],
  ['/library/bubble', 'When not to use it', ['Library']],
  ['/library/nope', 'Algorithm not found', []],
  ['/nope', 'Page not found', []],
])('%s renders its screen and marks its link', async (path, text, active) => {
  await render(path)
  expect(container.querySelector('main').textContent).toContain(text)
  expect(container.querySelectorAll('main')).toHaveLength(1)
  expect(current()).toEqual(active)
})

test('the skip link points at the main content', async () => {
  await render('/visualizer')
  const skip = container.querySelector('a')
  expect(skip.textContent).toBe('Skip to content')
  expect(container.querySelector(skip.getAttribute('href')).tagName).toBe('MAIN')
})

test('the menu opens, and closes on a link or Escape', async () => {
  await render('/library')
  click(menu())
  expect(menu().getAttribute('aria-expanded')).toBe('true')
  click(byText('nav a', 'Race Mode'))
  expect(menu().getAttribute('aria-expanded')).toBe('false')
  expect(current()).toEqual(['Race Mode'])

  click(menu())
  act(() => void byText('nav a', 'Library').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })))
  expect(menu().getAttribute('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(menu())
})

test('Input Studio hands its input to the Visualizer, which keeps it', async () => {
  await render('/visualizer')
  const select = () => container.querySelector('select')
  act(() => {
    select().value = 'binary-search'
    select().dispatchEvent(new Event('change', { bubbles: true }))
  })
  click(byText('nav a', 'Input Studio'))
  // The chosen algorithm comes along, so its target can be set.
  expect(container.textContent).toContain('Target (Binary Search only)')
  click(byText('button', 'Small'))
  click(byText('button', 'Visualize'))

  const check = () => {
    expect(current()).toEqual(['Visualizer'])
    expect(select().value).toBe('binary-search')
    expect(container.textContent).toContain('Input: Small')
    expect(container.querySelectorAll('[data-bar]')).toHaveLength(5)
  }
  check()
  expect(document.activeElement).toBe(container.querySelector('main'))
  click(byText('nav a', 'Race Mode'))
  click(byText('nav a', 'Visualizer'))
  check()
})

test('an unknown algorithm links back to the Library', async () => {
  await render('/library/nope')
  await click(byText('main a', 'Back to the Algorithm Library'))
  expect(container.querySelectorAll('main li h2 a')).toHaveLength(catalog.length)
})

test('a planned entry has its page, and marks the Library link', async () => {
  await render('/library/prim')
  expect(current()).toEqual(['Library'])
  expect(container.querySelector('main').textContent).toContain('Not built yet.')
  expect(byText('main button', 'Open in Visualizer')).toBeUndefined()
  await click(byText('main a', 'Weighted graph'))
  expect(container.querySelector('main h1').textContent).toBe('Weighted graph')
})

test('"Open in Visualizer" selects the algorithm', async () => {
  await render('/library/kadane')
  expect(byText('main button', 'Add to Race')).toBeUndefined()
  await click(byText('main button', 'Open in Visualizer'))
  expect(container.querySelector('main select').value).toBe('kadane')
})

test('"Add to Race" adds the sort to the lanes', async () => {
  await render('/library/insertion')
  await click(byText('main button', 'Add to Race'))
  const checked = [...container.querySelector('main fieldset').querySelectorAll('label')].filter((l) => l.firstChild.checked)
  expect(checked.map((l) => l.textContent)).toEqual(['Bubble Sort', 'Insertion Sort', 'Merge Sort', 'Quick Sort'])
})

test('an unknown path shows the not-found heading, links and title', async () => {
  document.title = 'Itera'
  await render('/no/such/page')
  expect(container.querySelector('main h1').textContent).toBe('Page not found')
  expect([...container.querySelectorAll('main a')].map((a) => a.getAttribute('href'))).toEqual(['/', '/home'])
  expect(document.title).toBe('Not found')
  await click(byText('main a', 'Go to the home page'))
  expect(document.title).toBe('Itera')
})
