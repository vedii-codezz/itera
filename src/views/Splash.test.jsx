// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import Splash from './Splash.jsx'

let root
let container
function Where() {
  return <output>{useLocation().pathname}</output>
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null) // no WebGL
  container = document.body.appendChild(document.createElement('div'))
  root = createRoot(container)
  act(() =>
    root.render(
      <MemoryRouter>
        <Routes>
          <Route path="/" element={<Splash />} />
          <Route path="/home" element={<p>home</p>} />
        </Routes>
        <Where />
      </MemoryRouter>,
    ),
  )
})
afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const link = () => container.querySelector('a')
const path = () => container.querySelector('output').textContent
const press = (element) => act(() => element.click())

test('the name, a line under it, and one way in', () => {
  expect(container.querySelector('h1').textContent).toBe('Itera')
  expect(container.querySelector('main').textContent).toBe('IteraAn interactive algorithm labEnter→')
  expect(container.querySelectorAll('a')).toHaveLength(1)
  expect(link().getAttribute('href')).toBe('/home')
})

test('a click beside the link goes nowhere', () => {
  press(container.querySelector('main'))
  expect(path()).toBe('/')
})

test('Enter goes to /home once the way out has played', async () => {
  press(link())
  expect(path()).toBe('/')
  await act(() => new Promise((done) => setTimeout(done, 800)))
  expect(container.textContent).toBe('home/home')
})

test('a second press skips the wait', () => {
  const enter = link()
  press(enter)
  press(enter)
  expect(container.textContent).toBe('home/home')
})

test('the animation can be paused', () => {
  press(container.querySelector('button[aria-label="Pause animation"]'))
  expect(container.querySelector('main').hasAttribute('data-orb-paused')).toBe(true)
  expect(container.querySelector('button[aria-label="Play animation"]')).not.toBeNull()
})
