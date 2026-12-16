# Itera: Tasks

Each task fits one sitting. Do milestones in order.

## M1: Engine and tests
- [x] Scaffold Vite + React (JavaScript) with Vitest; fill in README setup
- [x] Decide the metric counting convention and algorithm variants (DATA_MODEL.md)
- [x] JSDoc types, `buildRun` with freezing and cap, tests
- [x] Bubble Sort generator, pseudocode, tests
- [ ] Insertion Sort generator, pseudocode, tests
- [ ] Merge Sort generator, pseudocode, tests
- [ ] Quick Sort generator, pseudocode, tests
- [ ] Binary Search generator, pseudocode, tests (found, not found, duplicates)
- [ ] Kadane generator, pseudocode, tests (all negative, mixed)
- [ ] Algorithm registry and a test that every entry is valid
- [ ] Add the 8 presets from DATA_MODEL.md to `presets.js`, with a validity test

## M2: Playback and core UI
- [ ] Add light/dark theme tokens (Tailwind already installed)
- [ ] React Router with the ARCHITECTURE.md routes; `/`, `/visualizer` and `/library` already exist (last two are placeholders); app shell and top bar
- [ ] `usePlayback`: play, pause, step, restart, speed, with tests
- [ ] SVG bars with highlight roles and negative values
- [ ] Playback Controls with keyboard shortcuts
- [ ] Pseudocode Panel synced to `line`
- [ ] Metrics Panel and explanation text
- [ ] Assemble the Visualizer screen
- [ ] Input Studio: parsing, validation, tests
- [ ] Input Studio: presets, target, preview, hand-off to Visualizer
- [ ] Add Motion transitions and reduced-motion handling

## Landing page (after M2, before M3)
- [x] Route setup: `/` shows the Landing page, with placeholders for `/visualizer` and `/library`
- [ ] Hero layout: pitch, both buttons and footer ("Browse algorithms" shows a placeholder until the Algorithm Library exists)
- [ ] Shader gradient with CSS fallback, scrim, pause button and reduced motion (ask before installing the dependencies)
- [ ] Algorithm row, with names from the registry
- [ ] Responsive check at 360px and desktop, including touch scrolling over the hero

## M3: Race Mode, library, polish
- [ ] RaceSession and shared tick, with tests
- [ ] Race Mode screen: lane picker and lanes
- [ ] Algorithm Library screen
- [ ] Responsive layout down to 360px
- [ ] Accessibility pass: keyboard, focus, labels, contrast
- [ ] Empty, error and cap-reached states
- [ ] Logo, favicon, fonts

## M4: Ship
- [ ] Playwright: run an algorithm and step through it
- [ ] Playwright: custom input and Race Mode
- [ ] Performance check at 48 values and 4x
- [ ] Deploy to Vercel, with the rewrite for app routes
- [ ] README: screenshots, live link, license
- [ ] Demo script for viva and interviews

## Later (not MVP)
- [ ] Graphs
- [ ] Trees
- [ ] AI tutor
- [ ] Quizzes
- [ ] Code editor
- [ ] Recursion view
- [ ] Predict-next-step
