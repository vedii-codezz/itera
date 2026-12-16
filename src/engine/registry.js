import { bubbleSort, bubbleSortPseudocode } from './algorithms/bubbleSort.js'
import { insertionSort, insertionSortPseudocode } from './algorithms/insertionSort.js'
import { mergeSort, mergeSortPseudocode } from './algorithms/mergeSort.js'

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
  {
    id: 'insertion',
    name: 'Insertion Sort',
    category: 'sorting',
    summary: 'Builds a sorted section one value at a time, shifting larger values right to make room.',
    complexity: { best: 'O(n)', average: 'O(n^2)', worst: 'O(n^2)', space: 'O(1)' },
    pseudocode: insertionSortPseudocode,
    metrics: ['comparisons', 'writes'],
    needsTarget: false,
    requiresSorted: false,
    run: insertionSort,
  },
  {
    id: 'merge',
    name: 'Merge Sort',
    category: 'sorting',
    summary: 'Splits the array in half, sorts each half, then merges the two sorted halves.',
    complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' },
    pseudocode: mergeSortPseudocode,
    metrics: ['comparisons', 'writes'],
    needsTarget: false,
    requiresSorted: false,
    run: mergeSort,
  },
]
