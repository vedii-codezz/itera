# Itera: Design

## UI direction
- A calm instrument: the Visualizer is the largest thing on screen, controls stay quiet.
- Color carries algorithm state, not decoration.
- Flat surfaces, thin borders, little or no shadow.
- Motion explains change (swap, move). It never delays a step.
- One look everywhere: hard-edged particles on `ink`. No glow, bloom or blur.
- Exception: the Landing page's particles are decoration. The color and motion rules above apply to all other screens.

## Palette
One dark theme. Colors are defined once, in `src/styles/index.css`; the particle renderer reads the same variables. There is no light theme or toggle.

| Name | Hex | Use |
|---|---|---|
| `ink` | `#0B0B0B` | Page background, text panels |
| `coal` | `#1A1A1A` | Card hover in the Algorithm Library |
| `charcoal` | `#333333` | Active code line, chart range band, decorative lines |
| `ash` | `#6B6B6B` | Used values in a buffer. Never text |
| `fog` | `#D9D9D9` | Text |
| `snow` | `#FFFFFF` | Headings, button text, focus ring, compared bars |
| `plum`, `navy`, `spruce` | `#1C1A1E`, `#1C242A`, `#3D4D51` | Landing CSS fallback gradient |
| `sage` | `#838378` | Borders and default bars. Never text |
| `sand` | `#C4BAA4` | Muted text, sorted bars, Landing particles |
| `wine` | `#6D0E13` | The single strong accent: main button fill, swap and write bars. Never text or focus (1.6:1 on `ink`) |

### Theme tokens
| Token | Color |
|---|---|
| `bg` | `ink` |
| `text` | `fog` |
| `text-muted` | `sand` |
| `border` | `sage` |
| `focus` | `snow` |

### Contrast rules
`contrast.test.js` checks these, and that `ash`, `sage` and `wine` are never a text color.

| Pair | Needs |
|---|---|
| `fog` on `ink`, `charcoal`; `snow` on `wine`; `sand` on `ink`, `charcoal`; `ink` on `fog` | 4.5:1 (text) |
| `ash`, `sage`, `sand`, `fog`, `snow` on `ink` | 3:1 (particles, borders) |

### Highlight roles
Each role has a color **and** a non-color cue.

| Role | Color | Sideways spread | Cue (in the `text` token) |
|---|---|---|---|
| default | `sage` | none | plain bar |
| compare | `snow` | 1.5px | triangle above |
| swap / write | `wine` | 3px | double arrow / down arrow, and an outline |
| pivot | `fog` | 2px | "P" label |
| pointer (low/mid/high) | `fog` | none | tick and text label under bar |
| range (active window) | `sage` particle frame, `fog` bracket | none | bracket under bars |
| sorted / found | `sand` | 0.5px / 2px | check marker |
| best (Kadane) | `sand` | none | second bracket labelled "best" |
| target (Binary Search) | none | none | dashed outline and a label "target"; when absent, a dashed line and caret between bars |

### Visualizer bars
| Item | Rule |
|---|---|
| Drawing | Each bar is a column of particles, its height tracking the value, with a dense edge at the value's end. SVG on top carries cues, labels, outlines and `aria-label` |
| Displacement | Sideways only: a lift would change the value read |
| Fill when roles overlap | swap/write, then found, compare, pivot, pointer, sorted, default |
| Cues | All stack: compare triangle, swap double arrow, write down arrow, "P", check, dashed target outline |
| Pointers | Tick and a text label; `low`, `mid`, `high` each have their own row |
| Gap | Dashed `text` line and caret between bars, labelled "target"; also before the first and after the last bar |
| `aux` | Band above the array on the same scale; used values are `ash`; the next Merge Sort value is `snow` with a triangle |
| Narrow bars | Value labels are hidden when they do not fit |
| Labels | Always the `text` token, never a role color |
| Travel | On a swap or write, particles move from the old place to the new one in 0.6 of a step; at 4x, and on a seek or restart, they jump |
| Particle cap | 16000 on the Visualizer; 24000 shared by the Race Mode lanes; half below 640px |
| Fallback | Solid SVG bars with `text` outlines: reduced motion, no WebGL2, or a lost context. Heights ease over 120 ms, instant with reduced motion |

## Typography
Body text is Harmattan (`@fontsource/harmattan`, OFL-1.1, latin 400, 600 and 700, `font-display: swap`, regular preloaded), set by `--font-body` with `system-ui, sans-serif` as fallback. It draws small, so the body is 18px with a line height of 1.6. TODO: heading font.
| Use | Font | Size |
|---|---|---|
| Wordmark (Splash page, top bar) | Oswald, self-hosted (`--font-display`) | Splash: fitted to the screen |
| UI text | Harmattan | 17-18px (`text-xs` 15px) |
| Headings | system sans, semibold | 20-32px |
| Pseudocode, values, metrics | system monospace, tabular numbers | 11-16px |

## Layout
- Top bar: logo, Visualizer, Input Studio, Race Mode, Approach Sketch, Library.
- The nav label "Library" means the Algorithm Library.
- The active link is underlined and semibold. Below 640px the links collapse behind a menu button; Escape or choosing a link closes it.
- Desktop: Visualizer left (about 2/3), Pseudocode Panel and Metrics Panel right.
- Below about 900px: single column (Visualizer, Playback Controls, Metrics Panel, Pseudocode Panel).
- 4/8px spacing scale.

## Key screens
| Screen | Purpose |
|---|---|
| Splash page | The name alone, as `sand` particles on `ink`, and an "Enter" link (route `/`) |
| Landing page | Introduce Itera and lead into the app (route `/home`) |
| Visualizer | Run one algorithm |
| Input Studio | Build or pick input |
| Race Mode | Compare sorting algorithms |
| Algorithm Library | Browse and choose |
| Approach Sketch | See a pattern's approach as particles; layout in APPROACH_SKETCH.md |
| Not found | Unknown address: an Oswald heading in `snow`, one line, links to `/` and `/home` |

## Component styles
| Component | Style |
|---|---|
| Buttons | 8px radius; primary = `wine` fill, `snow` text, `sand` outline; secondary = outline |
| Icon buttons | Lucide icons, 40px minimum hit area, `aria-label` |
| Cards | 1px border, 12px radius, no shadow |
| Inputs | 1px border, visible focus ring, error text below with an icon |
| Speed control | Segmented: 0.25x, 0.5x, 1x, 2x, 4x; the chosen one is filled and bold |
| Seek | Slider next to a "Step 12 / 48" counter |
| Shortcuts | Space = play/pause, Left/Right = step. Ignored with a modifier key, while typing and on a select. Space is also left to a focused button or link, arrows to a speed radio |
| Bars | Particles under SVG (see Visualizer bars); value labels when space allows; negative values go below a zero baseline |
| Code line | Active line: background tint, `text` left bar, ">" marker and bold. Long lines wrap. A step without a valid line keeps the previous one |

## Input Studio
- Its own screen (`/input`), and also a panel on the Visualizer, opened by "Edit input". Nothing changes until "Visualize" accepts the draft; on `/input` that also opens the Visualizer.
- Presets and "Randomize" (12 values, 1 to 49) fill the fields. A preset brings its target; Randomize keeps the current one.
- Values may be separated by commas, spaces or new lines; extra separators are ignored. Enter submits.
- The target field shows only for algorithms with `needsTarget`.
- For algorithms with `requiresSorted`, unsorted values show "This input will be sorted".
- Errors appear on submit, under the field, in the `text` token with an alert icon (never `wine` text), and are announced. Editing the field clears its error.
- "Reset" discards the draft and returns to the applied input.

## Metrics Panel
- One row per key in the algorithm's `metrics`, then the step count, then best, average, worst and space complexity.
- On the last step: a "Final totals" heading with a check icon, a `text` border and larger bold numbers.

## Landing page

### Hero text rules
- Order: name, one-line pitch, two buttons.
- Heading "Itera"; pitch is one sentence, about 12 words at most. Final copy: TODO (draft in SPEC.md).
- Heading is `snow`, pitch is `fog`.
- Buttons: "Open visualizer" (`wine` fill, `snow` text, `sand` outline), "Browse algorithms" (`fog` outline, `snow` text).
- Heading size 40-56px on desktop, 32-40px on mobile; pitch 16-20px (assumed until fonts are chosen).

### Shader layer
One fixed canvas behind the whole page.

| Section | Shape the shader forms |
|---|---|
| Hero | A loose field of particle clusters |
| Sorting | Four bars behind the four sort links |
| Searching | Sorted cells with a window on one half |
| Array | Running-sum curve; the best stretch is brighter and thicker |
| Graphs, Trees | Nodes and edges, marked "Coming soon" |

| Item | Direction |
|---|---|
| Particles | Every shape is a cloud of `sand` dots on its outline and fill; 7000, or 2800 below 640px |
| Edges | Hard-edged dots at device resolution (up to 2x). No glow, blur or additive blending |
| Emphasis | Dimmer particles for the discarded half and outside the best stretch; the best stretch is also thicker |
| Morph | Follows scroll: each particle travels from its place in one shape to its place in the next |
| Phones (below 640px) | Fewer particles; no stagger or curved paths |
| Fallback without WebGL | Static CSS gradient of `spruce`, `navy` and `plum`; the sort links get a border |

### Contrast
The worst case is a `sand` particle under a 70% `ink` text panel. `contrast.test.js` checks the text pairs.

| Text | On flat `ink` | On the worst panel |
|---|---|---|
| `snow` | 19.7:1 | 10.4:1 |
| `fog` | 13.9:1 | 7.4:1 |

`snow` on `wine` is 12.2:1. The focus ring is `snow` everywhere.

### Reduced motion
- With `prefers-reduced-motion: reduce`, the shapes are still and there is no morph: the screen shows the shape of the nearest section.
- Otherwise a fixed pause/play button stops the time-based motion. Scrolling still morphs.
- The canvas is decorative: `aria-hidden`, and it takes no pointer or touch input.

### Page content
- Hero, then one section per algorithm group, then two "Coming soon" teasers, then the footer.
- All six algorithm names from the registry are links. Assumed: each opens the Visualizer with that algorithm.
- Footer: GitHub link. Author and license: TODO.
- The Landing page has the same top bar as every screen. The Splash page has none.

## Wireframes

### Landing page
```
+--------------------------------------------+
| ITERA   Visualizer ...                     |
+--------------------------------------------+
|        Itera / pitch / two buttons         |  soft gradient
+--------------------------------------------+
|                 Sorting                    |
|   [Bubble] [Insertion] [Merge] [Quick]     |  bars (rows on phones)
+--------------------------------------------+
|      Searching, Array: text, shape, link   |
|      Graphs, Trees: text, shape            |
+--------------------------------------------+
| GitHub                                [||] |
+--------------------------------------------+
```

### Visualizer
```
+------------------------------------------------------------------+
| ITERA   [Visualizer] Input Studio  Race Mode  Library            |
+------------------------------------------------------------------+
| Algorithm: [Quick Sort v]   Input: Random      [Edit input]      |
+--------------------------------------------+---------------------+
|                                            | PSEUDOCODE          |
|          #                                 |  1 quickSort(a,l,h) |
|      #   #       #                         |  2   if l < h       |
|      #   #   #   #       #                 | >3     p = partition|
|  #   #   #   #   #   #   #                 |  4     ...          |
|  7   12  9   3   15  5   8                 +---------------------+
|          ^                   P             | METRICS             |
|                                            |  Comparisons     12 |
|  "Compare 9 with pivot 8"                  |  Writes           8 |
+--------------------------------------------+---------------------+
| [|<] [<] [ > / || ] [>]   Step 23 / 61 ======o-----  [.. 1x ..]  |
+------------------------------------------------------------------+
```

### Input Studio
The wireframe shows the `/input` screen. The same content is also a panel on `/visualizer`.
```
+------------------------------------------------------------------+
| ITERA    Visualizer [Input Studio] Race Mode  Library            |
+------------------------------------------------------------------+
| Presets                                                          |
| [Random] [Sorted] [Reversed] [Nearly sorted]                     |
| [Few unique] [All equal] [Mixed signs] [Small]                   |
|                                                                  |
| Values (integers, comma or space separated)          7 / 48      |
| [ 7, 12, 9, 3, 15, 5, 8                                       ]  |
|                                                                  |
| Target (Binary Search only)  [ 9   ]                             |
|                                                                  |
| Preview:  # ## ### # #### ## ###                                 |
|                                            [Reset] [Visualize >] |
+------------------------------------------------------------------+
```

### Race Mode
- Sorting algorithms only, 2-4 lanes; a note says why Binary Search and Kadane are missing.
- "Edit input" opens the Input Studio panel; the input is the same one the Visualizer uses.
- One set of Playback Controls. A lane shows its counts, then "Finished in n steps".
- When all lanes finish, the fewest steps get a `text` border, a trophy and "Fewest steps" (every lane on a tie).
```
+------------------------------------------------------------------+
| ITERA    Visualizer  Input Studio [Race Mode] Library            |
+------------------------------------------------------------------+
| Lanes: [x] Bubble [ ] Insertion [x] Merge [x] Quick [Edit input] |
+--------------------+----------------------+----------------------+
| Bubble Sort        | Merge Sort           | Quick Sort           |
|   # ## # ### ##    |   # # ## ## ### ###  |   # # ## ### ## ###  |
| comparisons     18 | comparisons       11 | comparisons       14 |
| writes          18 | writes            12 | writes            12 |
| running            | done (step 40)       | running              |
+--------------------+----------------------+----------------------+
| [|<] [<] [ > / || ] [>]     tick 40/120 ===o------      [1x]     |
+------------------------------------------------------------------+
```

### Algorithm Library
- `/library`: a search box, then chips (All, Sorting, Searching, Array problems; radios, so arrow keys move between them), a result count, and the cards. The whole card is a link.
- A card shows the name, summary, best, average and worst time, space, and for sorts stable and in place.
- `/library/:id`: back link, name, explanation, "Open in Visualizer" and (sorts) "Add to Race", a still particle sketch with a caption, when to use it and when not, pseudocode and a complexity table. One column below 900px.
```
+------------------------------------------------------------------+
| ITERA    Visualizer  Input Studio  Race Mode [Library]           |
+------------------------------------------------------------------+
| Search [          ]  (All) (Sorting) (Searching) (Array problems) |
+---------------------+---------------------+----------------------+
| Bubble Sort         | Insertion Sort      | Merge Sort           |
| short summary       | short summary       | short summary        |
| complexity rows     | complexity rows     | complexity rows      |
+---------------------+---------------------+----------------------+
| Quick Sort          | Binary Search       | Kadane               |
+---------------------+---------------------+----------------------+
```

## TODO
- Logo and favicon
- Fonts
