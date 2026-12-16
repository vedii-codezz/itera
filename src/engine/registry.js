import { bubbleSort, bubbleSortPseudocode } from './algorithms/bubbleSort.js'

/** @type {import('./types.js').AlgorithmEntry[]} */
export const algorithms = [
  {
    id: 'bubble',
    name: 'Bubble Sort',
    category: 'sorting',
    summary: 'Repeatedly swaps neighbours that are out of order, so large values move to the end.',
    complexity: { best: 'O(n)', average: 'O(n^2)', worst: 'O(n^2)', space: 'O(1)' },
    pseudocode: bubbleSortPseudocode,
    metrics: ['comparisons', 'writes'],
    needsTarget: false,
    requiresSorted: false,
    run: bubbleSort,
  },
]
