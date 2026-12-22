// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App.jsx'

// jsdom has no canvas to draw on; e2e/landing.spec.js tests the real one.
vi.mock('../components/ParticleStage.jsx', () => ({ default: () => null }))

let container
let root

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.body.appendChild(document.createElement('div'))
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

async function renderLanding({ reducedMotion = false } = {}) {
  vi.stubGlobal('matchMedia', (query) => ({
    matches: reducedMotion && query === '(prefers-reduced-motion: reduce)',
    media: query,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  }))
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={['/home']}>
        <App />
      </MemoryRouter>,
    )
  })
}

const $ = (selector) => container.querySelector(selector)
const demo = () => $('[data-items]')
const items = () => JSON.parse(demo().dataset.items)
const caption = () => $('[data-caption]').textContent
const button = (name) => [...container.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') ?? b.textContent) === name)
const click = (element) => act(() => element.click())
const wait = (ms) => act(() => vi.advanceTimersByTimeAsync(ms))

test("has the guide's headline, description, actions and nav", async () => {
  await renderLanding()
  expect($('h1').textContent).toBe('See algorithms think.')
  expect(container.textContent).toContain('Watch each comparison and swap as it happens.')
  const links = [...container.querySelectorAll('a')].map((a) => [a.textContent, a.getAttribute('href')])
  expect(links).toContainEqual(['Open Visualizer', '/visualizer'])
  expect(links).toContainEqual(['Explore', '#sorting'])
  // The bar is the shared Navbar: the four screens, and Open lab only here.
  for (const [name, href] of [['Visualizer', '/visualizer'], ['Race Mode', '/race'], ['Library', '/library'], ['Approach Sketch', '/sketch']]) {
    expect(links).toContainEqual([name, href])
  }
  expect(links).toContainEqual(['Open lab', '/visualizer'])
})

test("has the guide's sections in order, each with its words", async () => {
  await renderLanding({ reducedMotion: true })
  expect([...container.querySelectorAll('h2')].map((h) => h.textContent)).toEqual([
    'Order from chaos.',
    'Find what matters.',
    'Discover the pattern.',
    'Follow the connections.',
    'Explore every branch.',
    'Now, make it think.',
  ])
})

test('the demo starts on Bubble Sort, steps by itself and can be paused', async () => {
  vi.useFakeTimers()
  await renderLanding()
  expect(items().map((i) => i.value)).toEqual([12, 27, 18, 46, 31, 40, 21, 53, 9, 60, 34, 47])
  const first = caption()
  await wait(1300)
  expect(caption()).not.toBe(first)
  await click(button('Pause'))
  const held = caption()
  await wait(3000)
  expect(caption()).toBe(held)
  await click(button('Replay'))
  expect(caption()).toBe(first)
})

test('Shuffle rearranges the same values', async () => {
  await renderLanding()
  const before = items().map((i) => i.value)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  await click(button('Shuffle'))
  const after = items().map((i) => i.value)
  expect(after).not.toEqual(before)
  expect([...after].sort()).toEqual([...before].sort())
})

test('the selector switches to Binary Search with its target, and to the tree', async () => {
  await renderLanding()
  await click(button('Binary Search'))
  expect(container.textContent).toContain('target 46')
  expect(items().map((i) => i.value)).toEqual([9, 12, 18, 21, 27, 31, 34, 40, 46, 47, 53, 60])
  await click(button('Tree Traversal'))
  expect(demo().dataset.kind).toBe('tree')
  expect(items()).toHaveLength(7)
})

test('with reduced motion nothing moves until Play is pressed', async () => {
  vi.useFakeTimers()
  await renderLanding({ reducedMotion: true })
  const before = caption()
  await wait(5000)
  expect(caption()).toBe(before)
  await click(button('Play'))
  await wait(1300)
  expect(caption()).not.toBe(before)
})
