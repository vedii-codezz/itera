# Itera: Design

## UI direction
- A calm instrument: the Visualizer is the largest thing on screen, controls stay quiet.
- Color carries algorithm state, not decoration.
- Flat surfaces, thin borders, little or no shadow.
- Motion explains change (swap, move). It never delays a step.
- Exception: the Landing page has a decorative, moving shader behind it. The color and motion rules above apply to all other screens.

## Palette
| Name | Hex |
|---|---|
| Black | `#0B0B0E` |
| Mint | `#9FD5C8` |
| Red | `#A01F2D` |
| Milky | `#F1EDE6` |
| Flashlight | `#B76CDE` |
| Silver | `#C8CDD2` |

### Theme tokens
| Token | Dark | Light |
|---|---|---|
| `bg` | Black | Milky |
| `text` | Milky | Black |
| `text-muted` | Silver | Black at 70% opacity (7.0:1) |
| `border` | Silver, low opacity | Black, low opacity |
| `focus` | Flashlight | Black |

### Contrast rules
| Color | On Black | On Milky | Use |
|---|---|---|---|
| Mint | 12.0:1 | 1.4:1 | Text in dark only; fill in light needs a Black outline |
| Silver | 12.3:1 | 1.4:1 | Same as Mint |
| Flashlight | 5.8:1 | 2.9:1 | Text in dark only; fill in light needs a Black outline |
| Red | 2.6:1 | 6.6:1 | Text in light only; fill in dark needs a Milky outline |

### Highlight roles
Each role has a color **and** a non-color cue.

| Role | Color (fill) | Cue (in the `text` token) |
|---|---|---|
| default | Silver | plain bar |
| compare | Flashlight | triangle above |
| swap / write | Red | double arrow / down arrow |
| pivot | Flashlight | "P" label |
| pointer (low/mid/high) | Flashlight | tick and text label under bar |
| range (active window) | Silver band | bracket under bars |
| sorted / found | Mint | check marker |
| best (Kadane) | Mint line | second bracket labelled "best" |
| target (Binary Search) | none | dashed outline and a label "target"; when absent, a dashed line and caret between bars |

### Visualizer bars
| Item | Rule |
|---|---|
| Outline | Every bar has a 1px `text` outline (covers the light and dark outline rules above) |
| Fill when roles overlap | swap/write, then found, compare, pivot, pointer, sorted, default |
| Cues | All stack: compare triangle, swap double arrow, write down arrow, "P", check, dashed target outline |
| Pointers | Flashlight tick and a text label; `low`, `mid`, `high` each have their own row |
| Range, best | Band and `text` bracket; best adds a Mint line and "best" |
| Gap | Dashed `text` line and caret between bars, labelled "target"; also before the first and after the last bar |
| `aux` | Band above the array on the same scale; used values fade to 30%; the next Merge Sort value is Flashlight with a triangle |
| Narrow bars | Value labels are hidden when they do not fit |
| Labels | Always the `text` token, never a role color |
| Motion | Bar heights ease over 120 ms; instant with reduced motion. Bars do not travel when swapped |

## Typography
TODO: brand fonts not specified. Assumed until decided:
| Use | Font | Size |
|---|---|---|
| UI text | system sans stack | 14-16px |
| Headings | system sans, semibold | 20-32px |
| Pseudocode, values, metrics | system monospace, tabular numbers | 13-15px |

## Layout
- Top bar: logo, Visualizer, Input Studio, Race Mode, Library, theme toggle.
- The nav label "Library" means the Algorithm Library.
- The active link is underlined and semibold. Below 640px the links collapse behind a menu button; Escape or choosing a link closes it.
- Desktop: Visualizer left (about 2/3), Pseudocode Panel and Metrics Panel right.
- Below about 900px: single column (Visualizer, Playback Controls, Metrics Panel, Pseudocode Panel).
- 4/8px spacing scale.

## Key screens
| Screen | Purpose |
|---|---|
| Landing page | Introduce Itera and lead into the app (route `/`) |
| Visualizer | Run one algorithm |
| Input Studio | Build or pick input |
| Race Mode | Compare sorting algorithms |
| Algorithm Library | Browse and choose |

## Component styles
| Component | Style |
|---|---|
| Buttons | 8px radius; primary = Mint fill with Black text (add Black outline in light); secondary = outline |
| Icon buttons | Lucide icons, 40px minimum hit area, `aria-label` |
| Cards | 1px border, 12px radius, no shadow |
| Inputs | 1px border, visible focus ring, error text below with an icon |
| Speed control | Segmented: 0.25x, 0.5x, 1x, 2x, 4x; the chosen one is filled and bold |
| Seek | Slider next to a "Step 12 / 48" counter |
| Shortcuts | Space = play/pause, Left/Right = step. Ignored with a modifier key, while typing and on a select. Space is also left to a focused button or link, arrows to a speed radio |
| Bars | SVG rects; value labels when space allows; negative values go below a zero baseline |
| Code line | Active line: background tint, `text` left bar, ">" marker and bold. Long lines wrap. A step without a valid line keeps the previous one |

## Input Studio
- Its own screen (`/input`), and also a panel on the Visualizer, opened by "Edit input". Nothing changes until "Visualize" accepts the draft; on `/input` that also opens the Visualizer.
- Presets and "Randomize" (12 values, 1 to 49) fill the fields. A preset brings its target; Randomize keeps the current one.
- Values may be separated by commas, spaces or new lines; extra separators are ignored. Enter submits.
- The target field shows only for algorithms with `needsTarget`.
- For algorithms with `requiresSorted`, unsorted values show "This input will be sorted".
- Errors appear on submit, under the field, in the `text` token with an alert icon (no Red text on Black), and are announced. Editing the field clears its error.
- "Reset" discards the draft and returns to the applied input.

## Metrics Panel
- One row per key in the algorithm's `metrics`, then the step count, then best, average, worst and space complexity.
- On the last step: a "Final totals" heading with a check icon, a `text` border and larger bold numbers.

## Landing page

### Landing palette
Used by the Landing page now, and meant for the rest of the app later. Defined once, in `src/styles/index.css`; the shader reads the same variables. Other screens still use the palette above.

| Token | Hex | Use |
|---|---|---|
| `ink` | `#0B0B0B` | Page background, text panels |
| `coal` | `#1A1A1A` | Not used yet |
| `charcoal` | `#333333` | Top-bar border |
| `ash` | `#6B6B6B` | Not for text (3.7:1) |
| `fog` | `#D9D9D9` | Text |
| `snow` | `#FFFFFF` | Headings, button text, focus ring |
| `plum`, `navy`, `spruce` | `#1C1A1E`, `#1C242A`, `#3D4D51` | CSS fallback gradient |
| `sage` | `#838378` | Footer text, link borders; not for text over particles (2.7:1) |
| `sand` | `#C4BAA4` | Particles, main button outline |
| `wine` | `#6D0E13` | The single strong accent: the main button fill. Not for text, focus or particles (1.6:1 on `ink`) |

### Hero text rules
- Order: name, one-line pitch, two buttons.
- Heading "Itera"; pitch is one sentence, about 12 words at most. Final copy: TODO (draft in SPEC.md).
- Heading is `snow`, pitch is `fog`.
- Buttons: "Open visualizer" (`wine` fill, `snow` text, `sand` outline), "Browse algorithms" (`fog` outline, `snow` text).
- Heading size 40-56px on desktop, 32-40px on mobile; pitch 16-20px (assumed until fonts are chosen).

### Shader layer
One fixed canvas behind the whole page, below the top bar. The page under the bar is dark in both themes.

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
| `sage` (footer only) | 5.1:1 | 2.7:1, not used |

`snow` on `wine` is 12.2:1. The focus ring is `snow` everywhere on the Landing page. The top bar is dark there in both themes, so the theme toggle shows no change until another screen.

### Reduced motion
- With `prefers-reduced-motion: reduce`, the shapes are still and there is no morph: the screen shows the shape of the nearest section.
- Otherwise a fixed pause/play button stops the time-based motion. Scrolling still morphs.
- The canvas is decorative: `aria-hidden`, and it takes no pointer or touch input.

### Page content
- Hero, then one section per algorithm group, then two "Coming soon" teasers, then the footer.
- All six algorithm names from the registry are links. Assumed: each opens the Visualizer with that algorithm.
- Footer: GitHub link. Author and license: TODO.
- The Landing page has the same top bar as every screen.

## Wireframes

### Landing page
```
+--------------------------------------------+
| ITERA   Visualizer ...               (o/*) |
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
| ITERA   [Visualizer] Input Studio  Race Mode  Library      (o/*) |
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
| ITERA    Visualizer [Input Studio] Race Mode  Library      (o/*) |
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
| ITERA    Visualizer  Input Studio [Race Mode] Library      (o/*) |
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
```
+------------------------------------------------------------------+
| ITERA    Visualizer  Input Studio  Race Mode [Library]     (o/*) |
+------------------------------------------------------------------+
| Filter: [All] [Sorting] [Searching] [Array]                      |
+---------------------+---------------------+----------------------+
| Bubble Sort         | Insertion Sort      | Merge Sort           |
| short summary       | short summary       | short summary        |
| O(n^2) / O(1)       | O(n^2) / O(1)       | O(n log n) / O(n)    |
| [Visualize]         | [Visualize]         | [Visualize]          |
+---------------------+---------------------+----------------------+
| Quick Sort          | Binary Search       | Kadane               |
| short summary       | short summary       | short summary        |
| O(n log n)*/O(log n)| O(log n) / O(1)     | O(n) / O(1)          |
| [Visualize]         | [Visualize]         | [Visualize]          |
+---------------------+---------------------+----------------------+
  * average; worst case O(n^2) time. Space: O(log n) average, O(n) worst case
```

## TODO
- Logo and favicon
- Fonts
- Motion durations per speed
