// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, useLocation } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import MetallicButton from './MetallicButton.jsx'

// As on a machine with a GPU: jsdom has no WebGL at all.
vi.mock('./particleRenderer.js', async (original) => ({ ...(await original()), hasFastWebGL: () => true }))

globalThis.IS_REACT_ACT_ENVIRONMENT = true
let container, root

beforeEach(() => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} })
  container = document.body.appendChild(document.createElement('div'))
  root = createRoot(container)
})
afterEach(() => {
  act(() => root.unmount())
  container.remove()
  delete document.hidden
})

function Path() {
  return <output>{useLocation().pathname}</output>
}
const path = () => container.querySelector('output').textContent
const render = (element) =>
  act(() =>
    root.render(
      <MemoryRouter>
        {element}
        <Path />
      </MemoryRouter>,
    ),
  )
const click = (element, init) => {
  const event = new MouseEvent('click', { bubbles: true, cancelable: true, ...init })
  act(() => void element.dispatchEvent(event))
  return event
}

test('with `to` it is a link: a plain click routes, a modified one is left to the browser', async () => {
  await render(<MetallicButton to="/visualizer">Open</MetallicButton>)
  const link = container.querySelector('a')
  expect(link.getAttribute('href')).toBe('/visualizer')
  expect(click(link, { ctrlKey: true }).defaultPrevented).toBe(false)
  expect(path()).toBe('/')
  expect(click(link).defaultPrevented).toBe(true)
  expect(path()).toBe('/visualizer')
})

test('without `to` it is a button that can submit and be disabled', async () => {
  const onClick = vi.fn()
  await render(
    <MetallicButton type="submit" disabled onClick={onClick}>
      Go
    </MetallicButton>,
  )
  const button = container.querySelector('button')
  expect(button.type).toBe('submit')
  click(button)
  expect(onClick).not.toHaveBeenCalled()
})

test('the reflection pauses in a hidden tab', async () => {
  await render(<MetallicButton>Go</MetallicButton>)
  const button = container.querySelector('button')
  expect(button.dataset.paused).toBe('false')
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
  await act(() => void document.dispatchEvent(new Event('visibilitychange')))
  expect(button.dataset.paused).toBe('true')
})
