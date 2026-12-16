import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { fakeScheduler } from './fakeScheduler.js'
import { createPlayback, SPEEDS, STEP_MS } from './playbackController.js'

const snapshots = Array.from({ length: 5 }, (_, i) => ({ line: i }))
let clock
let playback

beforeEach(() => {
  clock = fakeScheduler()
  playback = createPlayback(snapshots, { scheduler: clock })
})
afterEach(() => vi.useRealTimers())

const state = () => playback.getState()

describe('playback controller', () => {
  test('starts paused at the first snapshot', () => {
    expect(state()).toEqual({ index: 0, length: 5, isPlaying: false, speed: 1, done: false })
  })

  test('plays one step at a time to the end, then pauses and is done', () => {
    playback.play()
    clock.advance(STEP_MS - 1)
    expect(state().index).toBe(0)
    clock.advance(1)
    expect(state().index).toBe(1)
    clock.advance(STEP_MS * 10)
    expect(state()).toMatchObject({ index: 4, isPlaying: false, done: true })
    expect(clock.pending).toBe(0)
  })

  test('play does nothing once done', () => {
    playback.seek(4)
    playback.play()
    expect(state()).toMatchObject({ index: 4, isPlaying: false })
    expect(clock.pending).toBe(0)
  })

  test('pause stops the timer and play resumes', () => {
    playback.play()
    clock.advance(STEP_MS)
    playback.pause()
    clock.advance(STEP_MS * 3)
    expect(state()).toMatchObject({ index: 1, isPlaying: false })
    expect(clock.pending).toBe(0)
    playback.play()
    clock.advance(STEP_MS)
    expect(state().index).toBe(2)
  })

  test('calling play twice keeps one timer', () => {
    playback.play()
    playback.play()
    expect(clock.pending).toBe(1)
  })

  test('stays put when stepping past either end', () => {
    playback.stepBack()
    expect(state().index).toBe(0)
    playback.seek(4)
    playback.stepForward()
    expect(state()).toMatchObject({ index: 4, done: true })
  })

  test('stepping pauses, and stepping back clears done', () => {
    playback.play()
    playback.stepForward()
    expect(state()).toMatchObject({ index: 1, isPlaying: false })
    expect(clock.pending).toBe(0)
    playback.seek(4)
    playback.stepBack()
    expect(state()).toMatchObject({ index: 3, done: false })
  })

  test('restart returns to the start, paused', () => {
    playback.play()
    clock.advance(STEP_MS * 2)
    playback.restart()
    expect(state()).toMatchObject({ index: 0, isPlaying: false, done: false })
    expect(clock.pending).toBe(0)
  })

  test('seek clamps, truncates and ignores non-numbers', () => {
    playback.seek(99)
    expect(state().index).toBe(4)
    playback.seek(-3)
    expect(state().index).toBe(0)
    playback.seek(2.9)
    expect(state().index).toBe(2)
    playback.seek(NaN)
    expect(state().index).toBe(2)
  })

  test('seek keeps playing, with a full step from the new position', () => {
    playback.play()
    clock.advance(STEP_MS / 2)
    playback.seek(2)
    clock.advance(STEP_MS - 1)
    expect(state()).toMatchObject({ index: 2, isPlaying: true })
    clock.advance(1)
    expect(state().index).toBe(3)
  })

  test('seeking to the end while playing pauses', () => {
    playback.play()
    playback.seek(4)
    expect(state()).toMatchObject({ isPlaying: false, done: true })
    expect(clock.pending).toBe(0)
  })

  test.each(SPEEDS)('at %sx a step takes STEP_MS / speed', (speed) => {
    playback.setSpeed(speed)
    playback.play()
    clock.advance(STEP_MS / speed - 1)
    expect(state().index).toBe(0)
    clock.advance(1)
    expect(state().index).toBe(1)
  })

  test('applies a speed change in the middle of a run', () => {
    playback.play()
    clock.advance(STEP_MS / 2)
    playback.setSpeed(4)
    clock.advance(STEP_MS / 4)
    expect(state().index).toBe(1)
    playback.setSpeed(0.25)
    clock.advance(STEP_MS * 4 - 1)
    expect(state().index).toBe(1)
    clock.advance(1)
    expect(state().index).toBe(2)
    expect(clock.pending).toBe(1)
  })

  test('rejects a speed that is not one of the fixed steps', () => {
    expect(() => playback.setSpeed(3)).toThrow(/Speed must be one of/)
  })

  test('notifies only on change and keeps the same state object otherwise', () => {
    const listener = vi.fn()
    const unsubscribe = playback.subscribe(listener)
    const before = state()
    playback.stepBack()
    playback.pause()
    expect(state()).toBe(before)
    expect(listener).not.toHaveBeenCalled()
    playback.stepForward()
    expect(listener).toHaveBeenCalledTimes(1)
    unsubscribe()
    playback.stepForward()
    expect(listener).toHaveBeenCalledTimes(1)
  })

  test('a one-snapshot run is done from the start, and an empty run is rejected', () => {
    expect(createPlayback([{}]).getState().done).toBe(true)
    expect(() => createPlayback([])).toThrow(/at least one snapshot/)
  })

  test('uses the real timers by default', () => {
    vi.useFakeTimers()
    playback = createPlayback(snapshots)
    playback.play()
    vi.advanceTimersByTime(STEP_MS * 4)
    expect(state().done).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
  })
})
