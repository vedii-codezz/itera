import { STATUSES } from './catalog.js'
import { featuredFirst } from './featured.js'
import { shelf } from './shelf.js'

export const FILTERS = ['All', 'Sorting', 'Searching', 'Arrays', 'Patterns', 'Saved']

/**
 * The entries of a filter whose name, category or ID holds the search text. The guide's eight come first,
 * then the rest that run, then sketches; catalog order within each.
 */
export function filterCatalog(entries, { query = '', filter = 'All', saved = [] }) {
  const text = query.trim().toLowerCase()
  const inFilter = (entry) =>
    filter === 'All' || (filter === 'Saved' ? saved.includes(entry.id) : shelf(entry) === filter)
  return featuredFirst(
    entries
      .filter(
        (entry) =>
          inFilter(entry) &&
          [entry.name, shelf(entry), entry.category, entry.subcategory, entry.id].join('\n').toLowerCase().includes(text),
      )
      .sort((a, b) => STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status)),
  )
}
