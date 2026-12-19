# Itera

A browser-only DSA visualizer: watch algorithms run step by step, synced with pseudocode. No backend, no accounts.

Status: **in progress**. Landing page done; the Visualizer works with preset or custom input. Engine progress is in [docs/TASKS.md](docs/TASKS.md).

## Target users
- CS students learning data structures and algorithms
- Recruiters and interviewers viewing the portfolio

## Problem
- Static code and textbook diagrams hide how an algorithm's state changes over time.
- It is hard to connect a line of pseudocode to what happens to the data.
- It is hard to see why one algorithm does more work than another on the same input.

## Features (MVP)
- Algorithms: Bubble Sort, Insertion Sort, Merge Sort, Quick Sort, Binary Search, Kadane
- **Landing page**
- **Visualizer** (SVG), **Playback Controls**, **Pseudocode Panel**, **Metrics Panel**
- **Input Studio**: up to 48 integers, 8 presets
- **Race Mode**: compare sorting algorithms side by side
- **Algorithm Library**

## Tech stack
React, JavaScript, Vite, Tailwind CSS, Motion, SVG, Lucide, React Router, WebGL2, Vitest, Playwright, Vercel

## Setup
Tested with Node 26.14 and npm 11.

```sh
npm install     # install
npm run dev     # dev server
npm run build   # production build
npm test        # unit tests (Vitest)
npm run lint    # lint (oxlint)
npm run e2e     # end-to-end tests (Playwright, builds first)
```

Once, before the first `npm run e2e` (the second flag installs system packages and may ask for sudo):

```sh
npx playwright install --with-deps chromium
```

## Docs
| File | Content |
|---|---|
| [docs/SPEC.md](docs/SPEC.md) | Scope and user stories |
| [docs/DESIGN.md](docs/DESIGN.md) | UI direction and wireframes |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System design and folders |
| [docs/DATA_MODEL.md](docs/DATA_MODEL.md) | Client-side entities |
| [docs/TASKS.md](docs/TASKS.md) | Milestones |
| [AGENTS.md](AGENTS.md) | Rules for AI-assisted work |

## License / author
TODO
