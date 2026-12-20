// The DSA catalog: what exists, and how much of it Itera shows. docs/CATALOG.md is made from this file.
// Plain data, no imports.

export const CATEGORIES = [
  'Linear data structures', 'Non-linear data structures', 'Sorting', 'Searching', 'Array techniques',
  'String algorithms', 'Hashing patterns', 'Recursion and backtracking', 'Divide and conquer', 'Greedy',
  'Dynamic programming', 'Trees', 'Graphs', 'Linked list', 'Stack and queue', 'Heap and priority queue',
  'Bit manipulation', 'Math and number theory', 'Geometry and advanced',
]

/** Only the two data structure categories are divided further; elsewhere subcategory is the category. */
export const SUBCATEGORIES = {
  'Linear data structures': ['Array', 'String', 'Linked list', 'Stack', 'Queue', 'Hash table'],
  'Non-linear data structures': ['Trees', 'Graphs', 'Other structures'],
}

export const STATUSES = ['visualized', 'sketch', 'planned']
export const DIFFICULTIES = ['beginner', 'intermediate', 'advanced']

/** Has a generator in the registry. */
const VISUALIZED = [
  'bubble', 'insertion', 'merge', 'quick', 'binary-search', 'kadane',
  'selection', 'heap-sort', 'counting-sort',
  'stack', 'queue', 'singly-linked-list',
  'hash-chaining', 'two-sum',
  'fibonacci', 'knapsack-01', 'lcs',
  'tree-traversals', 'bst-insert',
  'bfs', 'dfs', 'dijkstra',
]
/** Covered by an Approach Sketch pattern (data/patterns.js). */
const SKETCH = [
  'two-pointers', 'sliding-window', 'sliding-window-fixed', 'sliding-window-variable',
  'hash-map', 'frequency-count', 'two-sum', 'find-duplicates',
  'binary-search-on-answer', 'stack', 'monotonic-stack', 'next-greater-element', 'valid-parentheses',
  'prefix-sum', 'subarray-sum-equals-k', 'climbing-stairs', 'house-robber',
  'bfs', 'dfs', 'grid-bfs',
]

const LEVEL = { b: 'beginner', i: 'intermediate', a: 'advanced' }

/**
 * @typedef {{id: string, name: string, category: string, subcategory: string, alsoIn: string[],
 *            idea: string, time: {best: string, average: string, worst: string}, space: string,
 *            difficulty: 'beginner'|'intermediate'|'advanced', prerequisites: string[],
 *            status: 'visualized'|'sketch'|'planned', problems: string[],
 *            stable?: boolean, inPlace?: boolean}} CatalogEntry
 */

/**
 * One row per entry: id, name, idea, times ('best|average|worst', or one value for all three), space,
 * level, prerequisite ids (space separated), practice problems (';' separated), and anything more.
 * For a data structure the times are for the operation the idea names.
 */
function group(category, subcategory, rows) {
  return rows.map(([id, name, idea, times, space, level, needs, problems, more = {}]) => {
    const [best, average = best, worst = average] = times.split('|')
    return {
      id,
      name,
      category,
      subcategory: subcategory ?? category,
      alsoIn: [],
      idea,
      time: { best, average, worst },
      space,
      difficulty: LEVEL[level],
      prerequisites: needs ? needs.split(' ') : [],
      status: VISUALIZED.includes(id) ? 'visualized' : SKETCH.includes(id) ? 'sketch' : 'planned',
      problems: problems.split(';'),
      ...more,
    }
  })
}

const LINEAR = 'Linear data structures'
const NONLINEAR = 'Non-linear data structures'
const DP = 'Dynamic programming'
const stableInPlace = (stable, inPlace) => ({ stable, inPlace })
const also = (...alsoIn) => ({ alsoIn })

/** @type {CatalogEntry[]} */
export const catalog = [
  ...group(LINEAR, 'Array', [
    ['static-array', 'Static array', 'Fixed-size block of slots, read by index in one step.', 'O(1)', 'O(n)', 'b', '', 'Running Sum of 1d Array;Concatenation of Array'],
    ['dynamic-array', 'Dynamic array', 'Grows by copying into a bigger block, so appending is cheap on average.', 'O(1)|O(1)|O(n)', 'O(n)', 'b', 'static-array', 'Design Dynamic Array;Remove Element'],
    ['matrix', '2D array (matrix)', 'Rows and columns, read by two indices.', 'O(1)', 'O(rows × cols)', 'b', 'static-array', 'Transpose Matrix;Richest Customer Wealth'],
  ]),
  ...group(LINEAR, 'String', [
    ['string', 'String', 'A sequence of characters, read by index.', 'O(1)', 'O(n)', 'b', 'static-array', 'Reverse String;Valid Anagram'],
  ]),
  ...group(LINEAR, 'Linked list', [
    ['singly-linked-list', 'Singly linked list', 'Nodes each point to the next; insert at the head in one step.', 'O(1)', 'O(n)', 'b', '', 'Design Linked List;Delete Node in a Linked List'],
    ['doubly-linked-list', 'Doubly linked list', 'Nodes point both ways, so a known node is removed in one step.', 'O(1)', 'O(n)', 'i', 'singly-linked-list', 'Design Browser History;Flatten a Multilevel Doubly Linked List'],
    ['circular-linked-list', 'Circular linked list', 'The last node points back to the first; insert after a node in one step.', 'O(1)', 'O(n)', 'i', 'singly-linked-list', 'Insert into a Sorted Circular Linked List;Josephus Problem'],
  ]),
  ...group(LINEAR, 'Stack', [
    ['stack', 'Stack', 'Last in, first out; push and pop at one end.', 'O(1)', 'O(n)', 'b', 'static-array', 'Valid Parentheses;Baseball Game'],
    ['monotonic-stack', 'Monotonic stack', 'A stack kept in order, popping what can no longer be an answer; over n items.', 'O(n)', 'O(n)', 'i', 'stack', 'Next Greater Element;Daily Temperatures;Largest Rectangle in Histogram', also('Stack and queue')],
  ]),
  ...group(LINEAR, 'Queue', [
    ['queue', 'Queue', 'First in, first out; add at the back, take from the front.', 'O(1)', 'O(n)', 'b', 'static-array', 'Number of Recent Calls;Time Needed to Buy Tickets'],
    ['circular-queue', 'Circular queue', 'A queue in a fixed array whose ends wrap around.', 'O(1)', 'O(k)', 'i', 'queue', 'Design Circular Queue;Gas Station'],
    ['deque', 'Deque', 'Add and remove at both ends.', 'O(1)', 'O(n)', 'i', 'queue', 'Design Circular Deque;Design Front Middle Back Queue'],
    ['priority-queue', 'Priority queue', 'Always takes the most urgent item first; usually a heap.', 'O(1)|O(log n)|O(log n)', 'O(n)', 'i', 'heap', 'Last Stone Weight;Kth Largest Element in a Stream'],
    ['monotonic-deque', 'Monotonic deque', 'A deque kept in order, so the best of a moving window is at the front; over n items.', 'O(n)', 'O(k)', 'a', 'deque', 'Sliding Window Maximum;Shortest Subarray with Sum at Least K'],
  ]),
  ...group(LINEAR, 'Hash table', [
    ['hash-set', 'Hash set', 'Remembers which keys were seen; lookup is usually one step.', 'O(1)|O(1)|O(n)', 'O(n)', 'b', 'static-array', 'Contains Duplicate;Intersection of Two Arrays'],
    ['hash-map', 'Hash map', 'Stores a value under each key; lookup is usually one step.', 'O(1)|O(1)|O(n)', 'O(n)', 'b', 'hash-set', 'Two Sum;Isomorphic Strings'],
    ['hash-chaining', 'Collision handling: chaining', 'Keys that land in the same bucket share a list; lookup walks it.', 'O(1)|O(1)|O(n)', 'O(n + buckets)', 'i', 'hash-map singly-linked-list', 'Design HashMap;Design HashSet'],
    ['hash-open-addressing', 'Collision handling: open addressing', 'A taken slot sends the key to the next free one; lookup follows the same path.', 'O(1)|O(1)|O(n)', 'O(slots)', 'i', 'hash-map', 'Design HashMap;First Missing Positive'],
    ['hash-double-hashing', 'Collision handling: double hashing', 'A second hash sets the step between probes, which spreads clusters.', 'O(1)|O(1)|O(n)', 'O(slots)', 'a', 'hash-open-addressing', 'Design HashMap;Design HashSet'],
  ]),
  ...group(NONLINEAR, 'Trees', [
    ['binary-tree', 'Binary tree', 'Each node has at most two children; a search may visit every node.', 'O(1)|O(n)|O(n)', 'O(n)', 'b', 'singly-linked-list', 'Maximum Depth of Binary Tree;Invert Binary Tree;Same Tree'],
    ['bst', 'Binary search tree', 'Smaller keys go left, larger right; search follows one path.', 'O(1)|O(log n)|O(n)', 'O(n)', 'b', 'binary-tree binary-search', 'Search in a Binary Search Tree;Kth Smallest Element in a BST'],
    ['avl-tree', 'AVL tree', 'A search tree that rotates to keep child heights within one.', 'O(1)|O(log n)|O(log n)', 'O(n)', 'a', 'bst', 'Balanced Binary Tree;Balance a Binary Search Tree'],
    ['red-black-tree', 'Red-black tree', 'A search tree balanced by node colours, with few rotations per change.', 'O(1)|O(log n)|O(log n)', 'O(n)', 'a', 'bst', 'My Calendar I;Count of Smaller Numbers After Self'],
    ['b-tree', 'B-tree', 'Wide nodes keep the tree shallow, which suits disks; search shown.', 'O(1)|O(log n)|O(log n)', 'O(n)', 'a', 'bst', 'Design an In-Memory Database;Range Module'],
    ['heap', 'Heap', 'A tree in an array where each parent beats its children; insert and remove shown.', 'O(1)|O(log n)|O(log n)', 'O(n)', 'i', 'binary-tree', 'Kth Largest Element in an Array;Last Stone Weight', also('Trees', 'Heap and priority queue')],
    ['trie', 'Trie', 'A tree of characters; finding a word of length m takes m steps.', 'O(m)', 'O(total characters)', 'i', 'binary-tree string', 'Implement Trie;Word Search II;Replace Words', also('Trees')],
    ['segment-tree', 'Segment tree', 'Each node sums a range, so a range query or an update is logarithmic.', 'O(1)|O(log n)|O(log n)', 'O(n)', 'a', 'binary-tree', 'Range Sum Query - Mutable;Count of Range Sum', also('Trees')],
    ['fenwick-tree', 'Fenwick tree', 'A compact array of partial sums for prefix queries and updates.', 'O(1)|O(log n)|O(log n)', 'O(n)', 'a', 'prefix-sum', 'Range Sum Query - Mutable;Count of Smaller Numbers After Self', also('Trees')],
    ['n-ary-tree', 'N-ary tree', 'Each node may have any number of children; a search may visit all.', 'O(n)', 'O(n)', 'i', 'binary-tree', 'Maximum Depth of N-ary Tree;N-ary Tree Level Order Traversal'],
    ['suffix-tree', 'Suffix tree', 'A compressed trie of every suffix; finds a pattern of length m in m steps.', 'O(m)', 'O(n)', 'a', 'trie', 'Longest Duplicate Substring;Number of Distinct Substrings'],
    ['sparse-table', 'Sparse table', 'Precomputes ranges of power-of-two length; minimum queries take one step.', 'O(1)', 'O(n log n)', 'a', 'static-array', 'Range Minimum Query;Longest Continuous Subarray With Limit'],
  ]),
  ...group(NONLINEAR, 'Graphs', [
    ['directed-graph', 'Directed graph', 'Edges have a direction; visiting everything costs vertices plus edges.', 'O(V + E)', 'O(V + E)', 'b', '', 'Find the Town Judge;Course Schedule'],
    ['undirected-graph', 'Undirected graph', 'Edges go both ways; visiting everything costs vertices plus edges.', 'O(V + E)', 'O(V + E)', 'b', '', 'Find if Path Exists in Graph;Find Center of Star Graph'],
    ['weighted-graph', 'Weighted graph', 'Each edge carries a cost.', 'O(V + E)', 'O(V + E)', 'b', 'directed-graph', 'Network Delay Time;Min Cost to Connect All Points'],
    ['adjacency-list', 'Adjacency list', 'Each vertex lists its neighbours; compact for sparse graphs.', 'O(1)|O(degree)|O(V)', 'O(V + E)', 'b', 'undirected-graph', 'Clone Graph;Keys and Rooms'],
    ['adjacency-matrix', 'Adjacency matrix', 'A table of vertex pairs; testing an edge takes one step.', 'O(1)', 'O(V^2)', 'b', 'undirected-graph matrix', 'Number of Provinces;Find the Town Judge'],
    ['dag', 'Directed acyclic graph', 'A directed graph with no cycles, so its vertices can be ordered.', 'O(V + E)', 'O(V + E)', 'i', 'directed-graph', 'All Paths From Source to Target;Course Schedule II'],
  ]),
  ...group(NONLINEAR, 'Other structures', [
    ['union-find', 'Disjoint set union', 'Merges groups and tells whether two items share one, almost in constant time.', 'O(1)|O(α(n))|O(α(n))', 'O(n)', 'i', 'static-array', 'Number of Provinces;Redundant Connection;Accounts Merge', also('Graphs')],
    ['bloom-filter', 'Bloom filter', 'Bits set by several hashes answer "surely not" or "maybe"; k hashes per lookup.', 'O(k)', 'O(bits)', 'a', 'hash-set', 'Design HashSet;Web Crawler'],
    ['lru-cache', 'LRU cache', 'A hash map and a doubly linked list drop the least recently used item in one step.', 'O(1)', 'O(capacity)', 'i', 'hash-map doubly-linked-list', 'LRU Cache;LFU Cache', also('Hashing patterns', 'Linked list')],
  ]),
  ...group('Sorting', null, [
    ['bubble', 'Bubble Sort', 'Swaps neighbours that are out of order until a pass makes no swap.', 'O(n)|O(n^2)|O(n^2)', 'O(1)', 'b', '', 'Sort an Array;Sort Colors', stableInPlace(true, true)],
    ['selection', 'Selection Sort', 'Picks the smallest remaining value and swaps it into place.', 'O(n^2)', 'O(1)', 'b', '', 'Sort an Array;Height Checker', stableInPlace(false, true)],
    ['insertion', 'Insertion Sort', 'Shifts larger values right to drop each value into the sorted part.', 'O(n)|O(n^2)|O(n^2)', 'O(1)', 'b', '', 'Insertion Sort List;Sort an Array', stableInPlace(true, true)],
    ['merge', 'Merge Sort', 'Sorts each half, then merges them.', 'O(n log n)', 'O(n)', 'i', '', 'Sort List;Merge Sorted Array;Reverse Pairs', { ...stableInPlace(true, false), ...also('Divide and conquer') }],
    ['quick', 'Quick Sort', 'Puts a pivot in place, then sorts each side.', 'O(n log n)|O(n log n)|O(n^2)', 'O(n)', 'i', '', 'Sort an Array;Sort Colors', stableInPlace(false, true)],
    ['heap-sort', 'Heap Sort', 'Builds a max heap, then moves the largest to the end again and again.', 'O(n log n)', 'O(1)', 'i', 'heap', 'Sort an Array;Kth Largest Element in an Array', stableInPlace(false, true)],
    ['counting-sort', 'Counting Sort', 'Counts each value in a small range, then writes them out in order.', 'O(n + k)', 'O(n + k)', 'i', 'static-array', 'Sort Colors;Height Checker;Relative Sort Array', stableInPlace(true, false)],
    ['radix-sort', 'Radix Sort', 'Sorts by one digit at a time with a stable pass.', 'O(d(n + b))', 'O(n + b)', 'i', 'counting-sort', 'Maximum Gap;Sort an Array', stableInPlace(true, false)],
    ['bucket-sort', 'Bucket Sort', 'Spreads values into ranges, sorts each and joins them.', 'O(n + k)|O(n + k)|O(n^2)', 'O(n + k)', 'i', 'insertion', 'Top K Frequent Elements;Maximum Gap', stableInPlace(true, false)],
    ['shell-sort', 'Shell Sort', 'Insertion sort over shrinking gaps, so values travel far early; times depend on the gaps.', 'O(n log n)|O(n^1.5)|O(n^2)', 'O(1)', 'i', 'insertion', 'Sort an Array;Sort an Array by Parity', stableInPlace(false, true)],
    ['tim-sort', 'Tim Sort', 'Finds runs that are already ordered, extends them by insertion and merges them.', 'O(n)|O(n log n)|O(n log n)', 'O(n)', 'a', 'insertion merge', 'Merge Intervals;Sort an Array', stableInPlace(true, false)],
  ]),
  ...group('Searching', null, [
    ['linear-search', 'Linear Search', 'Checks every value in turn.', 'O(1)|O(n)|O(n)', 'O(1)', 'b', '', 'Find Numbers with Even Number of Digits;Richest Customer Wealth'],
    ['binary-search', 'Binary Search', 'Halves a sorted range around the middle value.', 'O(1)|O(log n)|O(log n)', 'O(1)', 'b', '', 'Binary Search;Search Insert Position;Search in Rotated Sorted Array'],
    ['binary-search-on-answer', 'Binary search on the answer', 'Halves the range of possible answers with a yes-or-no test; R is that range.', 'O(n log R)', 'O(1)', 'i', 'binary-search', 'Koko Eating Bananas;Capacity To Ship Packages Within D Days;Split Array Largest Sum'],
    ['bounds', 'Lower and upper bound', 'Finds the first position not less than, or greater than, a value.', 'O(log n)', 'O(1)', 'i', 'binary-search', 'Find First and Last Position of Element in Sorted Array;Search Insert Position'],
    ['jump-search', 'Jump Search', 'Jumps ahead in blocks of √n, then scans one block.', 'O(1)|O(√n)|O(√n)', 'O(1)', 'i', 'linear-search', 'Search Insert Position;Guess Number Higher or Lower'],
    ['interpolation-search', 'Interpolation Search', 'Guesses the position from the value, for evenly spread sorted data.', 'O(1)|O(log log n)|O(n)', 'O(1)', 'a', 'binary-search', 'Binary Search;Kth Missing Positive Number'],
    ['exponential-search', 'Exponential Search', 'Doubles a bound until it passes the target, then binary searches.', 'O(1)|O(log n)|O(log n)', 'O(1)', 'i', 'binary-search', 'Search in a Sorted Array of Unknown Size;Find in Mountain Array'],
    ['ternary-search', 'Ternary Search', 'Cuts the range in three to find the peak of a rise-then-fall.', 'O(log n)', 'O(1)', 'i', 'binary-search', 'Peak Index in a Mountain Array;Find Peak Element'],
  ]),
  ...group('Array techniques', null, [
    ['kadane', 'Kadane’s Algorithm', 'Keeps the best sum ending here to find the largest run.', 'O(n)', 'O(1)', 'i', '', 'Maximum Subarray;Maximum Sum Circular Subarray;Maximum Product Subarray'],
    ['two-pointers', 'Two pointers', 'Two indices move toward each other or together.', 'O(n)', 'O(1)', 'b', 'static-array', 'Container With Most Water;3Sum;Remove Duplicates from Sorted Array'],
    ['sliding-window', 'Sliding window', 'A stretch of neighbours slides along, updated instead of recounted.', 'O(n)', 'O(k)', 'i', 'two-pointers', 'Longest Substring Without Repeating Characters;Minimum Window Substring'],
    ['sliding-window-fixed', 'Fixed-size window', 'Adds the entering value and drops the leaving one.', 'O(n)', 'O(1)', 'b', 'sliding-window', 'Maximum Average Subarray I;Contains Duplicate II'],
    ['sliding-window-variable', 'Variable-size window', 'Grows to include, shrinks while the rule is broken.', 'O(n)', 'O(k)', 'i', 'sliding-window', 'Minimum Size Subarray Sum;Fruit Into Baskets'],
    ['prefix-sum', 'Prefix sum', 'Running totals answer any range sum by subtraction; n to build.', 'O(n)', 'O(n)', 'b', 'static-array', 'Range Sum Query - Immutable;Find Pivot Index'],
    ['difference-array', 'Difference array', 'Records changes at range ends, then one pass applies them all.', 'O(n + updates)', 'O(n)', 'i', 'prefix-sum', 'Range Addition;Corporate Flight Bookings;Car Pooling'],
    ['dutch-national-flag', 'Dutch national flag', 'Three pointers split values into three groups in one pass.', 'O(n)', 'O(1)', 'i', 'two-pointers', 'Sort Colors;Move Zeroes'],
    ['boyer-moore-voting', 'Boyer-Moore voting', 'A candidate and a counter find the majority value.', 'O(n)', 'O(1)', 'i', 'static-array', 'Majority Element;Majority Element II'],
    ['cyclic-sort', 'Cyclic sort', 'Swaps each value of 1..n into its own slot.', 'O(n)', 'O(1)', 'i', 'static-array', 'Missing Number;Find All Numbers Disappeared in an Array;First Missing Positive'],
    ['merge-intervals', 'Merge intervals', 'Sort by start, then join those that overlap.', 'O(n log n)', 'O(n)', 'i', 'merge', 'Merge Intervals;Insert Interval;Meeting Rooms II'],
    ['next-greater-element', 'Next greater element', 'A stack of waiting values is answered by the first larger one.', 'O(n)', 'O(n)', 'i', 'monotonic-stack', 'Next Greater Element I;Next Greater Element II', also('Stack and queue')],
    ['array-rotation', 'Array rotation', 'Three reversals rotate in place.', 'O(n)', 'O(1)', 'b', 'two-pointers', 'Rotate Array;Rotate List'],
    ['matrix-traversal', 'Matrix traversal (spiral, rotate)', 'Walks the layers of a grid, or turns it in place.', 'O(rows × cols)', 'O(1)', 'i', 'matrix', 'Spiral Matrix;Rotate Image;Set Matrix Zeroes'],
    ['prefix-sum-2d', '2D prefix sum', 'Totals from the corner give any rectangle in one step.', 'O(rows × cols)', 'O(rows × cols)', 'i', 'prefix-sum matrix', 'Range Sum Query 2D - Immutable;Matrix Block Sum'],
    ['subarray-problems', 'Subarray problems', 'Choose between window, prefix sum and Kadane by what the values allow.', 'O(n)', 'O(n)', 'i', 'prefix-sum sliding-window kadane', 'Subarray Product Less Than K;Maximum Product Subarray;Subarray Sums Divisible by K'],
    ['quickselect', 'K-th largest (quickselect)', 'Partitions like quick sort, but follows only one side.', 'O(n)|O(n)|O(n^2)', 'O(1)', 'i', 'quick', 'Kth Largest Element in an Array;K Closest Points to Origin', also('Divide and conquer')],
  ]),
  ...group('String algorithms', null, [
    ['kmp', 'Knuth-Morris-Pratt', 'A failure table lets a mismatch skip without rereading text.', 'O(n + m)', 'O(m)', 'a', 'string', 'Find the Index of the First Occurrence in a String;Shortest Palindrome'],
    ['rabin-karp', 'Rabin-Karp', 'Compares rolling hashes before comparing characters.', 'O(n + m)|O(n + m)|O(nm)', 'O(1)', 'i', 'rolling-hash', 'Repeated DNA Sequences;Longest Duplicate Substring'],
    ['z-algorithm', 'Z algorithm', 'For every position, how far it matches the start of the string.', 'O(n)', 'O(n)', 'a', 'string', 'Find the Index of the First Occurrence in a String;Sum of Scores of Built Strings'],
    ['manacher', 'Manacher', 'Reuses mirrored palindromes to find the longest one in one pass.', 'O(n)', 'O(n)', 'a', 'string', 'Longest Palindromic Substring;Palindromic Substrings'],
    ['rolling-hash', 'Rolling hash', 'Updates a substring hash in one step as the window moves.', 'O(n)', 'O(1)', 'i', 'string hash-map', 'Repeated DNA Sequences;Longest Happy Prefix'],
    ['anagram-palindrome', 'Anagram and palindrome patterns', 'Letter counts and two ends settle most cases.', 'O(n)', 'O(1)', 'b', 'string two-pointers', 'Valid Anagram;Valid Palindrome;Find All Anagrams in a String'],
    ['longest-common-prefix', 'Longest common prefix', 'Compares position by position until words differ; S is all characters.', 'O(S)', 'O(1)', 'b', 'string', 'Longest Common Prefix;Longest Common Suffix Queries'],
    ['string-compression', 'String compression', 'Writes each run of a character with its length.', 'O(n)', 'O(1)', 'b', 'string', 'String Compression;Count and Say'],
    ['edit-distance', 'Edit distance', 'A table of the fewest inserts, deletes and replaces.', 'O(nm)', 'O(nm)', 'a', 'string lcs', 'Edit Distance;Delete Operation for Two Strings;One Edit Distance', also(DP)],
  ]),
  ...group('Hashing patterns', null, [
    ['frequency-count', 'Frequency count', 'Counts how often each item appears.', 'O(n)', 'O(n)', 'b', 'hash-map', 'First Unique Character in a String;Top K Frequent Elements'],
    ['two-sum', 'Two Sum', 'Looks up the partner of each value among those seen.', 'O(n)', 'O(n)', 'b', 'hash-map', 'Two Sum;4Sum II'],
    ['group-anagrams', 'Grouping anagrams', 'Words with the same letter counts share a key; k is the word length.', 'O(nk)', 'O(nk)', 'i', 'hash-map anagram-palindrome', 'Group Anagrams;Group Shifted Strings'],
    ['subarray-sum-equals-k', 'Subarray sum equals K', 'Looks up how many earlier prefix sums complete the total.', 'O(n)', 'O(n)', 'i', 'prefix-sum hash-map', 'Subarray Sum Equals K;Continuous Subarray Sum'],
    ['longest-consecutive', 'Longest consecutive sequence', 'Starts counting only at the first number of a run.', 'O(n)', 'O(n)', 'i', 'hash-set', 'Longest Consecutive Sequence;Longest Harmonious Subsequence'],
    ['find-duplicates', 'Duplicates', 'A set of seen values spots a repeat at once.', 'O(n)', 'O(n)', 'b', 'hash-set', 'Contains Duplicate;Find All Duplicates in an Array'],
  ]),
  ...group('Recursion and backtracking', null, [
    ['subsets', 'Subsets', 'Take or leave each item.', 'O(n · 2^n)', 'O(n)', 'i', '', 'Subsets;Subsets II'],
    ['permutations', 'Permutations', 'Choose each unused item for the next place.', 'O(n · n!)', 'O(n)', 'i', 'subsets', 'Permutations;Permutations II;Next Permutation'],
    ['combinations', 'Combinations', 'Choose k items in order of position, never going back.', 'O(k · C(n, k))', 'O(k)', 'i', 'subsets', 'Combinations;Combination Sum'],
    ['n-queens', 'N-Queens', 'Place one queen per row and undo on conflict.', 'O(n!)', 'O(n)', 'a', 'permutations', 'N-Queens;N-Queens II'],
    ['sudoku', 'Sudoku solver', 'Fill a cell, recurse, undo if stuck; E is the empty cells.', 'O(9^E)', 'O(E)', 'a', 'n-queens', 'Sudoku Solver;Valid Sudoku'],
    ['word-search', 'Word search', 'Walk the grid letter by letter, unmarking on the way back.', 'O(cells · 4^L)', 'O(L)', 'i', 'matrix dfs', 'Word Search;Word Search II'],
    ['generate-parentheses', 'Generate parentheses', 'Add an opener or closer only while the result can stay valid.', 'O(4^n / √n)', 'O(n)', 'i', 'stack', 'Generate Parentheses;Remove Invalid Parentheses'],
    ['flood-fill', 'Flood fill', 'Recolour a cell and then its matching neighbours.', 'O(cells)', 'O(cells)', 'b', 'matrix', 'Flood Fill;Surrounded Regions'],
  ]),
  ...group('Divide and conquer', null, [
    ['closest-pair', 'Closest pair of points', 'Solve each half, then check a narrow strip in the middle.', 'O(n log n)', 'O(n)', 'a', 'merge', 'K Closest Points to Origin;Find the Closest Pair of Points'],
    ['strassen', 'Strassen multiplication', 'Seven sub-products instead of eight for matrix blocks.', 'O(n^2.81)', 'O(n^2)', 'a', 'matrix', 'Matrix Multiplication;Sparse Matrix Multiplication'],
    ['fast-exponentiation', 'Fast exponentiation', 'Squares the base and halves the exponent.', 'O(log n)', 'O(1)', 'i', '', 'Pow(x, n);Super Pow', also('Math and number theory')],
    ['count-inversions', 'Count inversions', 'Merge sort counts pairs that are in the wrong order.', 'O(n log n)', 'O(n)', 'a', 'merge', 'Reverse Pairs;Count of Smaller Numbers After Self;Global and Local Inversions'],
  ]),
  ...group('Greedy', null, [
    ['activity-selection', 'Activity selection', 'Take the activity that ends first, again and again.', 'O(n log n)', 'O(1)', 'i', 'merge', 'Maximum Length of Pair Chain;Maximum Number of Events That Can Be Attended'],
    ['interval-scheduling', 'Interval scheduling', 'Sort by end to keep the most non-overlapping intervals.', 'O(n log n)', 'O(1)', 'i', 'activity-selection', 'Non-overlapping Intervals;Minimum Number of Arrows to Burst Balloons'],
    ['fractional-knapsack', 'Fractional knapsack', 'Take the best value per weight first, splitting the last item.', 'O(n log n)', 'O(1)', 'i', 'merge', 'Maximum Units on a Truck;Fractional Knapsack'],
    ['huffman-coding', 'Huffman coding', 'Join the two rarest symbols until one tree remains.', 'O(n log n)', 'O(n)', 'a', 'priority-queue binary-tree', 'Minimum Cost to Connect Sticks;Huffman Decoding'],
    ['jump-game', 'Jump game', 'Track the farthest place reachable.', 'O(n)', 'O(1)', 'i', 'static-array', 'Jump Game;Jump Game II'],
    ['gas-station', 'Gas station', 'Restart after any point where the tank runs dry.', 'O(n)', 'O(1)', 'i', 'static-array', 'Gas Station;Minimum Number of Refueling Stops'],
    ['minimum-platforms', 'Minimum platforms', 'Sweep arrivals and departures, tracking the most present at once.', 'O(n log n)', 'O(n)', 'i', 'merge two-pointers', 'Meeting Rooms II;Minimum Platforms'],
    ['coin-change-greedy', 'Coin change (canonical coins)', 'Take the largest coin that fits; right only for some coin sets.', 'O(amount / smallest coin)', 'O(1)', 'b', '', 'Lemonade Change;Assign Cookies'],
  ]),
  ...group(DP, null, [
    ['memoization-tabulation', 'Memoization and tabulation', 'Cache answers top down, or fill a table bottom up.', 'O(states)', 'O(states)', 'b', '', 'Fibonacci Number;Min Cost Climbing Stairs'],
    ['fibonacci', 'Fibonacci', 'Each term adds the two before it.', 'O(n)', 'O(n)', 'b', 'memoization-tabulation', 'Fibonacci Number;N-th Tribonacci Number'],
    ['climbing-stairs', 'Climbing stairs', 'Ways to a step are the ways to the two below.', 'O(n)', 'O(1)', 'b', 'fibonacci', 'Climbing Stairs;Min Cost Climbing Stairs'],
    ['house-robber', 'House robber', 'At each house, skip it or take it plus the best two back.', 'O(n)', 'O(1)', 'i', 'climbing-stairs', 'House Robber;House Robber II;Delete and Earn'],
    ['grid-paths', '2D grid paths', 'A cell is built from the cell above and the one to the left.', 'O(rows × cols)', 'O(cols)', 'i', 'climbing-stairs matrix', 'Unique Paths;Minimum Path Sum;Unique Paths II'],
    ['knapsack-01', '0/1 knapsack', 'Each item is taken or left, for every capacity W.', 'O(nW)', 'O(nW)', 'i', 'house-robber', 'Partition Equal Subset Sum;Target Sum;Ones and Zeroes'],
    ['knapsack-unbounded', 'Unbounded knapsack', 'Items may repeat, so capacities are filled upward.', 'O(nW)', 'O(W)', 'i', 'knapsack-01', 'Coin Change II;Combination Sum IV'],
    ['subset-sum', 'Subset sum', 'Which totals can be made from the items; S is the target.', 'O(nS)', 'O(S)', 'i', 'knapsack-01', 'Partition Equal Subset Sum;Last Stone Weight II'],
    ['lcs', 'Longest common subsequence', 'A table over both strings, matching or skipping.', 'O(nm)', 'O(nm)', 'i', 'grid-paths', 'Longest Common Subsequence;Uncrossed Lines'],
    ['lis', 'Longest increasing subsequence', 'Keep the smallest tail for each length and binary search it.', 'O(n log n)', 'O(n)', 'i', 'binary-search', 'Longest Increasing Subsequence;Russian Doll Envelopes'],
    ['coin-change', 'Coin change', 'Fewest coins for every amount up to the target.', 'O(amount × coins)', 'O(amount)', 'i', 'knapsack-unbounded', 'Coin Change;Perfect Squares'],
    ['matrix-chain', 'Matrix chain multiplication', 'Try every split of a range to find the cheapest order.', 'O(n^3)', 'O(n^2)', 'a', 'grid-paths', 'Burst Balloons;Minimum Score Triangulation of Polygon'],
    ['palindromic-substrings', 'Palindromic substrings', 'A palindrome is matching ends around a smaller palindrome.', 'O(n^2)', 'O(n^2)', 'i', 'anagram-palindrome', 'Palindromic Substrings;Longest Palindromic Subsequence'],
    ['partition-dp', 'Partition DP', 'Best way to cut a sequence, built from shorter prefixes.', 'O(n^2)', 'O(n)', 'a', 'matrix-chain', 'Palindrome Partitioning II;Word Break;Partition Array for Maximum Sum'],
    ['tree-dp', 'DP on trees', 'Each node combines the answers of its children.', 'O(n)', 'O(height)', 'a', 'tree-traversals house-robber', 'House Robber III;Binary Tree Maximum Path Sum'],
    ['bitmask-dp', 'Bitmask DP', 'A set of used items is a number, and each set is a state.', 'O(2^n · n^2)', 'O(2^n · n)', 'a', 'subsets-bitmask', 'Shortest Path Visiting All Nodes;Partition to K Equal Sum Subsets'],
    ['digit-dp', 'Digit DP', 'Counts numbers digit by digit, noting whether the limit still binds; d digits.', 'O(d · states)', 'O(d · states)', 'a', 'memoization-tabulation', 'Count Numbers with Unique Digits;Number of Digit One'],
    ['state-machine-dp', 'State machine DP (stocks)', 'A few states such as holding or not, updated per day.', 'O(n)', 'O(1)', 'i', 'house-robber', 'Best Time to Buy and Sell Stock with Cooldown;Best Time to Buy and Sell Stock III'],
  ]),
  ...group('Trees', null, [
    ['tree-traversals', 'Traversals (pre, in, post, level order)', 'Visit every node in a set order.', 'O(n)', 'O(height)', 'b', 'binary-tree', 'Binary Tree Inorder Traversal;Binary Tree Level Order Traversal'],
    ['tree-height-diameter', 'Height and diameter', 'Heights of the two subtrees give both.', 'O(n)', 'O(height)', 'b', 'tree-traversals', 'Maximum Depth of Binary Tree;Diameter of Binary Tree'],
    ['lca', 'Lowest common ancestor', 'The deepest node with both targets below it.', 'O(n)', 'O(height)', 'i', 'tree-traversals', 'Lowest Common Ancestor of a Binary Tree;Lowest Common Ancestor of a BST'],
    ['bst-insert', 'BST insert', 'Walk down from the root and attach at the empty place.', 'O(1)|O(log n)|O(n)', 'O(n)', 'i', 'bst', 'Insert into a Binary Search Tree;Convert Sorted Array to Binary Search Tree'],
    ['bst-operations', 'BST delete and validate', 'Removal relinks one path; validate with bounds.', 'O(log n)|O(log n)|O(n)', 'O(height)', 'i', 'bst', 'Delete Node in a BST;Validate Binary Search Tree'],
    ['avl-rotations', 'Balance checks and AVL rotations', 'Rotate where child heights differ by more than one.', 'O(1)|O(log n)|O(log n)', 'O(1)', 'a', 'avl-tree', 'Balanced Binary Tree;Convert Sorted List to Binary Search Tree'],
    ['tree-serialization', 'Serialize and deserialize', 'Write the tree with gaps marked, then read it back.', 'O(n)', 'O(n)', 'a', 'tree-traversals', 'Serialize and Deserialize Binary Tree;Serialize and Deserialize BST'],
    ['path-sum', 'Path sum', 'Carry a running total down each branch.', 'O(n)', 'O(height)', 'b', 'tree-traversals', 'Path Sum;Path Sum II;Path Sum III'],
    ['tree-views', 'Left, right and top views', 'Keep the first node seen at each depth or column.', 'O(n)', 'O(n)', 'i', 'tree-traversals', 'Binary Tree Right Side View;Vertical Order Traversal of a Binary Tree'],
    ['morris-traversal', 'Morris traversal', 'Borrows empty links to traverse without a stack.', 'O(n)', 'O(1)', 'a', 'tree-traversals', 'Binary Tree Inorder Traversal;Recover Binary Search Tree'],
    ['cartesian-tree', 'Cartesian tree', 'A heap by value that reads in array order.', 'O(n)', 'O(n)', 'a', 'monotonic-stack binary-tree', 'Maximum Binary Tree;Sum of Subarray Minimums'],
  ]),
  ...group('Graphs', null, [
    ['bfs', 'Breadth-first search', 'Explore in rings from the start with a queue.', 'O(V + E)', 'O(V)', 'b', 'adjacency-list queue', 'Binary Tree Level Order Traversal;Word Ladder;Open the Lock'],
    ['dfs', 'Depth-first search', 'Go as far as possible, then back up.', 'O(V + E)', 'O(V)', 'b', 'adjacency-list stack', 'Keys and Rooms;All Paths From Source to Target'],
    ['topological-kahn', 'Topological sort (Kahn)', 'Repeatedly take a vertex with no incoming edges.', 'O(V + E)', 'O(V)', 'i', 'dag bfs', 'Course Schedule II;Alien Dictionary'],
    ['topological-dfs', 'Topological sort (DFS)', 'Reverse the order in which vertices finish.', 'O(V + E)', 'O(V)', 'i', 'dag dfs', 'Course Schedule;Sequence Reconstruction'],
    ['cycle-detection', 'Cycle detection', 'An edge back to a vertex still being explored closes a cycle.', 'O(V + E)', 'O(V)', 'i', 'dfs', 'Course Schedule;Redundant Connection;Find Eventual Safe States'],
    ['connected-components', 'Connected components', 'Search from every unvisited vertex.', 'O(V + E)', 'O(V)', 'b', 'dfs', 'Number of Provinces;Number of Connected Components in an Undirected Graph'],
    ['bipartite-check', 'Bipartite check', 'Colour neighbours oppositely and watch for a clash.', 'O(V + E)', 'O(V)', 'i', 'bfs', 'Is Graph Bipartite?;Possible Bipartition'],
    ['dijkstra', 'Dijkstra', 'Settle the nearest vertex, then relax its edges; no negative weights.', 'O((V + E) log V)', 'O(V)', 'i', 'weighted-graph priority-queue bfs', 'Network Delay Time;Path With Minimum Effort;Cheapest Flights Within K Stops'],
    ['bellman-ford', 'Bellman-Ford', 'Relax every edge V - 1 times; finds negative cycles.', 'O(E)|O(VE)|O(VE)', 'O(V)', 'i', 'weighted-graph', 'Cheapest Flights Within K Stops;Network Delay Time'],
    ['floyd-warshall', 'Floyd-Warshall', 'Let each vertex in turn serve as a stopover.', 'O(V^3)', 'O(V^2)', 'i', 'adjacency-matrix', 'Find the City With the Smallest Number of Neighbors at a Threshold Distance;Evaluate Division'],
    ['a-star', 'A* search', 'Dijkstra steered by a guess of the distance left.', 'O(E)|O((V + E) log V)|O((V + E) log V)', 'O(V)', 'a', 'dijkstra', 'Shortest Path in Binary Matrix;Sliding Puzzle'],
    ['prim', 'Prim', 'Grow one tree by its cheapest outgoing edge.', 'O((V + E) log V)', 'O(V)', 'i', 'weighted-graph priority-queue', 'Min Cost to Connect All Points;Connecting Cities With Minimum Cost'],
    ['kruskal', 'Kruskal', 'Add edges from cheapest, skipping those that close a cycle.', 'O(E log E)', 'O(V)', 'i', 'weighted-graph union-find', 'Min Cost to Connect All Points;Optimize Water Distribution in a Village'],
    ['bridges-articulation', 'Bridges and articulation points', 'Low-link numbers show which edge or vertex holds parts together.', 'O(V + E)', 'O(V)', 'a', 'dfs', 'Critical Connections in a Network;Minimum Number of Days to Disconnect Island'],
    ['scc-tarjan', 'Tarjan SCC', 'One depth-first search with low-link numbers and a stack.', 'O(V + E)', 'O(V)', 'a', 'dfs', 'Critical Connections in a Network;Find Eventual Safe States'],
    ['scc-kosaraju', 'Kosaraju SCC', 'Two searches, the second on reversed edges.', 'O(V + E)', 'O(V + E)', 'a', 'topological-dfs', 'Course Schedule IV;Maximum Employees to Be Invited to a Meeting'],
    ['max-flow-ford-fulkerson', 'Max flow (Ford-Fulkerson)', 'Push flow along any path with spare room; F is the flow.', 'O(E · F)', 'O(V + E)', 'a', 'weighted-graph dfs', 'Maximum Flow;Maximum Students Taking Exam'],
    ['max-flow-edmonds-karp', 'Max flow (Edmonds-Karp)', 'Ford-Fulkerson that always takes the shortest path.', 'O(VE^2)', 'O(V + E)', 'a', 'max-flow-ford-fulkerson bfs', 'Maximum Flow;Maximum Bipartite Matching'],
    ['grid-bfs', 'Grid BFS (islands, rotting oranges)', 'A grid is a graph whose neighbours are the four sides.', 'O(cells)', 'O(cells)', 'i', 'bfs matrix', 'Number of Islands;Rotting Oranges;01 Matrix'],
    ['dag-shortest-path', 'Shortest path in a DAG', 'Relax edges in topological order.', 'O(V + E)', 'O(V)', 'i', 'topological-dfs', 'Longest Increasing Path in a Matrix;Parallel Courses III'],
    ['eulerian-path', 'Eulerian path', 'Use every edge exactly once (Hierholzer).', 'O(V + E)', 'O(V + E)', 'a', 'dfs', 'Reconstruct Itinerary;Valid Arrangement of Pairs'],
    ['hamiltonian-path', 'Hamiltonian path', 'Visit every vertex exactly once; hard in general.', 'O(2^n · n^2)', 'O(2^n · n)', 'a', 'bitmask-dp', 'Shortest Path Visiting All Nodes;Unique Paths III'],
    ['zero-one-bfs', '0-1 BFS', 'A deque puts free edges in front.', 'O(V + E)', 'O(V)', 'a', 'bfs deque', 'Minimum Obstacle Removal to Reach Corner;Minimum Cost to Make at Least One Valid Path in a Grid'],
  ]),
  ...group('Linked list', null, [
    ['reverse-list', 'Reverse a list', 'Turn each pointer around in one pass.', 'O(n)', 'O(1)', 'b', 'singly-linked-list', 'Reverse Linked List;Reverse Linked List II'],
    ['floyd-cycle', 'Detect a cycle (Floyd)', 'A fast and a slow pointer meet if there is a loop.', 'O(n)', 'O(1)', 'i', 'singly-linked-list two-pointers', 'Linked List Cycle;Linked List Cycle II;Find the Duplicate Number'],
    ['middle-of-list', 'Find the middle', 'The slow pointer is halfway when the fast one ends.', 'O(n)', 'O(1)', 'b', 'singly-linked-list', 'Middle of the Linked List;Palindrome Linked List'],
    ['merge-two-lists', 'Merge two sorted lists', 'Always link the smaller head next.', 'O(n + m)', 'O(1)', 'b', 'singly-linked-list', 'Merge Two Sorted Lists;Add Two Numbers'],
    ['remove-nth-from-end', 'Remove the n-th from the end', 'Two pointers n apart find it in one pass.', 'O(n)', 'O(1)', 'i', 'singly-linked-list two-pointers', 'Remove Nth Node From End of List;Swapping Nodes in a Linked List'],
    ['list-intersection', 'Intersection of two lists', 'Walk both lists so that each covers the same length.', 'O(n + m)', 'O(1)', 'i', 'singly-linked-list two-pointers', 'Intersection of Two Linked Lists;Linked List Cycle'],
  ]),
  ...group('Stack and queue', null, [
    ['valid-parentheses', 'Valid parentheses', 'Each closer must match the latest opener.', 'O(n)', 'O(n)', 'b', 'stack', 'Valid Parentheses;Longest Valid Parentheses'],
    ['min-stack', 'Min stack', 'Keeps the smallest so far beside each item.', 'O(1)', 'O(n)', 'i', 'stack', 'Min Stack;Max Stack'],
    ['largest-rectangle', 'Largest rectangle in a histogram', 'A rising stack of bars gives each its widest reach.', 'O(n)', 'O(n)', 'a', 'monotonic-stack', 'Largest Rectangle in Histogram;Maximal Rectangle'],
    ['sliding-window-maximum', 'Sliding window maximum', 'A deque holds the candidates for the current window.', 'O(n)', 'O(k)', 'a', 'monotonic-deque', 'Sliding Window Maximum;Constrained Subsequence Sum'],
    ['expression-evaluation', 'Expression evaluation', 'Stacks hold values and operators until precedence allows.', 'O(n)', 'O(n)', 'i', 'stack', 'Evaluate Reverse Polish Notation;Basic Calculator'],
    ['queue-using-stacks', 'Queue using stacks', 'Pouring one stack into another reverses the order.', 'O(1)|O(1)|O(n)', 'O(n)', 'b', 'stack queue', 'Implement Queue using Stacks;Implement Stack using Queues'],
  ]),
  ...group('Heap and priority queue', null, [
    ['top-k', 'Top K elements', 'A heap of size k keeps only the best.', 'O(n log k)', 'O(k)', 'i', 'heap', 'Top K Frequent Elements;K Closest Points to Origin'],
    ['merge-k-lists', 'Merge K sorted lists', 'A heap of the heads picks the next; N is all items.', 'O(N log k)', 'O(k)', 'a', 'heap merge-two-lists', 'Merge k Sorted Lists;Smallest Range Covering Elements from K Lists'],
    ['median-stream', 'Median of a stream', 'Two heaps hold the lower and upper halves.', 'O(log n)', 'O(n)', 'a', 'heap', 'Find Median from Data Stream;Sliding Window Median'],
    ['task-scheduler', 'Task scheduler', 'Run the most frequent waiting task, respecting the cooldown.', 'O(n)', 'O(1)', 'i', 'priority-queue frequency-count', 'Task Scheduler;Reorganize String'],
  ]),
  ...group('Bit manipulation', null, [
    ['single-number', 'Single number', 'XOR cancels pairs.', 'O(n)', 'O(1)', 'b', 'xor-tricks', 'Single Number;Single Number II'],
    ['power-of-two', 'Power of two', 'A power of two has one bit set.', 'O(1)', 'O(1)', 'b', '', 'Power of Two;Power of Four'],
    ['count-set-bits', 'Count set bits', 'Each x & (x - 1) removes one set bit.', 'O(1)|O(set bits)|O(set bits)', 'O(1)', 'b', '', 'Number of 1 Bits;Counting Bits'],
    ['subsets-bitmask', 'Subsets via bitmask', 'Each number below 2^n names one subset.', 'O(n · 2^n)', 'O(1)', 'i', 'subsets', 'Subsets;Maximum Product of Word Lengths'],
    ['xor-tricks', 'XOR tricks', 'x ^ x is 0 and x ^ 0 is x.', 'O(n)', 'O(1)', 'b', '', 'Missing Number;Single Number III'],
  ]),
  ...group('Math and number theory', null, [
    ['gcd-lcm', 'GCD and LCM', 'Euclid replaces the larger by the remainder.', 'O(1)|O(log n)|O(log n)', 'O(1)', 'b', '', 'Greatest Common Divisor of Strings;Water and Jug Problem'],
    ['sieve', 'Sieve of Eratosthenes', 'Cross out the multiples of each prime.', 'O(n log log n)', 'O(n)', 'i', 'static-array', 'Count Primes;Closest Prime Numbers in Range'],
    ['modular-arithmetic', 'Modular arithmetic', 'Keep numbers small by taking remainders as you go.', 'O(1)', 'O(1)', 'i', 'gcd-lcm', 'Pow(x, n);Subarray Sums Divisible by K'],
    ['prime-factorization', 'Prime factorization', 'Divide out each factor up to the square root.', 'O(log n)|O(√n)|O(√n)', 'O(log n)', 'i', 'sieve', 'Ugly Number;2 Keys Keyboard'],
    ['combinatorics', 'Combinatorics (nCr)', 'Build choices from Pascal\'s rule or factorials.', 'O(nr)', 'O(r)', 'i', 'modular-arithmetic', 'Pascal\'s Triangle;Unique Paths'],
    ['catalan', 'Catalan numbers', 'Counts balanced shapes such as trees and bracket strings.', 'O(n^2)', 'O(n)', 'a', 'combinatorics', 'Unique Binary Search Trees;Generate Parentheses'],
  ]),
  ...group('Geometry and advanced', null, [
    ['convex-hull', 'Convex hull', 'Sort the points and keep only the outward turns.', 'O(n log n)', 'O(n)', 'a', 'stack merge', 'Erect the Fence;Largest Triangle Area'],
    ['line-sweep', 'Line sweep', 'Process events in order along one axis.', 'O(n log n)', 'O(n)', 'a', 'merge-intervals', 'The Skyline Problem;My Calendar III'],
    ['interval-tree', 'Interval tree', 'A search tree of intervals that finds overlaps.', 'O(log n)|O(log n + k)|O(n)', 'O(n)', 'a', 'bst', 'My Calendar I;Range Module'],
    ['sqrt-decomposition', 'Sqrt decomposition', 'Blocks of √n answers trade speed for simplicity.', 'O(1)|O(√n)|O(√n)', 'O(√n)', 'a', 'prefix-sum', 'Range Sum Query - Mutable;Online Majority Element In Subarray'],
    ['mos-algorithm', 'Mo\'s algorithm', 'Orders offline queries so the window moves little.', 'O((n + q)√n)', 'O(n)', 'a', 'sqrt-decomposition sliding-window', 'XOR Queries of a Subarray;Online Majority Element In Subarray'],
    ['randomized', 'Randomized algorithms', 'Random choices make bad inputs unlikely; sampling shown.', 'O(1)', 'O(1)', 'i', '', 'Linked List Random Node;Shuffle an Array;Random Pick with Weight'],
  ]),
]

export const findEntry = (id) => catalog.find((entry) => entry.id === id)
/** Whether the entry is listed under a category, its own or one it also belongs to. */
export const inCategory = (entry, category) => entry.category === category || entry.alsoIn.includes(category)
