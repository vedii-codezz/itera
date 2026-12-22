# Itera: Specification

## MVP
| Feature | Includes |
|---|---|
| Splash page | Route `/`: "Itera" as particles in front of a particle orb, a line under it, and "Enter", a link to the Landing page |
| Landing page | Route `/home`, after the Itera Hero Design Guide (see DESIGN.md): headline "See algorithms think.", "Open Visualizer" and "Explore", a live demo (Bubble, Quick, Merge, Binary Search, Tree Traversal) with Shuffle, Pause and Replay, a scroll walkthrough (Sorting, Searching, Arrays, Graphs, Trees) and a closing "Open Visualizer" |
| Algorithms | Bubble Sort, Insertion Sort, Merge Sort, Quick Sort, Binary Search, Kadane |
| More visualizers | Added after the MVP, in batches: Selection Sort, Heap Sort, Counting Sort (all in Race Mode); Stack, Queue and Linked list, each running a list of up to 16 operations (at most 12 values held); a hash table with chaining (7 buckets) and Two Sum (at most 12 values); Fibonacci (n up to 15), 0/1 Knapsack (8 items, capacity 12) and longest common subsequence (12 characters each); tree traversals and BST insert (15 values from -99 to 99); breadth-first search, depth-first search and Dijkstra on an undirected graph (12 vertices, 30 edges, weights 0 to 99). |
| Visualizer | Particle bars (solid SVG as fallback) with highlights and a one-line explanation per step |
| Playback Controls | Reset, Back, Play/Pause/Replay, Next, timeline, speed 0.25x-4x; keys Space, Left, Right, R, E, Esc |
| Pseudocode Panel | Current line highlighted, in sync with the step |
| Code tab | Read-only real code for the six MVP algorithms in C++, C, Java, JavaScript and Python (a tab in the Inspector, next to Pseudocode). The same step marks the matching line; Copy; the chosen language is kept in `localStorage`. It is not a code editor and runs nothing |
| Input Studio | 2 to 18 integers from -99 to 99, 8 presets, target value for Binary Search; also the "Edit input" dialog |
| Metrics Panel | Live counts for the algorithm, then its worst-case time and extra space |
| Race Mode | Sorting algorithms side by side on identical input |
| Algorithm Library | The DSA catalog ([CATALOG.md](CATALOG.md)): one card per entry with its category, idea, worst-case time, extra space and a Save bookmark; the filters All, Sorting, Searching, Arrays, Patterns and Saved, and a search by name, category and ID. A runnable card opens the Visualizer, a pattern card Approach Sketch, the rest a detail page with prerequisites and practice problems |
| Theme | One dark theme |
| Not found | An unknown address shows "Page not found" with links to the Splash and Landing pages |

## Snapshot kinds
A run is a list of snapshots, one per step. A snapshot of an array has `array`; every other one has a `kind` (`stack`, `queue`, `list`, `hash`, `table`, `tree` or `graph`) and `data`. Highlight roles: `compare`, `swap`, `sorted`, `pivot`, `found`, and for the other kinds `visit`, `enqueue`, `push`, `pop`, `relax`, `collision`, `fill`, `path`. The shape of each kind is in [DATA_MODEL.md](DATA_MODEL.md).

## Added after the MVP
| Feature | Includes |
|---|---|
| Approach Sketch, version 1 | Pick one of eight patterns (or paste a problem, kept in memory only, for a local keyword hint) and step through the approach, never code. Two Pointers, Sliding Window, Prefix Sum and Monotonic Stack run on indexed cells with your own numbers; the others are particle sketches. See [APPROACH_SKETCH.md](APPROACH_SKETCH.md) |

## Later (not MVP)
- AI tutor
- Quizzes
- Code editor
- Recursion view
- Predict-next-step

## Out of scope
- Backend, API, database, server-side rendering
- Accounts, login, cloud sync
- Running user-written code (the code editor is "later")
- Non-integer array input, or more than 18 values in the Visualizer and Race Mode (words and vertex names are input only where an algorithm needs them)
- Racing anything but the sorts
- Mentioning "later" features on the Landing page

## User stories
| ID | As a | I want to | So that | Done when |
|---|---|---|---|---|
| S1 | student | pick an algorithm from the Algorithm Library | I can start quickly | A card opens it in the Visualizer with a default preset |
| S2 | student | play and pause a run | I can follow it at my pace | Speed changes apply mid-run |
| S3 | student | step back and forward | I can re-check a confusing step | Back shows the exact earlier state |
| S4 | student | see the active pseudocode line | I connect code to behavior | Line and bars change together |
| S5 | student | enter my own numbers or pick a preset | I can test edge cases | Invalid input shows a clear message and does not run |
| S6 | student | set a search target | I can see found and not-found cases | Both end with a clear explanation |
| S7 | student | watch live metrics | I can reason about cost | Counts match the current step, also after stepping back |
| S8 | student | race sorting algorithms | I can compare their work | Same input, one set of controls, final counts visible |
| S9 | recruiter | understand the app within a minute | I can judge the project | The Landing page states what Itera is, and "Open visualizer" reaches a runnable Visualizer with a default preset in one click |

Note on S1: a card now opens the detail page, and "Open in Visualizer" is the second click; the run uses the applied input (a preset by default). TODO: confirm, or reword S1.

Note on S9: since the Splash page was added, a visitor to `/` needs one more click before "Open visualizer". TODO: confirm this is acceptable or reword S9.

## Non-functional
- Accessibility: keyboard operable, visible focus, highlights never color-only, respects `prefers-reduced-motion`.
- Performance: smooth playback at 48 values and 4x. TODO: target frame rate and bundle budget.
- Browsers: TODO (assumed: current Chrome, Firefox, Safari, Edge).

## Decisions
- Input length is 2-18 and values are integers from -99 to 99 in the Visualizer and Race Mode (`LAB_LIMITS`); Approach Sketch takes 2-8 from -20 to 20 (`SKETCH_LIMITS`); structure inputs take 1-48 from -999 to 999 (`parseValues` defaults).
- Binary Search sorts unsorted input first and shows a notice; already-sorted input shows none.
- Race Mode compares the six comparison sorts, with two or three lanes.
- Speed has six fixed steps: 0.25x, 0.5x, 1x, 1.5x, 2x, 4x.
- One dark theme everywhere; the light theme and its toggle were removed (2026-12-19).

## Assumptions (please confirm)
- Binary Search with duplicates may stop at any matching index.
- Kadane on all-negative input returns the largest element.
- Custom input is not saved.
- Desktop first; usable on mobile widths from 360px. At 360px nothing scrolls sideways or is cut off, and every button and link that is not inside a sentence is at least 44px tall and wide (checked by `e2e/responsive.spec.js`).

## TODO
- Project deadline and evaluation criteria for the minor project
- Final Landing page pitch (draft: "Watch algorithms run step by step, synced with pseudocode.")
- Whether input should be shareable by URL (not currently in scope)
