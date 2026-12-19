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

## Routes
| Route | Screen |
|---|---|
| `/` | Landing page |
| `/visualizer` | Visualizer |
| `/input` | Input Studio (also a panel on `/visualizer`, opened by "Edit input") |
| `/race` | Race Mode |
| `/library` | Algorithm Library |

- React Router with normal (non-hash) URLs. `AppShell` is the layout route around every screen: skip link, top bar and `<main>`.
- `App` holds the chosen algorithm and the applied input, so both survive moving between screens (not a reload).
- Vercel needs a rewrite of all paths to `/index.html`, so that refreshing a route does not return 404.
- TODO: how the chosen algorithm is passed to the Visualizer (path or query parameter).

## Landing page background
- Lazy-loaded on `/` only, so other routes do not download three.js.
- The static CSS gradient shows while it loads, and stays if WebGL is unavailable or the load fails.
- With reduced motion, the shader chunk is not downloaded.
- `pixelDensity={1}`.
- Known gap: a shader that loads and then fails (compile error, lost WebGL context) is not detected, so its canvas stays over the CSS gradient.
- `three` is pinned to 0.186.1 because ShaderGradient 2.4 does not compile its shader on 0.187; also, `@react-three/fiber` does not support React 19.4 or later.

## Libraries
| Library | Reason |
|---|---|
| React | Component model for views driven by one current Snapshot |
| JavaScript | Chosen language; JSDoc documents the shapes |
| Vite | Fast dev server and static build |
| Tailwind CSS | Theme tokens and consistent spacing without custom CSS files |
| Motion (`motion` package) | Animates bar moves and swaps |
| React Router (`react-router`) | Clean, shareable URLs for each screen |
| ShaderGradient (`@shadergradient/react`) | Ready-made animated gradient for the Landing page hero |
| `three`, `@react-three/fiber`, `three-stdlib`, `camera-controls` | Required alongside ShaderGradient |
| SVG | Crisp, inspectable, accessible drawing at this data size |
| Lucide (`lucide-react`) | Consistent icon set |
| Vitest | Unit tests that share the Vite config |
| jsdom | Browser-like DOM for component tests |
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
      raceSession.js   one run per Race Mode lane, lane position and winners
    playback/          playbackController.js (no React), usePlayback.js
    components/        shared UI: AppShell, PlaybackControls, PseudocodePanel, MetricsPanel, Bars (+ barsLayout.js), HeroBackground, ShaderBackground, ThemeToggle, InputStudio
    views/             Landing, Visualizer, RaceMode, AlgorithmLibrary
    data/              presets.js, parseInput.js, randomValues.js
    styles/            index.css (theme tokens), theme.js, palette.js (hex for the shader)
    App.jsx
    main.jsx
  e2e/                 Playwright specs
```

## Assumptions
- Tailwind v4, with theme tokens in CSS (`@theme`).
- State lives in React hooks and context; no state library.

## TODO
- Bundle budget for the lazy shader chunk
- Node version and package manager (assumed: current LTS, npm)
