// The eight algorithms of the Redesign Guide, listed first wherever algorithms are offered.
export const FEATURED = ['bubble', 'insertion', 'selection', 'merge', 'quick', 'heap-sort', 'binary-search', 'kadane']

/** @template {{id: string}} T @param {T[]} list @returns {T[]} the featured ones first, the rest as they were */
export function featuredFirst(list) {
  const rank = ({ id }) => (FEATURED.includes(id) ? FEATURED.indexOf(id) : FEATURED.length)
  return [...list].sort((a, b) => rank(a) - rank(b))
}
