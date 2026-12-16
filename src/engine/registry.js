import { bubbleSort, bubbleSortPseudocode } from './algorithms/bubbleSort.js'
import { insertionSort, insertionSortPseudocode } from './algorithms/insertionSort.js'
import { mergeSort, mergeSortPseudocode } from './algorithms/mergeSort.js'
import { quickSort, quickSortPseudocode } from './algorithms/quickSort.js'
import { binarySearch, binarySearchPseudocode } from './algorithms/binarySearch.js'
import { kadane, kadanePseudocode } from './algorithms/kadane.js'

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
  {
    id: 'quick',
    name: 'Quick Sort',
    category: 'sorting',
    summary: 'Puts a pivot in its final place, with smaller values before it, then sorts each side.',
    complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n^2)', space: 'O(log n) average, O(n) worst case' },
    pseudocode: quickSortPseudocode,
    metrics: ['comparisons', 'writes'],
    needsTarget: false,
    requiresSorted: false,
    run: quickSort,
  },
  {
    id: 'binary-search',
    name: 'Binary Search',
    category: 'searching',
    summary: 'Finds a target in sorted data by checking the middle and discarding half each time.',
    complexity: { best: 'O(1)', average: 'O(log n)', worst: 'O(log n)', space: 'O(1)' },
    pseudocode: binarySearchPseudocode,
    metrics: ['comparisons'],
    needsTarget: true,
    requiresSorted: true,
    run: binarySearch,
  },
  {
    id: 'kadane',
    name: 'Kadane',
    category: 'array',
    summary: 'Finds the contiguous run of values with the largest sum in a single pass.',
    complexity: { best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(1)' },
    pseudocode: kadanePseudocode,
    metrics: ['comparisons', 'currentSum', 'bestSum'],
    needsTarget: false,
    requiresSorted: false,
    run: kadane,
  },
]
