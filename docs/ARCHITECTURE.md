# Itera: Architecture

## System overview
- Static single-page app. Everything runs in the browser.
- **There is no API and no backend**, so there is no `docs/API.md`.
- No accounts, no database. Hosted as static files on Vercel.

## Data flow
```
registry (AlgorithmEntry)  +  input (values, target)
              |
              v
     generator  function*          engine: pure JS, no React
              |  yields Snapshot
              v
     run cache: Snapshot[]         frozen, capped at ~20,000
              |
              v
     playback controller           PlaybackState: index, speed, playing
              |
              v
     views: Visualizer, Pseudocode Panel, Metrics Panel
```

## How the parts fit
| Part | Responsibility | Must not |
|---|---|---|
| Engine | Run a generator to completion, freeze and cache each Snapshot | Import React or touch the DOM |
| Registry | One `AlgorithmEntry` per algorithm; the only list of algorithms | Hold run state |
| Playback controller | Move an index over the cache on a timer | Run algorithm logic |
| Views | Render the current Snapshot | Compute or mutate algorithm state |

- The whole run is generated before playback, so step back and restart are index changes.
- At the 18-value limit (`LAB_LIMITS`) the longest run should be far below the cap. If the cap is hit: stop, keep what exists, show a notice (assumption).
- **Race Mode**: one run per lane, one shared tick. Each lane shows `min(tick, lastIndex)`.
  - A tick is one Snapshot, not equal CPU time. Compare metrics, not just who finishes first; the UI should say so.
- Adding an algorithm = one generator file + one registry entry + one test.

## Routes
| Route | Screen |
|---|---|
| `/` | Splash page (outside `AppShell`) |
| `/home` | Landing page |
| `/visualizer`, `/visualizer/:id` | Visualizer (the last algorithm, or the one named) |
| `/input` | Input Studio (also a panel on `/visualizer`, opened by "Edit input") |
| `/race` | Race Mode |
| `/library` | Algorithm Library |
| `/library/:id` | One algorithm in the Library, or "Algorithm not found" |
| `/sketch` | Approach Sketch |
| any other | Not found (`views/NotFound.jsx`, also used for an unknown `/library/:id`); the title becomes "Not found" |

- React Router with normal (non-hash) URLs. `AppShell` is the layout route around every screen but the Splash page: skip link, top bar and `<main>`.
- `App` holds the chosen algorithm and the applied input, so both survive moving between screens (not a reload).
- `vercel.json` rewrites all paths to `/index.html`, so that refreshing a route does not return 404. Real files are served first.
- The chosen algorithm and the Race Mode lanes are `App` state, not part of the URL: the Library sets them and then navigates.

## Inner screens
- `AppShell` picks `LabHeader` or, on `/home`, `HeroNav`, and sets `<html data-lab>`, under which `index.css` gives the Redesign Guide's colours and fonts.
- `settings/useSettings.js` holds the display settings, `settings/useSaved.js` the bookmarks (`localStorage`). `Dialog` is a native modal `<dialog>`.
- `data/walks.js` is pure: it turns an input into the frames of the four worked patterns, drawn by `Cells`.
- `PlaybackControls` is the one player of the Visualizer, Race Mode and Approach Sketch.

## Splash and Landing particles
- `particleRenderer.js` is the only WebGL2 point renderer. `ParticleStage`, `StructureParticles`, `SketchCanvas` and `ParticleOrb` use it.
- `ParticleStage` is mounted in `App` beside the routes, on `/` and `/home` only, so one canvas carries the Splash wordmark into the chart. It draws what the page asks for through `data-scene` elements and their `data-` attributes.
- Pure modules: `heroDemos.js` (runs the engine's algorithms for the demo, keeps each value's id), `heroScenes.js` (shapes of the chart, tree and walkthrough), `heroMotion.js` (pointer physics, swap and entrance paths), `morphTargets.js` (fills shapes with particles, reads the scroll position).
- Particles are worked out on the CPU each frame. GSAP drives the entrance, the swap tweens and ScrollTrigger; each is reverted on unmount.
- `HeroDemo` plays a run with `usePlayback`. `StageDiagram` draws the same shapes as SVG, seen only when `<html data-particles="off">`.
- `handoff.js` says whether `/home` was just opened from the Splash page, and names the events that tell the orb to leave and the entrance to end.

## Splash page
- `ParticleOrb` (+ `orbPoints.js`, pure) is mounted in `App` before the routes, so that its stream can carry over the Landing page. It reads the `data-orb-box`, `data-orb-paused` and `data-enter` elements.
- `ParticleStage` draws "Itera" in Barlow Condensed Bold on a hidden canvas once the font has loaded, and `splashParticles.js` (pure) samples at most 5000 points from it (1900 below 640px wide or 500px high).
- Without WebGL2, or if the font or a canvas fails, the word is plain condensed text.

## Libraries
| Library | Reason |
|---|---|
| React | Component model for views driven by one current Snapshot |
| JavaScript | Chosen language; JSDoc documents the shapes |
| Vite | Fast dev server and static build |
| Tailwind CSS | Theme tokens and consistent spacing without custom CSS files |
| Motion (`motion` package) | Eases bar heights in the SVG fallback |
| React Router (`react-router`) | Clean, shareable URLs for each screen |
| GSAP (`gsap`, its standard no-charge licence, not open source) | The entrance, swap tweens and ScrollTrigger |
| Barlow Condensed, Instrument Serif, Inter, JetBrains Mono, DM Mono (`@fontsource/*`, OFL-1.1) | Self-hosted fonts |
| SVG | Crisp, inspectable, accessible drawing at this data size |
| Lucide (`lucide-react`) | Consistent icon set |
| Vitest | Unit tests that share the Vite config |
| jsdom | Browser-like DOM for component tests |
| Playwright | End-to-end tests in `e2e/`: Chromium at 1280x800 and 360x740 |
| `@axe-core/playwright` | Accessibility smoke checks in `e2e/` |
| Vercel | Free static hosting with preview deploys |
| `clsx`, `tailwind-merge` | Class names for `MetallicButton`, so that a caller's class replaces the default |

## Folder structure (planned)
```
itera/
  AGENTS.md
  README.md
  docs/
  public/
  src/
    engine/
      algorithms/      bubbleSort.js, insertionSort.js, mergeSort.js,
                       quickSort.js, binarySearch.js, kadane.js, selectionSort.js,
                       heapSort.js, countingSort.js, linear.js, hashing.js, dp.js, trees.js, graphs.js (+ *.test.js)
      types.js         JSDoc shapes
      registry.js
      buildRun.js      drains a generator into the run cache
      raceSession.js   one run per Race Mode lane, lane position and winners
    playback/          playbackController.js (no React), usePlayback.js, useShortcuts.js
    components/        shared UI: AppShell, CardDiagram, MetallicButton (+ MetallicButton.css, cn.js), GooeyNav (+ GooeyNav.css), PlaybackControls, PseudocodePanel, MetricsPanel, Bars (+ barsLayout.js), ParticleOrb (+ orbPoints.js), ParticleStage (+ heroScenes.js, heroMotion.js, morphTargets.js, splashParticles.js, handoff.js), HeroDemo (+ heroDemos.js), HeroNav, LabButton, StageDiagram, AlgorithmPicker, Inspector, Dialog, LabHeader, particleRenderer.js, SketchCanvas (+ sketchParticles.js), InputStudio, StructureInput, StructureView (+ structureLayout.js, StructureParticles.jsx)
    views/             Splash, Landing, Visualizer, RaceMode, Sketch, AlgorithmLibrary (list and detail), NotFound
    data/              presets.js, parseInput.js, randomValues.js, patterns.js, patternHint.js, algorithmSketches.js, catalog.js (+ catalogMarkdown.js), filterCatalog.js, structureInputs.js
    styles/            index.css (palette and theme tokens)
    App.jsx
    main.jsx
  e2e/                 Playwright specs
```

## Assumptions
- Tailwind v4, with theme tokens in CSS (`@theme`).
- State lives in React hooks and context; no state library.

## TODO
- Bundle budget
- Node version and package manager (assumed: current LTS, npm)
