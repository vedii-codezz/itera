# Itera: Architecture

## System overview
Itera is a static, browser-only single-page app (React, Vite, Tailwind, Motion, SVG) that visualizes data structures and algorithms. There is no API, no backend, no accounts and no database, so there is no `docs/API.md`; it is hosted as static files on Vercel. Each algorithm is a generator that yields immutable Snapshots; the whole run is built first, and a playback controller moves an index over it while the views draw the current Snapshot.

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

Key: Silver = inputs, Mint = the pure engine, Flashlight = playback, Milky = screens.

```mermaid
%%{init: {"theme": "base", "flowchart": {"curve": "linear", "nodeSpacing": 28, "rankSpacing": 36},
  "themeVariables": {"fontFamily": "Inter, sans-serif", "fontSize": "14px", "primaryColor": "#0B0B0E",
  "primaryTextColor": "#F1EDE6", "primaryBorderColor": "#C8CDD2", "lineColor": "#C8CDD2",
  "edgeLabelBackground": "#0B0B0E"}}}%%
flowchart LR
  R["registry.js<br/>AlgorithmEntry list"] --> G["entry.run(values, target)<br/>generator function*"]
  I["input<br/>values, target"] --> G
  G -->|"yields Snapshot"| B["buildRun<br/>clone, deep freeze, cap 20,000"]
  B --> C[("Snapshot[]<br/>run cache")]
  C --> P["createPlayback<br/>index, speed 0.25x to 4x,<br/>play, pause, step, seek"]
  C --> S["createRaceSession<br/>one run per lane"]
  P --> V["Visualizer<br/>Bars or StructureView,<br/>Pseudocode and Metrics Panels"]
  S --> M["Race Mode<br/>each lane shows min(tick, last)"]

  classDef data stroke:#C8CDD2,stroke-width:2px
  classDef engine stroke:#9FD5C8,stroke-width:2px
  classDef player stroke:#B76CDE,stroke-width:2px
  classDef screen stroke:#F1EDE6,stroke-width:2px
  class R,I data
  class G,B,C,S engine
  class P player
  class V,M screen
```

## How the parts fit
| Part | Responsibility | Must not |
|---|---|---|
| Engine | Run a generator to completion, freeze and cache each Snapshot | Import React or touch the DOM |
| Registry | One `AlgorithmEntry` per algorithm; the only list of algorithms | Hold run state |
| Playback controller | Move an index over the cache on a timer | Run algorithm logic |
| Views | Render the current Snapshot | Compute or mutate algorithm state |

- The whole run is generated before playback, so step back, step forward, seek and restart are index changes. Speeds are 0.25x, 0.5x, 1x, 1.5x, 2x and 4x (`SPEEDS`); one step lasts `STEP_MS / speed`.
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
- `AppShell` renders the one `Navbar` (`components/layout/Navbar.tsx`: a floating, sticky glass bar from `components/ui/`; under 768px a menu button and a modal sheet) and sets `<html data-lab>` off `/home`, under which `index.css` gives the Redesign Guide's colours and fonts.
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

## Folder structure (`src/`)
```
src/
  engine/          pure: no React, no DOM, no timers, no randomness
    algorithms/    one file per family (bubbleSort.js ... graphs.js): generators + pseudocode arrays
    registry.js    the algorithms array (AlgorithmEntry) and `featured`
    buildRun.js    drains a generator into a frozen Snapshot[]; SNAPSHOT_CAP = 20000
    raceSession.js one run per Race Mode lane, laneAt, fewest
    types.js       JSDoc shapes
  playback/        playbackController.js (createPlayback, no React), usePlayback.js, useShortcuts.js, fakeScheduler.js (test helper)
  components/      shared UI: Bars, StructureView, Cells, PlaybackControls, PseudocodePanel, MetricsPanel,
                   InputStudio, AlgorithmPicker, particles and hero pieces, and their pure helpers
  views/           Splash, Landing, Visualizer, RaceMode, Sketch, AlgorithmLibrary, NotFound
  data/            presets, input parsing, structureInputs, catalog, algorithmSketches, patterns, walks
  settings/        useSettings.js, useSaved.js (localStorage)
  styles/          index.css (theme tokens)
  App.jsx, main.jsx
```
Tests sit next to the source as `*.test.js(x)`; end-to-end specs are in `e2e/`.

## Add an algorithm
1. Write the generator in `src/engine/algorithms/` (`export function*`). Copy the shape of `bubbleSort.js`: a `pseudocode` string array, and each `yield` a Snapshot whose `line` indexes that array and whose `metrics` keys are listed in the entry.
2. Add an `AlgorithmEntry` to `algorithms` in `registry.js`, in SPEC order.
3. Add its id to `VISUALIZED` in `data/catalog.js` (`catalog.test.js` requires "visualized" to equal the registry) and a drawing to `data/algorithmSketches.js` (every algorithm needs one).
4. Optional real code: a `code` map on the entry (`engine/algorithms/*Code.js`), one `{source, map}` for each language in `data/codeLanguages.js`; the Inspector shows a Code tab only when the entry has it. A new language is one item in `LANGUAGES` plus one key under each `code`; `engine/code.test.js` fails until every algorithm that has `code` has it.
5. Only if needed: a new metric name goes in `components/metricLabels.js`; an input that is not a plain array needs a kind in `data/structureInputs.js` and `input` on the entry.
6. Tests: a generator test (its final Snapshot against a plain reference loop, as in `engine/reference.test.js`) and the id added to the order list in `registry.test.js`. Run `npm test`.

The Visualizer, Pseudocode Panel, Metrics Panel and playback need no change. Race Mode takes only the six comparison sorts in `RACER_IDS` (`raceSession.js`).

## Assumptions
- Tailwind v4, with theme tokens in CSS (`@theme`).
- State lives in React hooks and context; no state library.

## TODO
- Bundle budget
- Node version and package manager (assumed: current LTS, npm)
