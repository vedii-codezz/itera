// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, test, vi } from 'vitest'
import { setSetting, useSettings } from './useSettings.js'

let seen
const keep = (value) => (seen = value)
function Read() {
  keep(useSettings())
  return null
}
afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

test('motion follows the device until chosen, and the choice is stored', () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
  const root = createRoot(document.createElement('div'))
  act(() => root.render(<Read />))
  expect(seen).toEqual({ solidBars: false, showValues: true, reducedMotion: true })
  act(() => setSetting('reduceMotion', false))
  act(() => setSetting('solidBars', true))
  expect(seen).toMatchObject({ solidBars: true, reducedMotion: false })
  expect(JSON.parse(localStorage.getItem('itera-settings'))).toMatchObject({ solidBars: true, reduceMotion: false })
  act(() => root.unmount())
})
