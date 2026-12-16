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
- At 48 values the longest run should be far below the cap. If the cap is hit: stop, keep what exists, show a notice (assumption).
- **Race Mode**: one run per lane, one shared tick. Each lane shows `min(tick, lastIndex)`.
  - A tick is one Snapshot, not equal CPU time. Compare metrics, not just who finishes first; the UI should say so.
- Adding an algorithm = one generator file + one registry entry + one test.

## Libraries
| Library | Reason |
|---|---|
| React | Component model for views driven by one current Snapshot |
| JavaScript | Chosen language; JSDoc documents the shapes |
| Vite | Fast dev server and static build |
| Tailwind CSS | Theme tokens and consistent spacing without custom CSS files |
| Motion (`motion` package) | Animates bar moves and swaps |
| SVG | Crisp, inspectable, accessible drawing at this data size |
| Lucide (`lucide-react`) | Consistent icon set |
| Vitest | Unit tests that share the Vite config |
| Playwright | End-to-end tests in real browsers |
| Vercel | Free static hosting with preview deploys |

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
                       quickSort.js, binarySearch.js, kadane.js (+ *.test.js)
      types.js         JSDoc shapes
      registry.js
      buildRun.js      drains a generator into the run cache
    playback/          usePlayback.js
    components/        shared UI: PlaybackControls, PseudocodePanel, MetricsPanel, Bars
    views/             Visualizer, InputStudio, RaceMode, AlgorithmLibrary
    data/              presets.js
    styles/            index.css (theme tokens)
    App.jsx
    main.jsx
  e2e/                 Playwright specs
```

## Assumptions
- Tailwind v4, with theme tokens in CSS (`@theme`).
- State lives in React hooks and context; no state library.

## TODO
- Routing: React Router or minimal hash routing (decide before the UI milestone)
- Node version and package manager (assumed: current LTS, npm)
