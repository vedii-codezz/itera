// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import GooeyNav from './GooeyNav.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
const items = [
  { label: 'One', href: '/one' },
  { label: 'Two', href: '/two' },
]
let container, root

beforeEach(() => {
  // No WebGL2, as in a browser without it.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
  window.matchMedia = () => ({ matches: false })
  container = document.body.appendChild(document.createElement('div'))
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const render = (props) => act(() => root.render(<GooeyNav items={items} {...props} />))
const links = () => [...container.querySelectorAll('a')]
const marked = () => links().filter((a) => a.getAttribute('aria-current') === 'page')
const click = (init) => {
  const event = new MouseEvent('click', { bubbles: true, cancelable: true, ...init })
  act(() => void links()[0].dispatchEvent(event))
  return event
}

test('marks nothing for -1, and the given item otherwise', async () => {
  await render({ activeIndex: -1 })
  expect(marked()).toEqual([])
  await render({ activeIndex: 1 })
  expect(marked().map((a) => a.textContent)).toEqual(['Two'])
})

test('without WebGL2 the plain pill is shown instead of the canvas', async () => {
  await render({ activeIndex: 0 })
  expect(container.querySelector('canvas').style.display).toBe('none')
  expect(container.querySelector('.gooey-nav__fallback').style.display).toBe('block')
})

test('a plain click is handed to the router; a modified one is left to the browser', async () => {
  const onChange = vi.fn()
  await render({ activeIndex: 0, onChange })
  expect(links()[0].getAttribute('href')).toBe('/one')
  expect(click({ ctrlKey: true }).defaultPrevented).toBe(false)
  expect(onChange).not.toHaveBeenCalled()
  // Also for the item that is already active, as on an algorithm's page under "Library".
  expect(click().defaultPrevented).toBe(true)
  expect(onChange).toHaveBeenCalledWith(0, items[0])
})
