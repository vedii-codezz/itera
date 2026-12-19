import { expect, test } from 'vitest'
import { presets } from '../data/presets.js'
import { fakeScheduler } from '../playback/fakeScheduler.js'
import { createPlayback, STEP_MS } from '../playback/playbackController.js'
import { createRaceSession, laneAt, winners } from './raceSession.js'

const input = presets.find((p) => p.id === 'reversed').values
const session = createRaceSession(input, ['bubble', 'merge', 'quick'])

function start(race = session) {
  const scheduler = fakeScheduler()
  const playback = createPlayback(race.timeline, { scheduler })
  const tick = () => playback.getState().index
  return { scheduler, playback, tick }
}

test('every lane sorts the same input and follows the one shared tick', () => {
  const { scheduler, playback, tick } = start()
  playback.play()
  scheduler.advance(STEP_MS * 5)
  expect(scheduler.pending).toBe(1)
  for (const lane of session.lanes) {
    expect(lane.run[0].array).toEqual(input)
    expect(laneAt(lane, tick()).index).toBe(5)
  }
})

test('a shorter lane finishes first and waits on its last snapshot', () => {
  const [short, ...rest] = [...session.lanes].sort((a, b) => a.run.length - b.run.length)
  const long = rest.at(-1)
  expect(short.run.length).toBeLessThan(long.run.length)
  expect(session.timeline).toBe(long.run)

  const { scheduler, playback, tick } = start()
  playback.play()
  scheduler.advance(STEP_MS * short.run.length)
  expect(laneAt(short, tick())).toMatchObject({ index: short.run.length - 1, finished: true })
  expect(laneAt(long, tick()).finished).toBe(false)
  expect(winners(session, tick())).toEqual([])
})

test('the winner is the lane with the fewest steps, once all have finished', () => {
  const { scheduler, playback, tick } = start()
  playback.play()
  scheduler.advance(STEP_MS * session.timeline.length)
  expect(playback.getState()).toMatchObject({ done: true, isPlaying: false })
  const fewest = [...session.lanes].sort((a, b) => a.run.length - b.run.length)[0]
  expect(winners(session, tick())).toEqual([fewest.algorithmId])
})

test('lanes with the same number of steps all win', () => {
  const tie = createRaceSession([1, 2], ['bubble', 'bubble'])
  expect(winners(tie, tie.timeline.length - 1)).toEqual(['bubble', 'bubble'])
})

test('restart puts every lane back on the first step, with no winner', () => {
  const { playback, tick } = start()
  playback.seek(session.timeline.length - 1)
  playback.restart()
  expect(session.lanes.map((lane) => laneAt(lane, tick()).index)).toEqual([0, 0, 0])
  expect(winners(session, tick())).toEqual([])
})

test('takes 2 to 4 sorting algorithms', () => {
  expect(() => createRaceSession(input, ['bubble'])).toThrow('lanes')
  expect(() => createRaceSession(input, ['bubble', 'kadane'])).toThrow('kadane')
})
