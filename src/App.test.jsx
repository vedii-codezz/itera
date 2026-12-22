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

test.each([
  ['/', 'IteraAn interactive algorithm labEnter', []],
  ['/home', 'Watch each comparison', []],
  ['/visualizer', 'Edit input', ['Visualizer']],
  ['/input', 'Values (integers', []],
  ['/race', 'Choose algorithms', ['Race Mode']],
  ['/sketch', 'Walkthrough', ['Approach Sketch']],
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

test('the top bar has four links, Keys and Settings', async () => {
  await render('/library')
  expect([...container.querySelectorAll('nav a')].map((a) => a.textContent)).toEqual(['Visualizer', 'Race Mode', 'Library', 'Approach Sketch'])
  click(container.querySelector('button[aria-label="Keys"]'))
  expect(container.querySelector('dialog').textContent).toContain('Reset playback')
  click(byText('button', 'Close'))
  click(container.querySelector('button[aria-label="Settings"]'))
  expect(container.querySelectorAll('dialog input[type="checkbox"]')).toHaveLength(3)
})

test('the input dialog hands its input to the Visualizer, which keeps it', async () => {
  await render('/visualizer')
  const title = () => container.querySelector('main h1')
  click(container.querySelector('main h1 button'))
  click(byText('dialog button', 'Binary Search'))
  click(byText('button', 'Edit input'))
  // The chosen algorithm comes along, so its target can be set.
  expect(container.textContent).toContain('Target (Binary Search only)')
  click(byText('button', 'Small'))
  click(byText('button', 'Visualize'))

  const check = () => {
    expect(current()).toEqual(['Visualizer'])
    expect(title().textContent).toBe('Binary Search')
    expect(container.textContent).toContain('Input: Small')
    expect(container.querySelectorAll('[data-bar]')).toHaveLength(5)
  }
  check()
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
  expect(container.querySelector('main h1').textContent).toBe('Kadane’s Algorithm')
})

test('"Add to Race" adds the sort to the lanes', async () => {
  await render('/library/insertion')
  await click(byText('main button', 'Add to Race'))
  // Three lanes is the most, so Quick Sort gives way.
  const lanes = [...container.querySelectorAll('main section h2')].map((h) => h.textContent)
  expect(lanes).toEqual(['Bubble Sort', 'Insertion Sort', 'Merge Sort'])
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
