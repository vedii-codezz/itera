// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, test, vi } from 'vitest'
import { toggleSaved, useSaved } from './useSaved.js'

test('keeps bookmarks in storage, ignores a broken value and survives without storage', () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  const root = createRoot(document.createElement('div'))
  let saved
  const Probe = () => {
    saved = useSaved()
    return null
  }
  localStorage.setItem('itera-v2-saved', '{"not":"a list"}')
  act(() => root.render(<Probe />))
  expect(saved).toEqual([])

  act(() => toggleSaved('merge'))
  expect(saved).toEqual(['merge'])
  expect(localStorage.getItem('itera-v2-saved')).toBe('["merge"]')

  const blocked = () => {
    throw new Error('blocked')
  }
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked)
  act(() => toggleSaved('bubble'))
  expect(saved).toEqual(['merge', 'bubble'])
  vi.restoreAllMocks()
  act(() => root.unmount())
})
