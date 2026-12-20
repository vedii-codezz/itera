import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { algorithms } from '../engine/registry.js'
import { CATEGORIES, catalog, DIFFICULTIES, STATUSES, SUBCATEGORIES } from './catalog.js'
import { catalogMarkdown } from './catalogMarkdown.js'

const byId = new Map(catalog.map((e) => [e.id, e]))

test('ids are unique', () => {
  expect(byId.size).toBe(catalog.length)
})

test('every entry has the required fields', () => {
  for (const e of catalog) {
    for (const value of [e.id, e.name, e.idea, e.space, e.time.best, e.time.average, e.time.worst]) {
      expect(value, e.id).toEqual(expect.stringMatching(/\S/))
    }
    expect(DIFFICULTIES, e.id).toContain(e.difficulty)
    expect(STATUSES, e.id).toContain(e.status)
    expect(e.problems.length, e.id).toBeGreaterThanOrEqual(2)
    expect(e.problems.length, e.id).toBeLessThanOrEqual(4)
  }
})

test('categories and subcategories match the taxonomy', () => {
  for (const e of catalog) {
    expect(CATEGORIES, e.id).toContain(e.category)
    expect(SUBCATEGORIES[e.category] ?? [e.category], e.id).toContain(e.subcategory)
    for (const other of e.alsoIn) {
      expect(CATEGORIES, e.id).toContain(other)
      expect(other, e.id).not.toBe(e.category)
    }
  }
  for (const category of CATEGORIES) expect(catalog.some((e) => e.category === category), category).toBe(true)
})

describe('prerequisites', () => {
  test('all exist', () => {
    for (const e of catalog) for (const id of e.prerequisites) expect(byId.has(id), `${e.id} -> ${id}`).toBe(true)
  })

  test('never loop', () => {
    const visit = (id, path) => {
      expect(path).not.toContain(id)
      for (const next of byId.get(id).prerequisites) visit(next, [...path, id])
    }
    for (const e of catalog) visit(e.id, [])
  })
})

test('"visualized" is exactly the registry, with the same times', () => {
  const visualized = catalog.filter((e) => e.status === 'visualized').map((e) => e.id)
  expect(visualized.sort()).toEqual(algorithms.map((a) => a.id).sort())
  for (const { id, name, complexity, about, useWhen, avoidWhen } of algorithms) {
    const { best, average, worst, space } = complexity
    expect(byId.get(id).time, id).toEqual({ best, average, worst })
    expect(space, id).toContain(byId.get(id).space) // Quick Sort's also states the average
    for (const text of [name, about, useWhen, avoidWhen]) expect(text, id).toEqual(expect.stringMatching(/\S/))
  }
})

test('docs/CATALOG.md is up to date', () => {
  expect(readFileSync('docs/CATALOG.md', 'utf8')).toBe(catalogMarkdown())
})
