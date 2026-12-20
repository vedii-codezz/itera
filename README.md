<div align="center">

# Itera

*An interactive algorithm lab*

Watch algorithms run step by step, in step with their pseudocode.<br>
Everything runs in your browser: no backend, no accounts.

**[Try it live →](https://itera-algo.vercel.app)**

![React](https://img.shields.io/badge/React_19-111416?style=flat-square&logo=react&logoColor=A5E5CF)
![Vite](https://img.shields.io/badge/Vite-111416?style=flat-square&logo=vite&logoColor=A5E5CF)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-111416?style=flat-square&logo=tailwindcss&logoColor=A5E5CF)
![Vitest](https://img.shields.io/badge/Vitest-111416?style=flat-square&logo=vitest&logoColor=A5E5CF)
![Vercel](https://img.shields.io/badge/Vercel-111416?style=flat-square&logo=vercel&logoColor=A5E5CF)

<a href="https://itera-algo.vercel.app"><img src="docs/screenshots/home.jpg" alt="Landing page: the headline 'See algorithms think' beside a live Bubble Sort" width="100%"></a>

</div>

## Why

Static code and textbook diagrams hide how data changes over time. Itera shows every comparison and write next to the line of pseudocode that caused it, so you can step forward, step back, and see why one algorithm does more work than another on the same input.

It is built for students learning data structures and algorithms, and as a portfolio piece.

## Take a look

### Visualizer
Play, pause and step through a run. The pseudocode line, comparisons and writes follow along.

![Visualizer running Bubble Sort, with highlighted pseudocode and metrics](docs/screenshots/visualizer.jpg)

<table>
<tr>
<td width="50%" valign="top">

**Race Mode**<br>Up to three sorting algorithms on the same input.

<img src="docs/screenshots/race.jpg" alt="Race Mode with Bubble, Merge and Quick Sort side by side">

</td>
<td width="50%" valign="top">

**Algorithm Library**<br>Search, filter and save from 196 entries.

<img src="docs/screenshots/library.jpg" alt="Algorithm Library cards with worst time and extra space">

</td>
</tr>
<tr>
<td width="50%" valign="top">

**Approach Sketch**<br>See how a pattern solves a problem, without code.

<img src="docs/screenshots/sketch.jpg" alt="Approach Sketch walking through Two Pointers">

</td>
<td width="50%" valign="top">

**Splash page**<br>Where it starts.

<img src="docs/screenshots/splash.jpg" alt="Splash page with the name Itera drawn in dots over a particle orb">

</td>
</tr>
</table>

## What's inside

| | |
|---|---|
| **Visualized** | 22 algorithms, animated step by step |
| **Sketched** | 16 more with a written approach |
| **Planned** | 158 more in the catalog |
| **Your input** | 2 to 18 whole numbers from -99 to 99, or a preset |
| **Built with** | React, JavaScript, Vite, Tailwind CSS, Motion, GSAP, WebGL2, React Router |
| **Tested with** | Vitest and Playwright |

The engine in `src/engine/` is pure JavaScript. It records each step as an immutable snapshot, so stepping back is exact.

## Run it locally

Tested with Node 26.14 and npm 11.

```sh
npm install     # install
npm run dev     # dev server
npm run build   # production build
npm test        # unit tests (Vitest)
npm run lint    # lint (oxlint)
npm run e2e     # end-to-end tests (Playwright, builds first)
```

Once, before the first `npm run e2e` (`--with-deps` installs system packages and may ask for sudo):

```sh
npx playwright install --with-deps chromium
```

## Docs

| File | Content |
|---|---|
| [SPEC](docs/SPEC.md) | Scope and user stories |
| [DESIGN](docs/DESIGN.md) | UI direction and wireframes |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | System design and folders |
| [DATA_MODEL](docs/DATA_MODEL.md) | Client-side entities |
| [TASKS](docs/TASKS.md) | Milestones and what is left |
| [AGENTS](AGENTS.md) | Rules for AI-assisted work |

## Author

Built by [Bedantika Mondal](https://github.com/vedii-codezz). License: [MIT](LICENSE).
