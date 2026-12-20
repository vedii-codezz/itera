import { expect, test } from 'vitest'
import { demoInput, demoRun } from './heroDemos.js'
import { barScene, SECTION_SCENES, treeScene } from './heroScenes.js'

const box = { x: 100, y: 50, width: 480, height: 240 }
const inside = ([ax, ay, bx, by]) => [ax, bx].every((x) => x >= 90 && x <= 590) && [ay, by].every((y) => y >= 40 && y <= 300)

test('bars stand on the floor, as tall as their values', () => {
  const [low, high] = barScene([{ id: 1, value: 10, role: 'mint' }, { id: 0, value: 20, role: 'champagne' }], box)
  expect(low.y).toBe(290)
  expect([low.shapes[0][3], high.shapes[0][3]]).toEqual([170, 50])
  expect([low.id, high.id]).toEqual([1, 0])
})

test('tree nodes are placed by order and depth', () => {
  const { data } = demoRun('tree-traversals', demoInput('tree-traversals', null, 12))[0]
  const items = [31, 18, 46].map((value, id) => ({ id, value, role: 'mint' }))
  const [root, left, right] = treeScene(items, data, box)
  expect(left.x).toBeLessThan(root.x)
  expect(right.x).toBeGreaterThan(root.x)
  expect(left.y).toBeGreaterThan(root.y)
})

test.each(Object.keys(SECTION_SCENES))('%s stays in its box from start to end, with the same items', (name) => {
  const ids = (progress) => SECTION_SCENES[name](progress, box).map((item) => item.id)
  for (const progress of [0, 0.5, 1]) {
    const items = SECTION_SCENES[name](progress, box)
    expect(items.flatMap((item) => item.shapes).every(inside)).toBe(true)
    expect(ids(progress)).toEqual(ids(0))
  }
  expect(SECTION_SCENES[name](1, box)).not.toEqual(SECTION_SCENES[name](0, box))
})
