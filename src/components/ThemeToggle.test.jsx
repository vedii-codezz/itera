// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { storedTheme, THEME_KEY } from '../styles/theme.js'
import ThemeToggle from './ThemeToggle.jsx'

let root
let container
let saved
let systemDark
let onSystemChange

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  saved = new Map()
  systemDark = false
  vi.stubGlobal('localStorage', {
    getItem: (key) => saved.get(key) ?? null,
    setItem: (key, value) => saved.set(key, value),
  })
  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return systemDark
    },
    addEventListener: (_, listener) => (onSystemChange = listener),
    removeEventListener() {},
  }))
  container = document.createElement('div')
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  delete document.documentElement.dataset.theme
  vi.unstubAllGlobals()
})

const render = () => act(() => root.render(<ThemeToggle />))
const theme = () => document.documentElement.dataset.theme
const click = () => act(() => container.querySelector('button').click())

test('defaults to the system setting and follows it', () => {
  systemDark = true
  render()
  expect(theme()).toBe('dark')
  systemDark = false
  act(() => onSystemChange())
  expect(theme()).toBe('light')
})

test('toggling saves the choice, which then beats the system', () => {
  render()
  click()
  expect(theme()).toBe('dark')
  expect(saved.get(THEME_KEY)).toBe('dark')
  act(() => onSystemChange())
  expect(theme()).toBe('dark')
})

test('uses a saved choice over the system', () => {
  saved.set(THEME_KEY, 'dark')
  render()
  expect(theme()).toBe('dark')
})

test('ignores an invalid saved value', () => {
  saved.set(THEME_KEY, 'purple')
  expect(storedTheme()).toBeNull()
  render()
  expect(theme()).toBe('light')
})

test('still works when storage throws', () => {
  const blocked = () => {
    throw new Error('blocked')
  }
  vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked })
  render()
  click()
  expect(theme()).toBe('dark')
})
