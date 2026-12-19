/** The entries of one category ('all' for every one) whose name or summary holds the search text. */
export function filterAlgorithms(entries, query, category) {
  const text = query.trim().toLowerCase()
  return entries.filter(
    (entry) =>
      (category === 'all' || entry.category === category) &&
      `${entry.name} ${entry.summary}`.toLowerCase().includes(text),
  )
}
