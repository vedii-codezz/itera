# Itera: Tasks

Each task fits one sitting. Do milestones in order.

## M1: Engine and tests
- [x] Scaffold Vite + React (JavaScript) with Vitest; fill in README setup
- [x] Decide the metric counting convention and algorithm variants (DATA_MODEL.md)
- [x] JSDoc types, `buildRun` with freezing and cap, tests
- [x] Bubble Sort generator, pseudocode, tests
- [x] Insertion Sort generator, pseudocode, tests
- [x] Merge Sort generator, pseudocode, tests
- [x] Quick Sort generator, pseudocode, tests
- [x] Binary Search generator, pseudocode, tests (found, not found, duplicates)
- [x] Kadane generator, pseudocode, tests (all negative, mixed)
- [x] Algorithm registry and a test that every entry is valid
- [x] Add the 8 presets from DATA_MODEL.md to `presets.js`, with a validity test

## M2: Playback and core UI
- [x] Add light/dark theme tokens (Tailwind already installed); later replaced by one dark theme
- [x] React Router with the ARCHITECTURE.md routes, app shell and top bar with the nav links (`/input` is its own route; the Visualizer panel stays)
- [x] `usePlayback`: play, pause, step, restart, speed, with tests
- [x] SVG bars with highlight roles, negative values and `aux` values
- [x] Playback Controls with keyboard shortcuts
- [x] Pseudocode Panel synced to `line`
- [x] Code tab: real code in five languages for the six MVP algorithms, with a line map to the pseudocode (`engine/*Code.js`, `engine/codeLine.js`, `components/CodePanel.jsx`)
- [x] Metrics Panel and explanation text
- [x] Assemble the Visualizer screen (top-bar nav and "Edit input" are in the app-shell and Input Studio tasks)
- [x] Input Studio: parsing, validation, tests
- [x] Input Studio: presets, target, preview, hand-off to Visualizer; the Visualizer's "Edit input" button replaces its temporary preset select; the studio passes the Binary Search target to the engine and the Visualizer highlights it
- [x] Add Motion transitions and reduced-motion handling (particles travel on a swap or write, found by comparing snapshots)

## Landing page (after M2, before M3)
- [x] Route setup: `/` shows the Landing page, with placeholders for `/visualizer` and `/library`
- [x] Hero layout: pitch, both buttons and footer ("Browse algorithms" shows a placeholder until the Algorithm Library exists)
- [x] Shader gradient with CSS fallback, scrim, pause button and reduced motion
- [x] Algorithm row, with names from the registry
- [x] Responsive check at 360px and desktop, including touch scrolling over the hero
- [x] One shader layer down the page that morphs into each section's shape, with graph and tree teasers
- [x] Landing page: particle shapes without glow, and the new palette (checked for contrast)
- [x] Particle bars and the new palette on every screen; light theme removed

## M3: Race Mode, library, polish
- [x] RaceSession and shared tick, with tests
- [x] Race Mode screen: lane picker and lanes
- [x] Algorithm Library screen: cards with search and filter, detail pages, open in the Visualizer or add to Race Mode
- [x] Responsive layout down to 360px: audited every screen and state; no sideways scroll or clipping was found, and the controls under 44px were raised (`e2e/responsive.spec.js` holds the line)
- [ ] Accessibility pass: keyboard, focus, labels, contrast
- [ ] Empty, error and cap-reached states
- [ ] Logo, favicon, fonts

## M4: Ship
- [x] Playwright: run an algorithm and step through it
- [x] Playwright: custom input and Race Mode (also navigation, direct links, Library, Approach Sketch, axe and reduced motion)
- [x] Performance check at 48 values and 4x (`e2e/performance.spec.js`, software WebGL; not yet on a real phone)
- [ ] Deploy to Vercel, with the rewrite for app routes
- [x] README: screenshots, live link, license
- [ ] Demo script for viva and interviews

## Approach Sketch, version 1 (APPROACH_SKETCH.md)
- [x] `/sketch` route, nav link, paste box, picker, step list and controls
- [x] Pattern data and fixed particle shares per slot, with tests
- [x] Two pointers and sliding window end to end, with morph and fallbacks
- [x] Hash map, binary search, stack, prefix sum, DP and BFS/DFS as data
- [x] Keyword hint, with tests
- [x] Browser check at 360px and 1280px, reduced motion and no WebGL
- [x] Weighted keyword hints, examples per pattern, container with most water
- [x] A problem example for each of the other seven patterns, matched by keyword count

## Splash page
- [x] "Itera" as particles at `/`, with gather, hover, touch and fallbacks; Landing page moved to `/home`
- [x] Self-hosted Oswald for the wordmark
- [x] Tests for sampling and forces; browser check and fps at 360px and 1280px

## Interactive Landing page
- [x] Splash to Landing morph, pointer push and ripple, playground (since removed), tests
- [x] Full-width hero with a live sort field, step caption and algorithm names
- [x] Particle orb behind the headline, with tests (since moved to the Splash page)
- [x] Particle orb on the Splash page, fading out on Enter, with tests
- [x] Splash page redesigned to the Itera Entrance Screen Guide, with tests
- [x] /home rebuilt to the Itera Hero Design Guide, with tests

## Top bar
- [x] GooeyNav links: router wiring, palette, fallbacks, tests (replaced by the shared Navbar below)
- [x] One shared `Navbar` for every screen: floating pill, sliding Mint current-page pill, shrink on scroll, phone menu sheet; `HeroNav`, `LabHeader` and `GooeyNav` removed
- [x] The shared `Navbar` rebuilt as a glass bar with a contour (TypeScript, `src/components/ui/` and `layout/`): Keys and Settings as glass icon buttons, a phone menu for them, the old Mint pill removed

## Primary button
- [x] Metallic Button for the primary actions

## Body font
- [x] Harmattan for body text, self-hosted and preloaded; sizes checked at 360px and 1280px

## DSA catalog
- [x] Catalog data and CATALOG.md, Library category tree, status filter, badges and detail pages, with tests

## More visualizers
- [x] Batch a: Selection, Heap and Counting sort
- [x] Batch b: Stack, Queue and Linked list, with the structure view and its inputs
- [x] Batch c: Hash table with chaining, and Two Sum
- [x] Batch d: Fibonacci, 0/1 Knapsack and LCS
- [x] Batch e: tree traversals and BST insert
- [x] Batch f: breadth-first search, depth-first search and Dijkstra

## Redesign of the inner screens (Itera Redesign Guide)
- [x] 1. Foundations: scoped styles, header with Keys and Settings, shared player, input dialog, with tests
- [x] 2. Visualizer: picker, chart, inspector, with tests
- [x] 3. Race Mode: three lanes, fewest comparisons and writes, with tests
- [x] 4. Library: cards, filters, search and bookmarks, with tests
- [x] 5. Approach Sketch: four worked patterns on indexed cells, with tests

## Later (not MVP)
- [ ] AI tutor
- [ ] Quizzes
- [ ] Code editor
- [ ] Recursion view
- [ ] Predict-next-step
