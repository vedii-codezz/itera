# Itera: Specification

## MVP
| Feature | Includes |
|---|---|
| Splash page | Route `/`: "Itera" as particle dust that gathers on load and makes way for the pointer, in front of a large particle orb with an "I" inside that fades out on leaving; "Enter" or a click anywhere opens the Landing page, and the name's particles travel into its first shape |
| Landing page | Route `/home`. "See algorithms think." with a live field that bubble sorts over and over (click to reshuffle), shader background that morphs on scroll, one-line pitch, primary button "Open visualizer", secondary button "Browse algorithms", links to the six algorithms, graph and tree sections linking to their Library pages, footer; a mouse brightens the hero's particles near it, particles make way for the pointer in the sections below, and a click on the hero sends a ripple |
| Algorithms | Bubble Sort, Insertion Sort, Merge Sort, Quick Sort, Binary Search, Kadane |
| More visualizers | Added after the MVP, in batches: Selection Sort, Heap Sort, Counting Sort (all in Race Mode); Stack, Queue and Linked list, each running a list of up to 16 operations (at most 12 values held); a hash table with chaining (7 buckets) and Two Sum (at most 12 values); Fibonacci (n up to 15), 0/1 Knapsack (8 items, capacity 12) and longest common subsequence (12 characters each); tree traversals and BST insert (15 values from -99 to 99); breadth-first search, depth-first search and Dijkstra on an undirected graph (12 vertices, 30 edges, weights 0 to 99). The Landing page keeps the first six |
| Visualizer | Particle bars (solid SVG as fallback) with highlights and a one-line explanation per step |
| Playback Controls | Play/pause, step back, step forward, restart, speed 0.25x-4x |
| Pseudocode Panel | Current line highlighted, in sync with the step |
| Input Studio | Up to 48 integers, 8 presets, target value for Binary Search |
| Metrics Panel | Live counts, only those the algorithm declares |
| Race Mode | Sorting algorithms side by side on identical input |
| Algorithm Library | The DSA catalog ([CATALOG.md](CATALOG.md)): one card per entry with a status badge (visualized, sketch or planned), idea, complexity and (sorts) stable and in-place; a category tree, search and a status filter. A card opens a detail page with prerequisites and practice problems; a visualized one also opens the Visualizer or (sorts) adds to Race Mode |
| Theme | One dark theme |
| Not found | An unknown address shows "Page not found" with links to the Splash and Landing pages |

## Snapshot kinds
A run is a list of snapshots, one per step. A snapshot of an array has `array`; every other one has a `kind` (`stack`, `queue`, `list`, `hash`, `table`, `tree` or `graph`) and `data`. Highlight roles: `compare`, `swap`, `sorted`, `pivot`, `found`, and for the other kinds `visit`, `enqueue`, `push`, `pop`, `relax`, `collision`, `fill`, `path`. The shape of each kind is in [DATA_MODEL.md](DATA_MODEL.md).

## Added after the MVP
| Feature | Includes |
|---|---|
| Approach Sketch, version 1 | Paste a problem (kept in memory only), pick one of eight patterns (with a local keyword hint) and step through a particle sketch of the approach, never code. See [APPROACH_SKETCH.md](APPROACH_SKETCH.md) |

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
- Non-integer array input, or more than 48 values (words and vertex names are input only where an algorithm needs them)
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
- Input length is 1-48; values are integers from -999 to 999.
- Binary Search sorts unsorted input first and shows a notice; already-sorted input shows none.
- Race Mode compares sorting algorithms only, with 2-4 lanes.
- Speed has five fixed steps: 0.25x, 0.5x, 1x, 2x, 4x.
- One dark theme everywhere; the light theme and its toggle were removed (2026-12-19).

## Assumptions (please confirm)
- Binary Search with duplicates may stop at any matching index.
- Kadane on all-negative input returns the largest element.
- Custom input is not saved.
- Desktop first; usable on mobile widths from 360px.

## TODO
- Project deadline and evaluation criteria for the minor project
- Final Landing page pitch (draft: "Watch algorithms run step by step, synced with pseudocode.")
- Whether input should be shareable by URL (not currently in scope)
