import { inCategory, STATUSES } from './catalog.js'

/**
 * The entries that match the search text (name or idea), the category and subcategory, and the status.
 * 'all' matches everything. Visualized entries come first, then sketches; catalog order within each.
 */
export function filterCatalog(entries, { query = '', category = 'all', subcategory = 'all', status = 'all' }) {
  const text = query.trim().toLowerCase()
  return entries
    .filter(
      (entry) =>
        (category === 'all' || inCategory(entry, category)) &&
        (subcategory === 'all' || entry.subcategory === subcategory) &&
        (status === 'all' || entry.status === status) &&
        `${entry.name} ${entry.idea}`.toLowerCase().includes(text),
    )
    .sort((a, b) => STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status))
}
