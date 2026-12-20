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
| `/` | Splash page (outside `AppShell`) |
| `/home` | Landing page |
| `/visualizer` | Visualizer |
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

## Landing page background
- `particleRenderer.js` is the only WebGL2 point renderer. No library. `ShaderBackground`, `BarParticles`, `SketchCanvas`, `SplashWord` and `ParticleOrb` all use it.
- `BarParticles` sits behind the SVG of `Bars`, one canvas per view or lane. `barsParticles.js` (pure) takes positions from `barsLayout.js`, gives every bar a fixed share of particles, and compares two snapshots to find where a value came from. The engine and playback are unchanged.
- Bar canvases draw only while particles travel, and not while off screen or the tab is hidden.
- `ShaderBackground` draws on one fixed canvas, transparent so that `GradientBackground` (ShaderGradient, loaded lazily) shows through.
- Pointer push, the hero's light and the ripple are uniforms of the same vertex shader, so nothing extra is uploaded or worked out per particle on the CPU.
- `handoff.js` holds the Splash particles for a moment; `ShaderBackground` draws its first frame in a layout effect, so no blank frame appears between the two pages.
- The hero is `HeroSort`: `usePlayback` over Bubble Sort runs. It draws nothing; it puts the values, compared indices and hovered name in `data-` attributes on the field, and `ShaderBackground` watches them and draws with `heroField.js` (pure).
- `morphTargets.js` (pure) describes each target as 16 rounded bars, spreads a fixed number of particles over them, and reads the scroll position. Particle i is the same particle in every target; the vertex shader mixes its two positions by `uMorph`.
- Particles are sampled again only when the shapes move. Colors come from the CSS variables.
- Shapes are placed from the DOM: `[data-morph]` sections and their `[data-block]` elements.
- Frames are drawn while animating, and otherwise only on scroll or resize; never while the tab is hidden or the canvas is off screen.
- No WebGL2, a shader that does not link, or a lost context shows the plain page.

## Approach Sketch
- `data/patterns.js` holds every pattern as data; `components/sketchParticles.js` (pure) turns a keyframe into particles with a fixed share per slot.
- `SketchCanvas` draws only while particles travel after a step (and once on resize or a new pattern), with 7000 particles at most, 2800 below 640px.
- `usePlayback` moves over the keyframes. No engine code is involved.

## Splash page
- `ParticleOrb` (+ `orbPoints.js`, pure) is mounted in `App` before the routes, so that it can fade out over the Landing page.
- `SplashWord` draws "Itera" in Oswald on a hidden canvas once the font has loaded, and `splashParticles.js` (pure) samples at most 5000 points from it (1900 below 640px).
- Spring and pointer forces run on the CPU, only while particles move. The idle drift is the renderer's own, so nothing is uploaded at rest. No frames while the tab is hidden; with reduced motion, one still frame.
- Without WebGL2, or if the font or a canvas fails, the word is plain Oswald text.

## Libraries
| Library | Reason |
|---|---|
| React | Component model for views driven by one current Snapshot |
| JavaScript | Chosen language; JSDoc documents the shapes |
| Vite | Fast dev server and static build |
| Tailwind CSS | Theme tokens and consistent spacing without custom CSS files |
| Motion (`motion` package) | Eases bar heights in the SVG fallback |
| React Router (`react-router`) | Clean, shareable URLs for each screen |
| ShaderGradient (`@shadergradient/react`) | The slow gradient behind the Landing page, loaded lazily |
| `three`, `@react-three/fiber`, `three-stdlib`, `camera-controls` | Needed by ShaderGradient |
| Oswald (`@fontsource-variable/oswald`, OFL-1.1) | Self-hosted wordmark font |
| Harmattan (`@fontsource/harmattan`) | Self-hosted body font |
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
    components/        shared UI: AppShell, CategoryTree, MetallicButton (+ MetallicButton.css, cn.js), GooeyNav (+ GooeyNav.css), PlaybackControls, PseudocodePanel, MetricsPanel, Bars (+ barsLayout.js), LandingBackground, ParticleOrb (+ orbPoints.js), GradientBackground, ShaderBackground (+ morphTargets.js, heroField.js, handoff.js), HeroSort, BarParticles (+ barsParticles.js, particleRenderer.js), SketchCanvas (+ sketchParticles.js), SplashWord (+ splashParticles.js), InputStudio, StructureInput, StructureView (+ structureLayout.js, StructureParticles.jsx)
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
