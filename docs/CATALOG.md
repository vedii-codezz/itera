# Itera: DSA catalog

Made from `src/data/catalog.js`; a test fails if the two differ. To rebuild:

    node -e "import('./src/data/catalogMarkdown.js').then((m) => require('fs').writeFileSync('docs/CATALOG.md', m.catalogMarkdown()))"

Status: **visualized** runs in the Visualizer, **sketch** is covered by an Approach Sketch pattern,
**planned** has a page only. Times are best / average / worst; for a data structure they are for the
operation named in the idea. An entry that belongs to two categories is listed once, under its first.

## Linear data structures

### Array

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Static array | planned | beginner | Fixed-size block of slots, read by index in one step. | O(1) / O(1) / O(1) | O(n) |  | Running Sum of 1d Array; Concatenation of Array |
| Dynamic array | planned | beginner | Grows by copying into a bigger block, so appending is cheap on average. | O(1) / O(1) / O(n) | O(n) | static-array | Design Dynamic Array; Remove Element |
| 2D array (matrix) | planned | beginner | Rows and columns, read by two indices. | O(1) / O(1) / O(1) | O(rows × cols) | static-array | Transpose Matrix; Richest Customer Wealth |

### String

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| String | planned | beginner | A sequence of characters, read by index. | O(1) / O(1) / O(1) | O(n) | static-array | Reverse String; Valid Anagram |

### Linked list

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Singly linked list | visualized | beginner | Nodes each point to the next; insert at the head in one step. | O(1) / O(1) / O(1) | O(n) |  | Design Linked List; Delete Node in a Linked List |
| Doubly linked list | planned | intermediate | Nodes point both ways, so a known node is removed in one step. | O(1) / O(1) / O(1) | O(n) | singly-linked-list | Design Browser History; Flatten a Multilevel Doubly Linked List |
| Circular linked list | planned | intermediate | The last node points back to the first; insert after a node in one step. | O(1) / O(1) / O(1) | O(n) | singly-linked-list | Insert into a Sorted Circular Linked List; Josephus Problem |

### Stack

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Stack | visualized | beginner | Last in, first out; push and pop at one end. | O(1) / O(1) / O(1) | O(n) | static-array | Valid Parentheses; Baseball Game |
| Monotonic stack | sketch | intermediate | A stack kept in order, popping what can no longer be an answer; over n items. | O(n) / O(n) / O(n) | O(n) | stack | Next Greater Element; Daily Temperatures; Largest Rectangle in Histogram |

### Queue

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Queue | visualized | beginner | First in, first out; add at the back, take from the front. | O(1) / O(1) / O(1) | O(n) | static-array | Number of Recent Calls; Time Needed to Buy Tickets |
| Circular queue | planned | intermediate | A queue in a fixed array whose ends wrap around. | O(1) / O(1) / O(1) | O(k) | queue | Design Circular Queue; Gas Station |
| Deque | planned | intermediate | Add and remove at both ends. | O(1) / O(1) / O(1) | O(n) | queue | Design Circular Deque; Design Front Middle Back Queue |
| Priority queue | planned | intermediate | Always takes the most urgent item first; usually a heap. | O(1) / O(log n) / O(log n) | O(n) | heap | Last Stone Weight; Kth Largest Element in a Stream |
| Monotonic deque | planned | advanced | A deque kept in order, so the best of a moving window is at the front; over n items. | O(n) / O(n) / O(n) | O(k) | deque | Sliding Window Maximum; Shortest Subarray with Sum at Least K |

### Hash table

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Hash set | planned | beginner | Remembers which keys were seen; lookup is usually one step. | O(1) / O(1) / O(n) | O(n) | static-array | Contains Duplicate; Intersection of Two Arrays |
| Hash map | sketch | beginner | Stores a value under each key; lookup is usually one step. | O(1) / O(1) / O(n) | O(n) | hash-set | Two Sum; Isomorphic Strings |
| Collision handling: chaining | visualized | intermediate | Keys that land in the same bucket share a list; lookup walks it. | O(1) / O(1) / O(n) | O(n + buckets) | hash-map, singly-linked-list | Design HashMap; Design HashSet |
| Collision handling: open addressing | planned | intermediate | A taken slot sends the key to the next free one; lookup follows the same path. | O(1) / O(1) / O(n) | O(slots) | hash-map | Design HashMap; First Missing Positive |
| Collision handling: double hashing | planned | advanced | A second hash sets the step between probes, which spreads clusters. | O(1) / O(1) / O(n) | O(slots) | hash-open-addressing | Design HashMap; Design HashSet |

## Non-linear data structures

### Trees

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Binary tree | planned | beginner | Each node has at most two children; a search may visit every node. | O(1) / O(n) / O(n) | O(n) | singly-linked-list | Maximum Depth of Binary Tree; Invert Binary Tree; Same Tree |
| Binary search tree | planned | beginner | Smaller keys go left, larger right; search follows one path. | O(1) / O(log n) / O(n) | O(n) | binary-tree, binary-search | Search in a Binary Search Tree; Kth Smallest Element in a BST |
| AVL tree | planned | advanced | A search tree that rotates to keep child heights within one. | O(1) / O(log n) / O(log n) | O(n) | bst | Balanced Binary Tree; Balance a Binary Search Tree |
| Red-black tree | planned | advanced | A search tree balanced by node colours, with few rotations per change. | O(1) / O(log n) / O(log n) | O(n) | bst | My Calendar I; Count of Smaller Numbers After Self |
| B-tree | planned | advanced | Wide nodes keep the tree shallow, which suits disks; search shown. | O(1) / O(log n) / O(log n) | O(n) | bst | Design an In-Memory Database; Range Module |
| Heap | planned | intermediate | A tree in an array where each parent beats its children; insert and remove shown. | O(1) / O(log n) / O(log n) | O(n) | binary-tree | Kth Largest Element in an Array; Last Stone Weight |
| Trie | planned | intermediate | A tree of characters; finding a word of length m takes m steps. | O(m) / O(m) / O(m) | O(total characters) | binary-tree, string | Implement Trie; Word Search II; Replace Words |
| Segment tree | planned | advanced | Each node sums a range, so a range query or an update is logarithmic. | O(1) / O(log n) / O(log n) | O(n) | binary-tree | Range Sum Query - Mutable; Count of Range Sum |
| Fenwick tree | planned | advanced | A compact array of partial sums for prefix queries and updates. | O(1) / O(log n) / O(log n) | O(n) | prefix-sum | Range Sum Query - Mutable; Count of Smaller Numbers After Self |
| N-ary tree | planned | intermediate | Each node may have any number of children; a search may visit all. | O(n) / O(n) / O(n) | O(n) | binary-tree | Maximum Depth of N-ary Tree; N-ary Tree Level Order Traversal |
| Suffix tree | planned | advanced | A compressed trie of every suffix; finds a pattern of length m in m steps. | O(m) / O(m) / O(m) | O(n) | trie | Longest Duplicate Substring; Number of Distinct Substrings |
| Sparse table | planned | advanced | Precomputes ranges of power-of-two length; minimum queries take one step. | O(1) / O(1) / O(1) | O(n log n) | static-array | Range Minimum Query; Longest Continuous Subarray With Limit |

### Graphs

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Directed graph | planned | beginner | Edges have a direction; visiting everything costs vertices plus edges. | O(V + E) / O(V + E) / O(V + E) | O(V + E) |  | Find the Town Judge; Course Schedule |
| Undirected graph | planned | beginner | Edges go both ways; visiting everything costs vertices plus edges. | O(V + E) / O(V + E) / O(V + E) | O(V + E) |  | Find if Path Exists in Graph; Find Center of Star Graph |
| Weighted graph | planned | beginner | Each edge carries a cost. | O(V + E) / O(V + E) / O(V + E) | O(V + E) | directed-graph | Network Delay Time; Min Cost to Connect All Points |
| Adjacency list | planned | beginner | Each vertex lists its neighbours; compact for sparse graphs. | O(1) / O(degree) / O(V) | O(V + E) | undirected-graph | Clone Graph; Keys and Rooms |
| Adjacency matrix | planned | beginner | A table of vertex pairs; testing an edge takes one step. | O(1) / O(1) / O(1) | O(V^2) | undirected-graph, matrix | Number of Provinces; Find the Town Judge |
| Directed acyclic graph | planned | intermediate | A directed graph with no cycles, so its vertices can be ordered. | O(V + E) / O(V + E) / O(V + E) | O(V + E) | directed-graph | All Paths From Source to Target; Course Schedule II |

### Other structures

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Disjoint set union | planned | intermediate | Merges groups and tells whether two items share one, almost in constant time. | O(1) / O(α(n)) / O(α(n)) | O(n) | static-array | Number of Provinces; Redundant Connection; Accounts Merge |
| Bloom filter | planned | advanced | Bits set by several hashes answer "surely not" or "maybe"; k hashes per lookup. | O(k) / O(k) / O(k) | O(bits) | hash-set | Design HashSet; Web Crawler |
| LRU cache | planned | intermediate | A hash map and a doubly linked list drop the least recently used item in one step. | O(1) / O(1) / O(1) | O(capacity) | hash-map, doubly-linked-list | LRU Cache; LFU Cache |

## Sorting

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Bubble Sort | visualized | beginner | Swaps neighbours that are out of order until a pass makes no swap. (stable, in place) | O(n) / O(n^2) / O(n^2) | O(1) |  | Sort an Array; Sort Colors |
| Selection Sort | visualized | beginner | Picks the smallest remaining value and swaps it into place. (not stable, in place) | O(n^2) / O(n^2) / O(n^2) | O(1) |  | Sort an Array; Height Checker |
| Insertion Sort | visualized | beginner | Shifts larger values right to drop each value into the sorted part. (stable, in place) | O(n) / O(n^2) / O(n^2) | O(1) |  | Insertion Sort List; Sort an Array |
| Merge Sort | visualized | intermediate | Sorts each half, then merges them. (stable, not in place) | O(n log n) / O(n log n) / O(n log n) | O(n) |  | Sort List; Merge Sorted Array; Reverse Pairs |
| Quick Sort | visualized | intermediate | Puts a pivot in place, then sorts each side. (not stable, in place) | O(n log n) / O(n log n) / O(n^2) | O(n) |  | Sort an Array; Sort Colors |
| Heap Sort | visualized | intermediate | Builds a max heap, then moves the largest to the end again and again. (not stable, in place) | O(n log n) / O(n log n) / O(n log n) | O(1) | heap | Sort an Array; Kth Largest Element in an Array |
| Counting Sort | visualized | intermediate | Counts each value in a small range, then writes them out in order. (stable, not in place) | O(n + k) / O(n + k) / O(n + k) | O(n + k) | static-array | Sort Colors; Height Checker; Relative Sort Array |
| Radix Sort | planned | intermediate | Sorts by one digit at a time with a stable pass. (stable, not in place) | O(d(n + b)) / O(d(n + b)) / O(d(n + b)) | O(n + b) | counting-sort | Maximum Gap; Sort an Array |
| Bucket Sort | planned | intermediate | Spreads values into ranges, sorts each and joins them. (stable, not in place) | O(n + k) / O(n + k) / O(n^2) | O(n + k) | insertion | Top K Frequent Elements; Maximum Gap |
| Shell Sort | planned | intermediate | Insertion sort over shrinking gaps, so values travel far early; times depend on the gaps. (not stable, in place) | O(n log n) / O(n^1.5) / O(n^2) | O(1) | insertion | Sort an Array; Sort an Array by Parity |
| Tim Sort | planned | advanced | Finds runs that are already ordered, extends them by insertion and merges them. (stable, not in place) | O(n) / O(n log n) / O(n log n) | O(n) | insertion, merge | Merge Intervals; Sort an Array |

## Searching

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Linear Search | planned | beginner | Checks every value in turn. | O(1) / O(n) / O(n) | O(1) |  | Find Numbers with Even Number of Digits; Richest Customer Wealth |
| Binary Search | visualized | beginner | Halves a sorted range around the middle value. | O(1) / O(log n) / O(log n) | O(1) |  | Binary Search; Search Insert Position; Search in Rotated Sorted Array |
| Binary search on the answer | sketch | intermediate | Halves the range of possible answers with a yes-or-no test; R is that range. | O(n log R) / O(n log R) / O(n log R) | O(1) | binary-search | Koko Eating Bananas; Capacity To Ship Packages Within D Days; Split Array Largest Sum |
| Lower and upper bound | planned | intermediate | Finds the first position not less than, or greater than, a value. | O(log n) / O(log n) / O(log n) | O(1) | binary-search | Find First and Last Position of Element in Sorted Array; Search Insert Position |
| Jump Search | planned | intermediate | Jumps ahead in blocks of √n, then scans one block. | O(1) / O(√n) / O(√n) | O(1) | linear-search | Search Insert Position; Guess Number Higher or Lower |
| Interpolation Search | planned | advanced | Guesses the position from the value, for evenly spread sorted data. | O(1) / O(log log n) / O(n) | O(1) | binary-search | Binary Search; Kth Missing Positive Number |
| Exponential Search | planned | intermediate | Doubles a bound until it passes the target, then binary searches. | O(1) / O(log n) / O(log n) | O(1) | binary-search | Search in a Sorted Array of Unknown Size; Find in Mountain Array |
| Ternary Search | planned | intermediate | Cuts the range in three to find the peak of a rise-then-fall. | O(log n) / O(log n) / O(log n) | O(1) | binary-search | Peak Index in a Mountain Array; Find Peak Element |

## Array techniques

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Kadane’s Algorithm | visualized | intermediate | Keeps the best sum ending here to find the largest run. | O(n) / O(n) / O(n) | O(1) |  | Maximum Subarray; Maximum Sum Circular Subarray; Maximum Product Subarray |
| Two pointers | sketch | beginner | Two indices move toward each other or together. | O(n) / O(n) / O(n) | O(1) | static-array | Container With Most Water; 3Sum; Remove Duplicates from Sorted Array |
| Sliding window | sketch | intermediate | A stretch of neighbours slides along, updated instead of recounted. | O(n) / O(n) / O(n) | O(k) | two-pointers | Longest Substring Without Repeating Characters; Minimum Window Substring |
| Fixed-size window | sketch | beginner | Adds the entering value and drops the leaving one. | O(n) / O(n) / O(n) | O(1) | sliding-window | Maximum Average Subarray I; Contains Duplicate II |
| Variable-size window | sketch | intermediate | Grows to include, shrinks while the rule is broken. | O(n) / O(n) / O(n) | O(k) | sliding-window | Minimum Size Subarray Sum; Fruit Into Baskets |
| Prefix sum | sketch | beginner | Running totals answer any range sum by subtraction; n to build. | O(n) / O(n) / O(n) | O(n) | static-array | Range Sum Query - Immutable; Find Pivot Index |
| Difference array | planned | intermediate | Records changes at range ends, then one pass applies them all. | O(n + updates) / O(n + updates) / O(n + updates) | O(n) | prefix-sum | Range Addition; Corporate Flight Bookings; Car Pooling |
| Dutch national flag | planned | intermediate | Three pointers split values into three groups in one pass. | O(n) / O(n) / O(n) | O(1) | two-pointers | Sort Colors; Move Zeroes |
| Boyer-Moore voting | planned | intermediate | A candidate and a counter find the majority value. | O(n) / O(n) / O(n) | O(1) | static-array | Majority Element; Majority Element II |
| Cyclic sort | planned | intermediate | Swaps each value of 1..n into its own slot. | O(n) / O(n) / O(n) | O(1) | static-array | Missing Number; Find All Numbers Disappeared in an Array; First Missing Positive |
| Merge intervals | planned | intermediate | Sort by start, then join those that overlap. | O(n log n) / O(n log n) / O(n log n) | O(n) | merge | Merge Intervals; Insert Interval; Meeting Rooms II |
| Next greater element | sketch | intermediate | A stack of waiting values is answered by the first larger one. | O(n) / O(n) / O(n) | O(n) | monotonic-stack | Next Greater Element I; Next Greater Element II |
| Array rotation | planned | beginner | Three reversals rotate in place. | O(n) / O(n) / O(n) | O(1) | two-pointers | Rotate Array; Rotate List |
| Matrix traversal (spiral, rotate) | planned | intermediate | Walks the layers of a grid, or turns it in place. | O(rows × cols) / O(rows × cols) / O(rows × cols) | O(1) | matrix | Spiral Matrix; Rotate Image; Set Matrix Zeroes |
| 2D prefix sum | planned | intermediate | Totals from the corner give any rectangle in one step. | O(rows × cols) / O(rows × cols) / O(rows × cols) | O(rows × cols) | prefix-sum, matrix | Range Sum Query 2D - Immutable; Matrix Block Sum |
| Subarray problems | planned | intermediate | Choose between window, prefix sum and Kadane by what the values allow. | O(n) / O(n) / O(n) | O(n) | prefix-sum, sliding-window, kadane | Subarray Product Less Than K; Maximum Product Subarray; Subarray Sums Divisible by K |
| K-th largest (quickselect) | planned | intermediate | Partitions like quick sort, but follows only one side. | O(n) / O(n) / O(n^2) | O(1) | quick | Kth Largest Element in an Array; K Closest Points to Origin |

## String algorithms

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Knuth-Morris-Pratt | planned | advanced | A failure table lets a mismatch skip without rereading text. | O(n + m) / O(n + m) / O(n + m) | O(m) | string | Find the Index of the First Occurrence in a String; Shortest Palindrome |
| Rabin-Karp | planned | intermediate | Compares rolling hashes before comparing characters. | O(n + m) / O(n + m) / O(nm) | O(1) | rolling-hash | Repeated DNA Sequences; Longest Duplicate Substring |
| Z algorithm | planned | advanced | For every position, how far it matches the start of the string. | O(n) / O(n) / O(n) | O(n) | string | Find the Index of the First Occurrence in a String; Sum of Scores of Built Strings |
| Manacher | planned | advanced | Reuses mirrored palindromes to find the longest one in one pass. | O(n) / O(n) / O(n) | O(n) | string | Longest Palindromic Substring; Palindromic Substrings |
| Rolling hash | planned | intermediate | Updates a substring hash in one step as the window moves. | O(n) / O(n) / O(n) | O(1) | string, hash-map | Repeated DNA Sequences; Longest Happy Prefix |
| Anagram and palindrome patterns | planned | beginner | Letter counts and two ends settle most cases. | O(n) / O(n) / O(n) | O(1) | string, two-pointers | Valid Anagram; Valid Palindrome; Find All Anagrams in a String |
| Longest common prefix | planned | beginner | Compares position by position until words differ; S is all characters. | O(S) / O(S) / O(S) | O(1) | string | Longest Common Prefix; Longest Common Suffix Queries |
| String compression | planned | beginner | Writes each run of a character with its length. | O(n) / O(n) / O(n) | O(1) | string | String Compression; Count and Say |
| Edit distance | planned | advanced | A table of the fewest inserts, deletes and replaces. | O(nm) / O(nm) / O(nm) | O(nm) | string, lcs | Edit Distance; Delete Operation for Two Strings; One Edit Distance |

## Hashing patterns

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Frequency count | sketch | beginner | Counts how often each item appears. | O(n) / O(n) / O(n) | O(n) | hash-map | First Unique Character in a String; Top K Frequent Elements |
| Two Sum | visualized | beginner | Looks up the partner of each value among those seen. | O(n) / O(n) / O(n) | O(n) | hash-map | Two Sum; 4Sum II |
| Grouping anagrams | planned | intermediate | Words with the same letter counts share a key; k is the word length. | O(nk) / O(nk) / O(nk) | O(nk) | hash-map, anagram-palindrome | Group Anagrams; Group Shifted Strings |
| Subarray sum equals K | sketch | intermediate | Looks up how many earlier prefix sums complete the total. | O(n) / O(n) / O(n) | O(n) | prefix-sum, hash-map | Subarray Sum Equals K; Continuous Subarray Sum |
| Longest consecutive sequence | planned | intermediate | Starts counting only at the first number of a run. | O(n) / O(n) / O(n) | O(n) | hash-set | Longest Consecutive Sequence; Longest Harmonious Subsequence |
| Duplicates | sketch | beginner | A set of seen values spots a repeat at once. | O(n) / O(n) / O(n) | O(n) | hash-set | Contains Duplicate; Find All Duplicates in an Array |

## Recursion and backtracking

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Subsets | planned | intermediate | Take or leave each item. | O(n · 2^n) / O(n · 2^n) / O(n · 2^n) | O(n) |  | Subsets; Subsets II |
| Permutations | planned | intermediate | Choose each unused item for the next place. | O(n · n!) / O(n · n!) / O(n · n!) | O(n) | subsets | Permutations; Permutations II; Next Permutation |
| Combinations | planned | intermediate | Choose k items in order of position, never going back. | O(k · C(n, k)) / O(k · C(n, k)) / O(k · C(n, k)) | O(k) | subsets | Combinations; Combination Sum |
| N-Queens | planned | advanced | Place one queen per row and undo on conflict. | O(n!) / O(n!) / O(n!) | O(n) | permutations | N-Queens; N-Queens II |
| Sudoku solver | planned | advanced | Fill a cell, recurse, undo if stuck; E is the empty cells. | O(9^E) / O(9^E) / O(9^E) | O(E) | n-queens | Sudoku Solver; Valid Sudoku |
| Word search | planned | intermediate | Walk the grid letter by letter, unmarking on the way back. | O(cells · 4^L) / O(cells · 4^L) / O(cells · 4^L) | O(L) | matrix, dfs | Word Search; Word Search II |
| Generate parentheses | planned | intermediate | Add an opener or closer only while the result can stay valid. | O(4^n / √n) / O(4^n / √n) / O(4^n / √n) | O(n) | stack | Generate Parentheses; Remove Invalid Parentheses |
| Flood fill | planned | beginner | Recolour a cell and then its matching neighbours. | O(cells) / O(cells) / O(cells) | O(cells) | matrix | Flood Fill; Surrounded Regions |

## Divide and conquer

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Closest pair of points | planned | advanced | Solve each half, then check a narrow strip in the middle. | O(n log n) / O(n log n) / O(n log n) | O(n) | merge | K Closest Points to Origin; Find the Closest Pair of Points |
| Strassen multiplication | planned | advanced | Seven sub-products instead of eight for matrix blocks. | O(n^2.81) / O(n^2.81) / O(n^2.81) | O(n^2) | matrix | Matrix Multiplication; Sparse Matrix Multiplication |
| Fast exponentiation | planned | intermediate | Squares the base and halves the exponent. | O(log n) / O(log n) / O(log n) | O(1) |  | Pow(x, n); Super Pow |
| Count inversions | planned | advanced | Merge sort counts pairs that are in the wrong order. | O(n log n) / O(n log n) / O(n log n) | O(n) | merge | Reverse Pairs; Count of Smaller Numbers After Self; Global and Local Inversions |

## Greedy

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Activity selection | planned | intermediate | Take the activity that ends first, again and again. | O(n log n) / O(n log n) / O(n log n) | O(1) | merge | Maximum Length of Pair Chain; Maximum Number of Events That Can Be Attended |
| Interval scheduling | planned | intermediate | Sort by end to keep the most non-overlapping intervals. | O(n log n) / O(n log n) / O(n log n) | O(1) | activity-selection | Non-overlapping Intervals; Minimum Number of Arrows to Burst Balloons |
| Fractional knapsack | planned | intermediate | Take the best value per weight first, splitting the last item. | O(n log n) / O(n log n) / O(n log n) | O(1) | merge | Maximum Units on a Truck; Fractional Knapsack |
| Huffman coding | planned | advanced | Join the two rarest symbols until one tree remains. | O(n log n) / O(n log n) / O(n log n) | O(n) | priority-queue, binary-tree | Minimum Cost to Connect Sticks; Huffman Decoding |
| Jump game | planned | intermediate | Track the farthest place reachable. | O(n) / O(n) / O(n) | O(1) | static-array | Jump Game; Jump Game II |
| Gas station | planned | intermediate | Restart after any point where the tank runs dry. | O(n) / O(n) / O(n) | O(1) | static-array | Gas Station; Minimum Number of Refueling Stops |
| Minimum platforms | planned | intermediate | Sweep arrivals and departures, tracking the most present at once. | O(n log n) / O(n log n) / O(n log n) | O(n) | merge, two-pointers | Meeting Rooms II; Minimum Platforms |
| Coin change (canonical coins) | planned | beginner | Take the largest coin that fits; right only for some coin sets. | O(amount / smallest coin) / O(amount / smallest coin) / O(amount / smallest coin) | O(1) |  | Lemonade Change; Assign Cookies |

## Dynamic programming

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Memoization and tabulation | planned | beginner | Cache answers top down, or fill a table bottom up. | O(states) / O(states) / O(states) | O(states) |  | Fibonacci Number; Min Cost Climbing Stairs |
| Fibonacci | visualized | beginner | Each term adds the two before it. | O(n) / O(n) / O(n) | O(n) | memoization-tabulation | Fibonacci Number; N-th Tribonacci Number |
| Climbing stairs | sketch | beginner | Ways to a step are the ways to the two below. | O(n) / O(n) / O(n) | O(1) | fibonacci | Climbing Stairs; Min Cost Climbing Stairs |
| House robber | sketch | intermediate | At each house, skip it or take it plus the best two back. | O(n) / O(n) / O(n) | O(1) | climbing-stairs | House Robber; House Robber II; Delete and Earn |
| 2D grid paths | planned | intermediate | A cell is built from the cell above and the one to the left. | O(rows × cols) / O(rows × cols) / O(rows × cols) | O(cols) | climbing-stairs, matrix | Unique Paths; Minimum Path Sum; Unique Paths II |
| 0/1 knapsack | visualized | intermediate | Each item is taken or left, for every capacity W. | O(nW) / O(nW) / O(nW) | O(nW) | house-robber | Partition Equal Subset Sum; Target Sum; Ones and Zeroes |
| Unbounded knapsack | planned | intermediate | Items may repeat, so capacities are filled upward. | O(nW) / O(nW) / O(nW) | O(W) | knapsack-01 | Coin Change II; Combination Sum IV |
| Subset sum | planned | intermediate | Which totals can be made from the items; S is the target. | O(nS) / O(nS) / O(nS) | O(S) | knapsack-01 | Partition Equal Subset Sum; Last Stone Weight II |
| Longest common subsequence | visualized | intermediate | A table over both strings, matching or skipping. | O(nm) / O(nm) / O(nm) | O(nm) | grid-paths | Longest Common Subsequence; Uncrossed Lines |
| Longest increasing subsequence | planned | intermediate | Keep the smallest tail for each length and binary search it. | O(n log n) / O(n log n) / O(n log n) | O(n) | binary-search | Longest Increasing Subsequence; Russian Doll Envelopes |
| Coin change | planned | intermediate | Fewest coins for every amount up to the target. | O(amount × coins) / O(amount × coins) / O(amount × coins) | O(amount) | knapsack-unbounded | Coin Change; Perfect Squares |
| Matrix chain multiplication | planned | advanced | Try every split of a range to find the cheapest order. | O(n^3) / O(n^3) / O(n^3) | O(n^2) | grid-paths | Burst Balloons; Minimum Score Triangulation of Polygon |
| Palindromic substrings | planned | intermediate | A palindrome is matching ends around a smaller palindrome. | O(n^2) / O(n^2) / O(n^2) | O(n^2) | anagram-palindrome | Palindromic Substrings; Longest Palindromic Subsequence |
| Partition DP | planned | advanced | Best way to cut a sequence, built from shorter prefixes. | O(n^2) / O(n^2) / O(n^2) | O(n) | matrix-chain | Palindrome Partitioning II; Word Break; Partition Array for Maximum Sum |
| DP on trees | planned | advanced | Each node combines the answers of its children. | O(n) / O(n) / O(n) | O(height) | tree-traversals, house-robber | House Robber III; Binary Tree Maximum Path Sum |
| Bitmask DP | planned | advanced | A set of used items is a number, and each set is a state. | O(2^n · n^2) / O(2^n · n^2) / O(2^n · n^2) | O(2^n · n) | subsets-bitmask | Shortest Path Visiting All Nodes; Partition to K Equal Sum Subsets |
| Digit DP | planned | advanced | Counts numbers digit by digit, noting whether the limit still binds; d digits. | O(d · states) / O(d · states) / O(d · states) | O(d · states) | memoization-tabulation | Count Numbers with Unique Digits; Number of Digit One |
| State machine DP (stocks) | planned | intermediate | A few states such as holding or not, updated per day. | O(n) / O(n) / O(n) | O(1) | house-robber | Best Time to Buy and Sell Stock with Cooldown; Best Time to Buy and Sell Stock III |

## Trees

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Traversals (pre, in, post, level order) | visualized | beginner | Visit every node in a set order. | O(n) / O(n) / O(n) | O(height) | binary-tree | Binary Tree Inorder Traversal; Binary Tree Level Order Traversal |
| Height and diameter | planned | beginner | Heights of the two subtrees give both. | O(n) / O(n) / O(n) | O(height) | tree-traversals | Maximum Depth of Binary Tree; Diameter of Binary Tree |
| Lowest common ancestor | planned | intermediate | The deepest node with both targets below it. | O(n) / O(n) / O(n) | O(height) | tree-traversals | Lowest Common Ancestor of a Binary Tree; Lowest Common Ancestor of a BST |
| BST insert | visualized | intermediate | Walk down from the root and attach at the empty place. | O(1) / O(log n) / O(n) | O(n) | bst | Insert into a Binary Search Tree; Convert Sorted Array to Binary Search Tree |
| BST delete and validate | planned | intermediate | Removal relinks one path; validate with bounds. | O(log n) / O(log n) / O(n) | O(height) | bst | Delete Node in a BST; Validate Binary Search Tree |
| Balance checks and AVL rotations | planned | advanced | Rotate where child heights differ by more than one. | O(1) / O(log n) / O(log n) | O(1) | avl-tree | Balanced Binary Tree; Convert Sorted List to Binary Search Tree |
| Serialize and deserialize | planned | advanced | Write the tree with gaps marked, then read it back. | O(n) / O(n) / O(n) | O(n) | tree-traversals | Serialize and Deserialize Binary Tree; Serialize and Deserialize BST |
| Path sum | planned | beginner | Carry a running total down each branch. | O(n) / O(n) / O(n) | O(height) | tree-traversals | Path Sum; Path Sum II; Path Sum III |
| Left, right and top views | planned | intermediate | Keep the first node seen at each depth or column. | O(n) / O(n) / O(n) | O(n) | tree-traversals | Binary Tree Right Side View; Vertical Order Traversal of a Binary Tree |
| Morris traversal | planned | advanced | Borrows empty links to traverse without a stack. | O(n) / O(n) / O(n) | O(1) | tree-traversals | Binary Tree Inorder Traversal; Recover Binary Search Tree |
| Cartesian tree | planned | advanced | A heap by value that reads in array order. | O(n) / O(n) / O(n) | O(n) | monotonic-stack, binary-tree | Maximum Binary Tree; Sum of Subarray Minimums |

## Graphs

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Breadth-first search | visualized | beginner | Explore in rings from the start with a queue. | O(V + E) / O(V + E) / O(V + E) | O(V) | adjacency-list, queue | Binary Tree Level Order Traversal; Word Ladder; Open the Lock |
| Depth-first search | visualized | beginner | Go as far as possible, then back up. | O(V + E) / O(V + E) / O(V + E) | O(V) | adjacency-list, stack | Keys and Rooms; All Paths From Source to Target |
| Topological sort (Kahn) | planned | intermediate | Repeatedly take a vertex with no incoming edges. | O(V + E) / O(V + E) / O(V + E) | O(V) | dag, bfs | Course Schedule II; Alien Dictionary |
| Topological sort (DFS) | planned | intermediate | Reverse the order in which vertices finish. | O(V + E) / O(V + E) / O(V + E) | O(V) | dag, dfs | Course Schedule; Sequence Reconstruction |
| Cycle detection | planned | intermediate | An edge back to a vertex still being explored closes a cycle. | O(V + E) / O(V + E) / O(V + E) | O(V) | dfs | Course Schedule; Redundant Connection; Find Eventual Safe States |
| Connected components | planned | beginner | Search from every unvisited vertex. | O(V + E) / O(V + E) / O(V + E) | O(V) | dfs | Number of Provinces; Number of Connected Components in an Undirected Graph |
| Bipartite check | planned | intermediate | Colour neighbours oppositely and watch for a clash. | O(V + E) / O(V + E) / O(V + E) | O(V) | bfs | Is Graph Bipartite?; Possible Bipartition |
| Dijkstra | visualized | intermediate | Settle the nearest vertex, then relax its edges; no negative weights. | O((V + E) log V) / O((V + E) log V) / O((V + E) log V) | O(V) | weighted-graph, priority-queue, bfs | Network Delay Time; Path With Minimum Effort; Cheapest Flights Within K Stops |
| Bellman-Ford | planned | intermediate | Relax every edge V - 1 times; finds negative cycles. | O(E) / O(VE) / O(VE) | O(V) | weighted-graph | Cheapest Flights Within K Stops; Network Delay Time |
| Floyd-Warshall | planned | intermediate | Let each vertex in turn serve as a stopover. | O(V^3) / O(V^3) / O(V^3) | O(V^2) | adjacency-matrix | Find the City With the Smallest Number of Neighbors at a Threshold Distance; Evaluate Division |
| A* search | planned | advanced | Dijkstra steered by a guess of the distance left. | O(E) / O((V + E) log V) / O((V + E) log V) | O(V) | dijkstra | Shortest Path in Binary Matrix; Sliding Puzzle |
| Prim | planned | intermediate | Grow one tree by its cheapest outgoing edge. | O((V + E) log V) / O((V + E) log V) / O((V + E) log V) | O(V) | weighted-graph, priority-queue | Min Cost to Connect All Points; Connecting Cities With Minimum Cost |
| Kruskal | planned | intermediate | Add edges from cheapest, skipping those that close a cycle. | O(E log E) / O(E log E) / O(E log E) | O(V) | weighted-graph, union-find | Min Cost to Connect All Points; Optimize Water Distribution in a Village |
| Bridges and articulation points | planned | advanced | Low-link numbers show which edge or vertex holds parts together. | O(V + E) / O(V + E) / O(V + E) | O(V) | dfs | Critical Connections in a Network; Minimum Number of Days to Disconnect Island |
| Tarjan SCC | planned | advanced | One depth-first search with low-link numbers and a stack. | O(V + E) / O(V + E) / O(V + E) | O(V) | dfs | Critical Connections in a Network; Find Eventual Safe States |
| Kosaraju SCC | planned | advanced | Two searches, the second on reversed edges. | O(V + E) / O(V + E) / O(V + E) | O(V + E) | topological-dfs | Course Schedule IV; Maximum Employees to Be Invited to a Meeting |
| Max flow (Ford-Fulkerson) | planned | advanced | Push flow along any path with spare room; F is the flow. | O(E · F) / O(E · F) / O(E · F) | O(V + E) | weighted-graph, dfs | Maximum Flow; Maximum Students Taking Exam |
| Max flow (Edmonds-Karp) | planned | advanced | Ford-Fulkerson that always takes the shortest path. | O(VE^2) / O(VE^2) / O(VE^2) | O(V + E) | max-flow-ford-fulkerson, bfs | Maximum Flow; Maximum Bipartite Matching |
| Grid BFS (islands, rotting oranges) | sketch | intermediate | A grid is a graph whose neighbours are the four sides. | O(cells) / O(cells) / O(cells) | O(cells) | bfs, matrix | Number of Islands; Rotting Oranges; 01 Matrix |
| Shortest path in a DAG | planned | intermediate | Relax edges in topological order. | O(V + E) / O(V + E) / O(V + E) | O(V) | topological-dfs | Longest Increasing Path in a Matrix; Parallel Courses III |
| Eulerian path | planned | advanced | Use every edge exactly once (Hierholzer). | O(V + E) / O(V + E) / O(V + E) | O(V + E) | dfs | Reconstruct Itinerary; Valid Arrangement of Pairs |
| Hamiltonian path | planned | advanced | Visit every vertex exactly once; hard in general. | O(2^n · n^2) / O(2^n · n^2) / O(2^n · n^2) | O(2^n · n) | bitmask-dp | Shortest Path Visiting All Nodes; Unique Paths III |
| 0-1 BFS | planned | advanced | A deque puts free edges in front. | O(V + E) / O(V + E) / O(V + E) | O(V) | bfs, deque | Minimum Obstacle Removal to Reach Corner; Minimum Cost to Make at Least One Valid Path in a Grid |

## Linked list

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Reverse a list | planned | beginner | Turn each pointer around in one pass. | O(n) / O(n) / O(n) | O(1) | singly-linked-list | Reverse Linked List; Reverse Linked List II |
| Detect a cycle (Floyd) | planned | intermediate | A fast and a slow pointer meet if there is a loop. | O(n) / O(n) / O(n) | O(1) | singly-linked-list, two-pointers | Linked List Cycle; Linked List Cycle II; Find the Duplicate Number |
| Find the middle | planned | beginner | The slow pointer is halfway when the fast one ends. | O(n) / O(n) / O(n) | O(1) | singly-linked-list | Middle of the Linked List; Palindrome Linked List |
| Merge two sorted lists | planned | beginner | Always link the smaller head next. | O(n + m) / O(n + m) / O(n + m) | O(1) | singly-linked-list | Merge Two Sorted Lists; Add Two Numbers |
| Remove the n-th from the end | planned | intermediate | Two pointers n apart find it in one pass. | O(n) / O(n) / O(n) | O(1) | singly-linked-list, two-pointers | Remove Nth Node From End of List; Swapping Nodes in a Linked List |
| Intersection of two lists | planned | intermediate | Walk both lists so that each covers the same length. | O(n + m) / O(n + m) / O(n + m) | O(1) | singly-linked-list, two-pointers | Intersection of Two Linked Lists; Linked List Cycle |

## Stack and queue

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Valid parentheses | sketch | beginner | Each closer must match the latest opener. | O(n) / O(n) / O(n) | O(n) | stack | Valid Parentheses; Longest Valid Parentheses |
| Min stack | planned | intermediate | Keeps the smallest so far beside each item. | O(1) / O(1) / O(1) | O(n) | stack | Min Stack; Max Stack |
| Largest rectangle in a histogram | planned | advanced | A rising stack of bars gives each its widest reach. | O(n) / O(n) / O(n) | O(n) | monotonic-stack | Largest Rectangle in Histogram; Maximal Rectangle |
| Sliding window maximum | planned | advanced | A deque holds the candidates for the current window. | O(n) / O(n) / O(n) | O(k) | monotonic-deque | Sliding Window Maximum; Constrained Subsequence Sum |
| Expression evaluation | planned | intermediate | Stacks hold values and operators until precedence allows. | O(n) / O(n) / O(n) | O(n) | stack | Evaluate Reverse Polish Notation; Basic Calculator |
| Queue using stacks | planned | beginner | Pouring one stack into another reverses the order. | O(1) / O(1) / O(n) | O(n) | stack, queue | Implement Queue using Stacks; Implement Stack using Queues |

## Heap and priority queue

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Top K elements | planned | intermediate | A heap of size k keeps only the best. | O(n log k) / O(n log k) / O(n log k) | O(k) | heap | Top K Frequent Elements; K Closest Points to Origin |
| Merge K sorted lists | planned | advanced | A heap of the heads picks the next; N is all items. | O(N log k) / O(N log k) / O(N log k) | O(k) | heap, merge-two-lists | Merge k Sorted Lists; Smallest Range Covering Elements from K Lists |
| Median of a stream | planned | advanced | Two heaps hold the lower and upper halves. | O(log n) / O(log n) / O(log n) | O(n) | heap | Find Median from Data Stream; Sliding Window Median |
| Task scheduler | planned | intermediate | Run the most frequent waiting task, respecting the cooldown. | O(n) / O(n) / O(n) | O(1) | priority-queue, frequency-count | Task Scheduler; Reorganize String |

## Bit manipulation

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Single number | planned | beginner | XOR cancels pairs. | O(n) / O(n) / O(n) | O(1) | xor-tricks | Single Number; Single Number II |
| Power of two | planned | beginner | A power of two has one bit set. | O(1) / O(1) / O(1) | O(1) |  | Power of Two; Power of Four |
| Count set bits | planned | beginner | Each x & (x - 1) removes one set bit. | O(1) / O(set bits) / O(set bits) | O(1) |  | Number of 1 Bits; Counting Bits |
| Subsets via bitmask | planned | intermediate | Each number below 2^n names one subset. | O(n · 2^n) / O(n · 2^n) / O(n · 2^n) | O(1) | subsets | Subsets; Maximum Product of Word Lengths |
| XOR tricks | planned | beginner | x ^ x is 0 and x ^ 0 is x. | O(n) / O(n) / O(n) | O(1) |  | Missing Number; Single Number III |

## Math and number theory

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| GCD and LCM | planned | beginner | Euclid replaces the larger by the remainder. | O(1) / O(log n) / O(log n) | O(1) |  | Greatest Common Divisor of Strings; Water and Jug Problem |
| Sieve of Eratosthenes | planned | intermediate | Cross out the multiples of each prime. | O(n log log n) / O(n log log n) / O(n log log n) | O(n) | static-array | Count Primes; Closest Prime Numbers in Range |
| Modular arithmetic | planned | intermediate | Keep numbers small by taking remainders as you go. | O(1) / O(1) / O(1) | O(1) | gcd-lcm | Pow(x, n); Subarray Sums Divisible by K |
| Prime factorization | planned | intermediate | Divide out each factor up to the square root. | O(log n) / O(√n) / O(√n) | O(log n) | sieve | Ugly Number; 2 Keys Keyboard |
| Combinatorics (nCr) | planned | intermediate | Build choices from Pascal's rule or factorials. | O(nr) / O(nr) / O(nr) | O(r) | modular-arithmetic | Pascal's Triangle; Unique Paths |
| Catalan numbers | planned | advanced | Counts balanced shapes such as trees and bracket strings. | O(n^2) / O(n^2) / O(n^2) | O(n) | combinatorics | Unique Binary Search Trees; Generate Parentheses |

## Geometry and advanced

| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |
|---|---|---|---|---|---|---|---|
| Convex hull | planned | advanced | Sort the points and keep only the outward turns. | O(n log n) / O(n log n) / O(n log n) | O(n) | stack, merge | Erect the Fence; Largest Triangle Area |
| Line sweep | planned | advanced | Process events in order along one axis. | O(n log n) / O(n log n) / O(n log n) | O(n) | merge-intervals | The Skyline Problem; My Calendar III |
| Interval tree | planned | advanced | A search tree of intervals that finds overlaps. | O(log n) / O(log n + k) / O(n) | O(n) | bst | My Calendar I; Range Module |
| Sqrt decomposition | planned | advanced | Blocks of √n answers trade speed for simplicity. | O(1) / O(√n) / O(√n) | O(√n) | prefix-sum | Range Sum Query - Mutable; Online Majority Element In Subarray |
| Mo's algorithm | planned | advanced | Orders offline queries so the window moves little. | O((n + q)√n) / O((n + q)√n) / O((n + q)√n) | O(n) | sqrt-decomposition, sliding-window | XOR Queries of a Subarray; Online Majority Element In Subarray |
| Randomized algorithms | planned | intermediate | Random choices make bad inputs unlikely; sampling shown. | O(1) / O(1) / O(1) | O(1) |  | Linked List Random Node; Shuffle an Array; Random Pick with Weight |
