// @vitest-environment jsdom
import { act, StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { fakeScheduler } from './fakeScheduler.js'
import { STEP_MS } from './playbackController.js'
import { usePlayback } from './usePlayback.js'

const first = [{ line: 0 }, { line: 1 }, { line: 2 }]
const second = [{ line: 7 }, { line: 8 }]
let clock
let root
let api

function Probe({ snapshots }) {
  const playback = usePlayback(snapshots, { scheduler: clock })
  useEffect(() => {
    api = playback
  })
  return null
}

const render = (snapshots) =>
  act(() =>
    root.render(
      <StrictMode>
        <Probe snapshots={snapshots} />
      </StrictMode>,
    ),
  )

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  clock = fakeScheduler()
  root = createRoot(document.createElement('div'))
})
afterEach(() => act(() => root.unmount()))

test('re-renders as playback advances, also under StrictMode', () => {
  render(first)
  expect(api.snapshot).toBe(first[0])
  act(() => api.play())
  act(() => clock.advance(STEP_MS))
  expect(api).toMatchObject({ index: 1, isPlaying: true, snapshot: first[1] })
  act(() => clock.advance(STEP_MS))
  expect(api).toMatchObject({ index: 2, isPlaying: false, done: true })
})

test('leaves no timer running after unmount', () => {
  render(first)
  act(() => api.play())
  expect(clock.pending).toBe(1)
  act(() => root.unmount())
  expect(clock.pending).toBe(0)
})

test('a new run stops the old timer and starts paused at 0', () => {
  render(first)
  act(() => api.play())
  render(second)
  expect(clock.pending).toBe(0)
  expect(api).toMatchObject({ index: 0, length: 2, isPlaying: false, snapshot: second[0] })
})
