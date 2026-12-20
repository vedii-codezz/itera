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

test('the name is a heading, with Enter and a way straight into the lab', () => {
  expect(container.querySelector('h1').textContent).toBe('Itera')
  expect(container.querySelector('main').textContent).toBe('IteraEnterOpen lab')
})

test.each(['main', 'a'])('a click on %s goes to /home once the button has given way', async (selector) => {
  act(() => container.querySelector(selector).click())
  expect(container.querySelector('output').textContent).toBe('/') // the button's 0.3 s
  await act(() => new Promise((done) => setTimeout(done, 700)))
  expect(container.textContent).toBe('home/home')
})

test('a second click skips the wait', () => {
  act(() => container.querySelector('main').click())
  act(() => container.querySelector('main').click())
  expect(container.textContent).toBe('home/home')
})
