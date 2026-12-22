// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test } from 'vitest'
import Navbar from './Navbar'

let root
let container
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.body.appendChild(document.createElement('div'))
  root = null
})
afterEach(() => {
  if (root) act(() => root.unmount())
  container.remove()
  document.documentElement.style.overflow = ''
})

// A new router each time: a MemoryRouter keeps the first address it was given.
const draw = (path) => {
  if (root) act(() => root.unmount())
  root = createRoot(container)
  act(() => root.render(<MemoryRouter initialEntries={[path]}><Navbar /></MemoryRouter>))
}
const nav = () => container.querySelector('nav[aria-label="Main"]')
const menu = () => container.querySelector('button[aria-label="Menu"]')
const sheet = () => document.querySelector('#nav-sheet')

test('the four screens are in the Main nav, and exactly the current one is marked', () => {
  draw('/race')
  expect([...nav().querySelectorAll('a')].map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
    ['Visualizer', '/visualizer'],
    ['Race Mode', '/race'],
    ['Library', '/library'],
    ['Approach Sketch', '/sketch'],
  ])
  expect([...nav().querySelectorAll('[aria-current="page"]')].map((a) => a.textContent)).toEqual(['Race Mode'])
})

test('a Library entry page marks Library; an unknown address marks nothing', () => {
  draw('/library/bubble')
  expect(nav().querySelector('[aria-current="page"]').textContent).toBe('Library')
  draw('/nope')
  expect(nav().querySelector('[aria-current="page"]')).toBeNull()
})

test('Open lab is only on the Landing page', () => {
  const lab = () => [...container.querySelectorAll('a')].filter((a) => a.textContent === 'Open lab')
  draw('/home')
  expect(lab().map((a) => a.getAttribute('href'))).toEqual(['/visualizer'])
  draw('/visualizer')
  expect(lab()).toEqual([])
})

test('the bar shrinks after 24px of scroll and returns at the top', () => {
  draw('/visualizer')
  const bar = () => container.querySelector('[data-scrolled], .pointer-events-auto')
  const scrollTo = (y) => {
    window.scrollY = y
    act(() => window.dispatchEvent(new Event('scroll')))
  }
  scrollTo(24)
  expect(bar().hasAttribute('data-scrolled')).toBe(false)
  scrollTo(25)
  expect(bar().hasAttribute('data-scrolled')).toBe(true)
  scrollTo(0)
  expect(bar().hasAttribute('data-scrolled')).toBe(false)
})

test('the menu sheet opens with Keys and Settings and locks scroll; Esc closes it and unlocks', () => {
  draw('/sketch')
  expect(sheet()).toBeNull()
  act(() => menu().click())
  expect(menu().getAttribute('aria-expanded')).toBe('true')
  expect([...sheet().querySelectorAll('button:not([aria-label])')].map((b) => b.textContent)).toEqual(['Keys', 'Settings'])
  expect(sheet().querySelector('a[href="/visualizer"]')).toBeNull() // Open lab is for the Landing page only
  expect(document.documentElement.style.overflow).toBe('hidden')
  // Not inside the header, which lets clicks through to the page: a dialog in it could not be clicked.
  expect(sheet().closest('header')).toBeNull()
  act(() => sheet().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })))
  expect(sheet()).toBeNull()
  expect(document.documentElement.style.overflow).toBe('')
})

test('on the Landing page the sheet has Open lab, and choosing it closes the sheet', () => {
  draw('/home')
  act(() => menu().click())
  act(() => sheet().querySelector('a[href="/visualizer"]').click())
  expect(sheet()).toBeNull()
})

test('the glass bar keeps the four screens on a phone, and Keys and Settings are not in it', () => {
  draw('/visualizer')
  expect(nav().querySelectorAll('a').length).toBe(4)
  expect(nav().querySelector('button')).toBeNull()
})

test('Keys and Settings open their dialogs, from the sheet too', () => {
  draw('/visualizer')
  act(() => container.querySelector('button[aria-label="Keys"]').click())
  expect(document.querySelector('dialog h2').textContent).toBe('Keys')
  expect(document.querySelector('dialog').closest('header')).toBeNull()
  act(() => document.querySelector('dialog button').click()) // its Close
  act(() => menu().click())
  act(() => [...sheet().querySelectorAll('button')].find((b) => b.textContent === 'Settings').click())
  expect(sheet()).toBeNull()
  expect(document.querySelector('dialog h2').textContent).toBe('Settings')
})
