# AGENTS.md

## Project
Itera is a browser-only DSA visualizer (minor project and portfolio piece). No backend, no API, no accounts.

Read before working: `docs/SPEC.md`, `docs/ARCHITECTURE.md`, `docs/DATA_MODEL.md`. For UI work also `docs/DESIGN.md`.

## Commands
| Command | Purpose |
|---|---|
| `npm install` | Install |
| `npm run dev` | Dev server |
| `npm test` | Vitest |
| `npm run lint` | oxlint |
| `npm run typecheck` | tsc, on the TypeScript files only |
| `npm run e2e` | Playwright, Chromium, on a production build |
| `npm run build` | Production build |

## Conventions
- JavaScript, with one exception: the files in `src/components/ui/` and `src/components/layout/` are TypeScript (the glass Navbar), checked by `npm run typecheck`. No other TypeScript without asking. JSDoc for shared shapes.
- Function components and hooks.
- Components `PascalCase.jsx`; other files `camelCase.js`.
- Unit tests next to the source as `*.test.js` (or `*.test.jsx`); E2E in `e2e/`.
- `src/engine/` is pure: no React, no DOM, no timers, no randomness.
- Snapshots are immutable.
- Colors come from theme tokens, never raw hex in components.
- Use the feature and entity names from the docs exactly: Splash page, Landing page, Visualizer, Playback Controls, Pseudocode Panel, Input Studio, Metrics Panel, Race Mode, Algorithm Library, Approach Sketch; `AlgorithmEntry`, `Snapshot`, `PlaybackState`, `RaceSession`, `Preset`.

## Rules for AI-assisted work
- Never push to main. Work on a branch, push the branch, and open a pull request.
- Work on one task from `docs/TASKS.md` at a time; tick it when done.
- Stay in MVP scope. Do not start "later" items.
- Do not add a dependency without asking.
- Do not invent missing requirements: mark TODO or ask.
- Every generator change needs a test. Run tests before saying a task is done.
- If code and docs disagree, say so and update the docs in the same change.
- Keep changes small; do not refactor unrelated code.
- The author must be able to explain the code in an interview: prefer simple and readable over clever.
