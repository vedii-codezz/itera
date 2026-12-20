import { expect, test } from 'vitest'
import { presets } from '../data/presets.js'
import { fakeScheduler } from '../playback/fakeScheduler.js'
import { createPlayback, STEP_MS } from '../playback/playbackController.js'
import { createRaceSession, fewest, laneAt, racers } from './raceSession.js'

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
  expect(fewest(session, tick())).toBeNull()
})

// The counts of the engine for 9, 4, 17, 2, 12: comparisons, writes, steps.
test.each([
  ['bubble', 10, 10, 20],
  ['merge', 8, 12, 29],
  ['quick', 7, 6, 18],
  ['insertion', 7, 8, 21],
  ['selection', 10, 6, 19],
  ['heap-sort', 10, 18, 22],
])('%s counts %i comparisons, %i writes, %i steps', (id, comparisons, writes, steps) => {
  const [{ run }] = createRaceSession([9, 4, 17, 2, 12], [id, id === 'bubble' ? 'merge' : 'bubble']).lanes
  expect(run).toHaveLength(steps)
  expect(run.at(-1).array).toEqual([2, 4, 9, 12, 17])
  expect(run.at(-1).metrics).toMatchObject({ comparisons, writes })
})

test('names every lane tied for the fewest, only once all have finished', () => {
  const race = createRaceSession([9, 4, 17, 2, 12], ['quick', 'insertion', 'selection'])
  expect(fewest(race, race.timeline.length - 2)).toBeNull()
  expect(fewest(race, race.timeline.length - 1)).toEqual({
    comparisons: { count: 7, ids: ['quick', 'insertion'] },
    writes: { count: 6, ids: ['quick', 'selection'] },
  })
})

test('restart puts every lane back on the first step, with no winner', () => {
  const { playback, tick } = start()
  playback.seek(session.timeline.length - 1)
  playback.restart()
  expect(session.lanes.map((lane) => laneAt(lane, tick()).index)).toEqual([0, 0, 0])
  expect(fewest(session, tick())).toBeNull()
})

test('takes two or three different sorts', () => {
  expect(racers.map((a) => a.id)).toEqual(['bubble', 'insertion', 'merge', 'quick', 'selection', 'heap-sort'])
  for (const ids of [['bubble'], ['bubble', 'bubble'], ['bubble', 'merge', 'quick', 'insertion']]) {
    expect(() => createRaceSession(input, ids)).toThrow('lanes')
  }
  for (const id of ['kadane', 'counting-sort']) expect(() => createRaceSession(input, ['bubble', id])).toThrow(id)
})
