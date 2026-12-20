# Itera: Design

## UI direction
- A calm instrument: the Visualizer is the largest thing on screen, controls stay quiet.
- Color carries algorithm state, not decoration.
- Flat surfaces, thin borders, little or no shadow.
- Motion explains change (swap, move). It never delays a step.
- One look everywhere: hard-edged particles on `bg`. No glow or bloom. No gradients, except the dark ShaderGradient behind the Landing page and the chrome rim of the primary button. No blur, with one deliberate exception: the frame of the top bar's links (`.gooey-nav--framed`, `blur(20px) saturate(1.6)`, `surface` at 86%, solid `surface` where `backdrop-filter` is unsupported).
- Exception: the Landing page's particles are decoration. The color and motion rules above apply to all other screens.

## Palette
One dark theme. Colors are defined once, in `src/styles/index.css` as `--color-<name>`; the particle renderer reads the same variables. There is no light theme or toggle.

| Name | Hex | Use |
|---|---|---|
| `bg` | `#010101` | Page, inputs, plot areas, text on accent |
| `surface` | `#162329` (Deep Signal) | Cards, top bar, panels |
| `line` | `#3D616D` (Cognitive Slate) | Borders, dividers, inactive particles. Never text |
| `muted` | `#8DA9AD` (Neural Mist) | Secondary text, particles at rest, default bars |
| `text` | `#DBEAE5` (Synapse White) | Primary text and headings |
| `accent` | `#C8C793` | The single highlight: highlighted roles, active step, focus ring, primary buttons |

### Contrast
`contrast.test.js` checks the text pairs, `line`, `muted` and `accent` at 3:1 on `bg`, and that `line` is never a text color.

| Color | On `bg` | On `surface` |
|---|---|---|
| `text` | 16.8:1 | 12.9:1 |
| `accent` | 12.0:1 | 9.2:1 |
| `muted` | 8.4:1 | 6.4:1 |
| `line` (borders only) | 3.1:1 | 2.4:1 |

`line` borders cards and dividers. Buttons and inputs that sit on `surface` (panels, top bar) use a `muted` border (6.4:1), because `line` there is under the 3:1 wanted for controls.

### Highlight roles
Each role has a color **and** a non-color cue.

| Role | Color | Sideways spread | Cue (in the `text` token) |
|---|---|---|---|
| default | `muted` | none | plain bar |
| compare | `accent` | 1.5px | triangle above |
| swap / write | `accent` | 3px | double arrow / down arrow, and an outline |
| pivot | `accent` | 2px | "P" label |
| pointer (low/mid/high) | `accent` | none | tick and text label under bar |
| range (active window) | `line` particle frame, `muted` bracket | none | bracket under bars |
| sorted / found | `accent` | 0.5px / 2px | check marker |
| best (Kadane) | `accent` | none | second bracket labelled "best" |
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
| `aux` | Band above the array on the same scale; used values are `line`; the next Merge Sort value is `accent` with a triangle |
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
- The links are a `GooeyNav` (below): the current one sits on an `accent` pill. Below 640px the links collapse behind a menu button; Escape or choosing a link closes it.
- Desktop: Visualizer left (about 2/3), Pseudocode Panel and Metrics Panel right.
- Below about 900px: single column (Visualizer, Playback Controls, Metrics Panel, Pseudocode Panel).
- 4/8px spacing scale.

## Key screens
| Screen | Purpose |
|---|---|
| Splash page | The name as `text` particles on `bg` in front of the particle orb, and an "Enter" link (route `/`) |
| Landing page | Introduce Itera and lead into the app (route `/home`) |
| Visualizer | Run one algorithm |
| Input Studio | Build or pick input |
| Race Mode | Compare sorting algorithms |
| Algorithm Library | Browse and choose |
| Approach Sketch | See a pattern's approach as particles; layout in APPROACH_SKETCH.md |
| Not found | Unknown address: an Oswald heading in `text`, one line, links to `/` and `/home` |

## Component styles
| Component | Style |
|---|---|
| Buttons | Primary = `MetallicButton`: `surface` face, `text` label, a 2px rim from `muted` to `text` with a slow reflection, pill shape, at least 44px tall. Secondary = 8px radius, `line` outline (`muted` on `surface`); hover `accent` border; disabled 40% opacity. Focus: 2px `accent` ring. A disabled primary has a flat `line` rim and a `muted` label |
| Primary actions | "Open visualizer", "Enter", Play, "Visualize", "Open in Visualizer", "Add to Race", "Next" on Approach Sketch |
| Reflection | Still with reduced motion, off screen, in a hidden tab, when disabled, and without hardware WebGL |
| Icon buttons | Lucide icons, 40px minimum hit area, `aria-label` |
| Cards | `surface`, 1px `line` border, 12px radius, 16px padding, no shadow. Spacing steps: 4, 8, 12, 16, 24, 32px |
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
- Errors appear on submit, under the field, in the `text` token with an alert icon (never `accent` text), and are announced. Editing the field clears its error.
- "Reset" discards the draft and returns to the applied input.

## Structure view (anything but an array)
- The same layout as the Visualizer, with the structure in place of the bars: boxes for a stack or queue, joined nodes for a list, as particle clouds in muted, accent when marked.
- A marked item also has a heavier outline, dashed when it is only being compared. Table cells are dim until marked. Every value sits on a patch of page colour, and lines are always drawn, so arrowheads are never lost in the particles.
- One step travels; a seek or restart appears at once, as does everything at 4x. Without WebGL2 or with reduced motion it is a still drawing.
- Its Input Studio is a text field with presets and a message naming the bad entry.

## Metrics Panel
- One row per key in the algorithm's `metrics`, then the step count, then best, average, worst and space complexity.
- On the last step: a "Final totals" heading with a check icon, a `text` border and larger bold numbers.

## Top bar links (GooeyNav)
| Item | Direction |
|---|---|
| Colours | Pill `accent` with `bg` text; inactive `muted`; hover and focus text `text`; hover highlight `line`; frame edge `line`; focus ring `accent` |
| Motion | The pill travels as droplets, 500 ms. With reduced motion, or without hardware WebGL, it jumps. Nothing draws while at rest or in a hidden tab |
| No item | On `/home` and unknown addresses no item is marked and there is no pill |
| Phones (below 640px) | Behind the Menu button; the items wrap. Tap targets 44px |
| No WebGL2 | A plain `accent` pill behind the current item |

## Landing page

### Hero
- Full width, no panel. Left: headline, pitch, two buttons. Right: the live field, its step caption and "Click to shuffle". Below both: the six algorithm names. Below 768px these stack in that order and fit one 360x740 screen.
- Headline "See algorithms think." in Oswald (`font-display`), 36px on phones and 72px on wide screens. Pitch in Harmattan, one sentence, about 12 words at most. Final copy: TODO (draft in SPEC.md).
- Headline and pitch are `text`, on `bg`.
- Buttons: "Open visualizer" (primary), "Browse algorithms" (secondary).
- Field: 16 columns of particles sorted by Bubble Sort at 4x, `muted` at rest and `accent` on the compared pair. When sorted it waits 1.5 s, reshuffles and starts again.
- A name that is hovered or focused morphs the field into that algorithm's Library sketch and shows its summary; the sort waits. Each name links to its Library page.
- The sort also waits while paused, off screen or with the tab hidden. With reduced motion it is one still frame.
- Without WebGL the field is not shown: the headline, pitch, buttons and names are the fallback.

### Shader layer
One fixed layer behind the whole page: a slow ShaderGradient water plane in `bg` and `surface`, with the particle canvas over it. The gradient is loaded separately; with reduced motion or paused it is still; without hardware WebGL it is absent (plain `bg`).

| Section | Shape the shader forms |
|---|---|
| Hero | The live sort field (see Hero) |
| Sorting | Four bars behind the four sort links |
| Searching | Sorted cells with a window on one half |
| Array | Running-sum curve; the best stretch is `accent` and thicker |
| Graphs, Trees | Nodes and edges, linking to breadth-first search and the traversals |

| Item | Direction |
|---|---|
| Particles | Every shape is a cloud of `muted` dots on its outline and fill; 7000, or 2800 below 640px |
| Edges | Hard-edged dots at device resolution (up to 2x). No glow, blur or additive blending |
| Emphasis | `line` particles for the discarded half and outside the best stretch; the best stretch is `accent` and thicker |
| Morph | Follows scroll: each particle travels from its place in one shape to its place in the next |
| Phones (below 640px) | Fewer particles; no stagger or curved paths |
| Fallback without WebGL | Plain `bg`; the sort links get a border |

The hero's text sits on `bg` beside or above the field; particles cross it only while travelling or rippling. Elsewhere, text over the particles sits on opaque `surface` panels. So the ratios above apply.

### Particle orb
- On the Splash page only, centred behind the wordmark: about 70% of the screen's height, or 90% of its width below 640px.
- A shell of `muted` points on a Fibonacci sphere (1400, or 600 below 640px) around a denser `accent` "I" (600, or 300). The wordmark is `text`, the brightest thing there. The two share the cap of 7000 particles (2800 below 640px).
- It appears particle by particle, turns and sways slowly and leans towards a mouse over it. A click squeezes it; as a click also opens the Landing page, this is seen while it fades out (700 ms).
- Its own canvas; it takes no pointer events. It waits in a hidden tab. With reduced motion it is one still frame and leaves with a plain cut. No orb without WebGL2.
- Written for Itera from scratch.

### Reduced motion
- With `prefers-reduced-motion: reduce`, the shapes are still and there is no morph: the screen shows the shape of the nearest section.
- Otherwise a fixed pause/play button stops the time-based motion. Scrolling still morphs.
- With reduced motion there is also no ripple, no pointer effect, and Enter is a plain cut.
- The canvas is decorative: `aria-hidden`. It listens on the window, so it never blocks a link or button.

### Interaction
| Item | Direction |
|---|---|
| Enter | The Splash particles travel into the hero bars in 900 ms while the hero text fades in and the orb fades out (700 ms) |
| Mouse on the hero | `muted` particles within 60px turn towards `text`, without moving. The compared pair stays `accent`. Touch has no effect |
| Pointer and touch below the hero | Particles within 90px (55px below 640px) move away and turn `accent`; they spring back |
| Ripple | A click or tap on the hero (the field also reshuffles), outside links and buttons: an `accent` front moves out, and particles swing and settle |

### Page content
- Hero, sorting, searching, array, graph and tree sections, a closing "Open visualizer" button, then the footer.
- The first six algorithm names from the registry are links in the hero, to their Library pages. The sorting, searching and array sections below link to the Visualizer (without choosing the algorithm yet: TODO); the graph and tree sections link to Library pages.
- Footer: GitHub link. Author and license: TODO.
- The Landing page has the same top bar as every screen. The Splash page has none.

## Wireframes

### Landing page
```
+--------------------------------------------+
| ITERA   Visualizer ...                     |
+--------------------------------------------+
| See algorithms think.  |  live sort field  |  (phones: stacked)
| pitch / two buttons    |  step caption     |
|        six algorithm names                 |
+--------------------------------------------+
|                 Sorting                    |
|   [Bubble] [Insertion] [Merge] [Quick]     |  bars (rows on phones)
+--------------------------------------------+
|      Searching, Array: text, shape, link   |
|      Graphs, Trees: text, shape            |
|             [Open visualizer]              |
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
- `/library`: a category tree, a search box, status chips (All, Visualized, Sketch, Planned; radios, so arrow keys move between them), a result count, and the cards. The whole card is a link. Visualized entries come first.
- The tree is a column from 900px and sits behind a "Category: …" button below it. Its buttons are toggles; a category with subcategories shows them when chosen.
- A card shows the name, status badge (accent border, muted border or line border, always with the word), idea, times, space, and for sorts stable and in place.
- `/library/:id`: back link, name, badge, category and level, prerequisites (links) and practice problems. A visualized entry also has the explanation, "Open in Visualizer" and (sorts) "Add to Race", a still particle sketch with a caption, when to use it and when not, and pseudocode. Others have the idea and complexity; "planned" says "Not built yet", "sketch" links to Approach Sketch. One column below 900px.
```
+------------------------------------------------------------------+
| ITERA    Visualizer  Input Studio  Race Mode [Library]           |
+--------------+---------------------------------------------------+
| All          | Search [        ] (All)(Visualized)(Sketch)(...)  |
| Linear data  | Showing 195 of 195                                |
| Sorting      | +---------------+ +---------------+               |
| Searching    | | Bubble Sort   | | Insertion ... |               |
| ...          | +---------------+ +---------------+               |
+--------------+---------------------------------------------------+
```

## TODO
- Logo and favicon
- Fonts
