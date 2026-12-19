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

test('without WebGL the word is plain visible text, with only an Enter link', () => {
  expect(container.querySelector('canvas')).toBeNull()
  expect(container.querySelector('h1').textContent).toBe('Itera')
  expect(container.querySelector('h1').className).not.toContain('sr-only')
  expect(container.querySelector('main').textContent).toBe('IteraEnter')
})

test.each(['main', 'a'])('a click on %s goes to /home, once', (selector) => {
  act(() => container.querySelector(selector).click())
  expect(container.textContent).toBe('home/home')
})
