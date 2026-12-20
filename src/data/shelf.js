// How the Library shelves the catalog (Redesign Guide): the filter an entry belongs to, and where it opens.

/** The four pattern cards, each with its Approach Sketch pattern (data/patterns.js). */
export const PATTERN_CARDS = {
  'two-pointers': 'two-pointers',
  'sliding-window': 'sliding-window',
  'prefix-sum': 'prefix-sum',
  'monotonic-stack': 'stack',
}

/** @param {import('./catalog.js').CatalogEntry} entry */
export function shelf({ id, category }) {
  if (Object.hasOwn(PATTERN_CARDS, id)) return 'Patterns'
  return category === 'Array techniques' ? 'Arrays' : category
}

/** A runnable algorithm opens the Visualizer, a pattern card its sketch, the rest their own page. */
export function destination({ id, status }) {
  if (Object.hasOwn(PATTERN_CARDS, id)) return `/sketch?pattern=${PATTERN_CARDS[id]}`
  return status === 'visualized' ? `/visualizer/${id}` : `/library/${id}`
}
