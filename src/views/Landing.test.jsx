// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../App.jsx'

// Stands in for the WebGL canvas: it reports success or failure like the real one.
vi.mock('../components/GradientBackground.jsx', () => ({
  default: ({ animate }) => <div data-testid="gradient" data-animate={String(animate)} />,
}))

// jsdom has no canvas to draw it on; e2e/landing.spec.js tests the real one.
vi.mock('../components/ParticleOrb.jsx', () => ({ default: () => null }))

let shaderWorks
vi.mock('../components/ShaderBackground.jsx', async () => {
  const { useEffect } = await import('react')
  return {
    default: function Shader({ animate, onReady, onError }) {
      useEffect(() => (shaderWorks ? onReady() : onError()), [onReady, onError])
      return <div data-testid="shader" data-animate={String(animate)} />
    },
  }
})

let container
let root

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  shaderWorks = true
  // jsdom has no WebGL: pretend it does, so only the motion setting decides.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({})
  container = document.body.appendChild(document.createElement('div'))
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

async function renderLanding({ reducedMotion }) {
  vi.stubGlobal('matchMedia', (query) => ({
    matches: reducedMotion && query === '(prefers-reduced-motion: reduce)',
    addEventListener() {},
    removeEventListener() {},
  }))
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={['/home']}>
        <App />
      </MemoryRouter>,
    )
  })
  await act(() => vi.dynamicImportSettled())
}

const shader = () => container.querySelector('[data-testid="shader"]')
const pauseButton = () => container.querySelector('button[aria-label*="background animation"]')

test('the sections link to all six algorithms', async () => {
  await renderLanding({ reducedMotion: true })
  const names = [...container.querySelectorAll('section a[href="/visualizer"]')]
    .map((a) => a.textContent)
    .filter((name) => name !== 'Open visualizer')
  expect(names).toEqual(['Bubble Sort', 'Insertion Sort', 'Merge Sort', 'Quick Sort', 'Binary Search', 'Kadane'])
})

test('the landing route renders its heading, both buttons and the shader', async () => {
  await renderLanding({ reducedMotion: false })
  expect(container.querySelector('h1').textContent).toBe('See algorithms think.')
  const links = [...container.querySelectorAll('a')].map((a) => [a.textContent, a.getAttribute('href')])
  expect(links).toContainEqual(['Open visualizer', '/visualizer'])
  expect(links).toContainEqual(['Browse algorithms', '/library'])
  expect(shader()).not.toBeNull()
  expect(pauseButton()).not.toBeNull()
})

test('links graphs and trees to their Library pages', async () => {
  await renderLanding({ reducedMotion: true })
  for (const [kind, id] of [['graph', 'bfs'], ['tree', 'tree-traversals']]) {
    expect(container.querySelector(`[data-morph="${kind}"] a`).getAttribute('href')).toBe(`/library/${id}`)
  }
})

const gradient = () => container.querySelector('[data-testid="gradient"]')

test('the gradient sits behind the page, and is still with reduced motion', async () => {
  await renderLanding({ reducedMotion: true })
  await act(() => vi.dynamicImportSettled())
  expect(gradient().dataset.animate).toBe('false')
})

test('with reduced motion, draws still shapes with no pause button', async () => {
  await renderLanding({ reducedMotion: true })
  expect(shader().dataset.animate).toBe('false')
  expect(pauseButton()).toBeNull()
})

test('a shader that fails leaves the plain page and bordered links', async () => {
  shaderWorks = false
  await renderLanding({ reducedMotion: false })
  expect(shader()).toBeNull()
  expect(gradient()).toBeNull()
  expect(container.querySelector('.bg-bg[aria-hidden]')).not.toBeNull()
  expect(pauseButton()).toBeNull()
  expect(container.querySelector('[data-morph="bars"] [data-block]').className).toContain('border')
  // No field to shuffle without WebGL: the hero is its text.
  expect(container.querySelector('[data-values]').parentElement.className).toContain('hidden')
})

const field = () => container.querySelector('[data-values]')
const caption = () => container.querySelector('[data-caption]').textContent

test('the hero sorts by itself, and shuffles and starts again when done', async () => {
  vi.useFakeTimers()
  await renderLanding({ reducedMotion: false })
  const first = field().dataset.values
  expect(first.split(',').map(Number).sort((a, b) => a - b)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1))
  expect(caption()).toMatch(/^Compare/)
  const seen = new Set([caption()])
  for (let i = 0; i < 400 && caption() !== 'The array is sorted.'; i++) {
    await act(() => vi.advanceTimersByTimeAsync(150))
    seen.add(caption())
  }
  expect(caption()).toBe('The array is sorted.')
  expect(seen.size).toBeGreaterThan(20)
  await act(() => vi.advanceTimersByTimeAsync(1600))
  expect(caption()).toMatch(/^Compare/)
  vi.useRealTimers()
})

test('with reduced motion the hero is one still frame', async () => {
  vi.useFakeTimers()
  await renderLanding({ reducedMotion: true })
  const before = [field().dataset.values, caption()]
  await act(() => vi.advanceTimersByTimeAsync(5000))
  expect([field().dataset.values, caption()]).toEqual(before)
  vi.useRealTimers()
})

test('focusing an algorithm name shows its shape, and leaving brings back the sort', async () => {
  await renderLanding({ reducedMotion: true })
  const link = container.querySelector('a[href="/library/kadane"]')
  await act(() => link.focus())
  expect(field().dataset.shape).toBe('kadane')
  expect(caption()).toContain('Kadane:')
  await act(() => link.blur())
  expect(field().dataset.shape).toBeUndefined()
})

test('the hero sort waits while the tab is hidden', async () => {
  vi.useFakeTimers()
  await renderLanding({ reducedMotion: false })
  const hide = async (hidden) => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden })
    await act(() => document.dispatchEvent(new Event('visibilitychange')))
  }
  await hide(true)
  const before = caption()
  await act(() => vi.advanceTimersByTimeAsync(3000))
  expect(caption()).toBe(before)
  await hide(false)
  await act(() => vi.advanceTimersByTimeAsync(600))
  expect(caption()).not.toBe(before)
  delete document.hidden
  vi.useRealTimers()
})
