# Itera: Design

## UI direction
- A calm instrument: the Visualizer is the largest thing on screen, controls stay quiet.
- Color carries algorithm state, not decoration.
- Flat surfaces, thin borders, little or no shadow.
- Motion explains change (swap, move). It never delays a step.
- One look everywhere: hard-edged particles on `bg`. No glow or bloom. No gradients, except the faint glow and grid behind the Landing page and the chrome rim of the primary button. No blur, with one deliberate exception: the frame of the top bar's links (`.gooey-nav--framed`, `blur(20px) saturate(1.6)`, `surface` at 86%, solid `surface` where `backdrop-filter` is unsupported).
- The Landing page follows the Itera Hero Design Guide, with its own palette (below).

## Palette
One dark theme, plus the Landing page's palette (see Landing page). Colors are defined once, in `src/styles/index.css` as `--color-<name>`; the particle renderer reads the same variables. There is no light theme or toggle.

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
| default | `muted` | 1px | plain bar |
| compare | `active` | 1px | triangle above |
| swap / write | `active` | 2px | triangle above |
| pivot | `active` | 1px | "P" label |
| pointer (low/mid/high) | `active` | 1px | tick and text label under bar |
| range (active window) | faint band, bracket | none | bracket under bars; a search also fades the values outside it |
| sorted / found | `accent` | 1px | check marker |
| best (Kadane) | `accent` | none | second bracket labelled "best" |
| target (Binary Search) | none | none | dashed outline and a label "target"; when absent, a dashed line and caret between bars |

### Visualizer bars
| Item | Rule |
|---|---|
| Drawing | An SVG rectangle per value: a faint fill, an outline and still dots. No canvas |
| Displacement | Sideways only: a lift would change the value read |
| Fill when roles overlap | swap/write, then found, compare, pivot, pointer, sorted, default |
| Cues | All stack: gold triangle, "P", check, dashed target outline |
| Pointers | Tick and a text label; `low`, `mid`, `high` each have their own row |
| Gap | Dashed `text` line and caret between bars, labelled "target"; also before the first and after the last bar |
| `aux` | Band above the array on the same scale; used values are `line`; the next Merge Sort value is `active` with a triangle |
| Narrow bars | Value labels are hidden when they do not fit |
| Labels | Always the `text` token, never a role color |
| Travel | The two bars of a swap slide from each other's places, at most 250ms. A seek drops the movement; reduced motion has none |
| Solid bars | The Settings switch: solid fills with `text` outlines |
| Heights | Ease over 120 ms, instant with reduced motion |

## Diagram states
Every diagram (Bars, structures, Library pictures, Landing scenes, Approach Sketch cells) shows a state in the same colour and with the same shape, so colour is never the only cue. The colours are the `--color-state-*` tokens in `src/styles/index.css`; the shapes, stroke width (2), corner radius (3), label size (11px) and timing are in `src/components/diagramStyle.js`.

| State | Colour | Cue |
|---|---|---|
| Waiting | Silver `#C8CDD2` | outlined, no marker |
| Compare | Flashlight `#B76CDE` | down triangle; a dashed outline in structures |
| Swap, write | Mint `#9FD5C8` outline | diamond |
| Sorted, found | Mint `#9FD5C8` fill | check mark |
| Pivot | Red `#A01F2D` fill with a Milky `#F1EDE6` outline | a circle with a "P" |

- Labels and outlines on Red are Milky; Red alone is 2.5:1 on Black `#0B0B0E`, so it is never a line or text colour.
- Moves last `min(0.25, 0.4 / speed)` seconds with an ease-out, so they end before the next step at 4x, and are cut to zero with reduced motion.
- 18 values on a phone: the value labels alternate between two rows, so none is dropped or overlaps.
- The Landing page keeps Mint as its resting colour (the hero is Mint on Obsidian); its highlight is the Compare colour.

## Typography
All faces are self-hosted with `@fontsource`, latin subset, `font-display: swap`.

| Use | Font |
|---|---|
| Wordmark in the top bars; the hero's "See algorithms"; the particle "Itera" | Barlow Condensed Bold (`--font-display`) |
| The hero's "think."; page headings (`h1`, `h2`); the Splash page's line | Instrument Serif, italic for "think." (`--font-serif`) |
| UI and body text; navigation is Medium | Inter (`--font-sans`) |
| Algorithm labels, values, pseudocode, metrics | JetBrains Mono (`--font-mono`) |

## Inner screens (Itera Redesign Guide)
Visualizer, Input Studio, Race Mode, Algorithm Library and Approach Sketch. `AppShell` marks `<html data-lab>` on them; the Splash and Landing pages keep their own look.

| Variable | Hex | Use |
|---|---|---|
| `--color-bg` | `#0A0C0D` | Canvas |
| `--color-surface` | `#111416` | Panels, header |
| `--color-text` | `#F2F2EB` | Text |
| `--color-accent` | `#A5E5CF` | Action, focus, current line |
| `--color-active` | `#F1D78B` | What a step compares or moves |
| `--color-line` | `#5A686B` | Borders |
| `--color-muted` | `#9DAAA9` | Secondary text, bars at rest |

- Type: Instrument Serif titles (48 to 70px on a desktop), Inter at 16px, DM Mono for code and values.
- Grid: content 90% wide, at most 1370px; panel radius 17px; gutters 20px; header 76px.
- Up to 1160px: 94% wide. Up to 940px: the chart stacks above the details. Up to 720px: 92% wide, 14px gaps.

## Layout
- Header: the shared Navbar (below): the Itera mark (to `/home`), Visualizer, Race Mode, Library, Approach Sketch, then Keys and Settings, which open dialogs.
- Input Studio is not in the header: it is the "Edit input" dialog of the Visualizer and Race Mode, and `/input` still opens it as a screen.
- Desktop: the chart about two thirds, the inspector at least 335px.
- 4/8px spacing scale.

## Visualizer
- The title is the algorithm picker (every algorithm that runs, the guide's eight first). Beside it: Shuffle (Randomize for Binary Search, with a target that is among the values) and Edit input.
- In the chart panel: legend and full screen (a layer over the page; Esc leaves it), bars, one sentence, the player.
- Inspector: Pseudocode and Overview tabs, then comparisons, writes, worst-case time and extra space. Binary Search shows the target and probes; Kadane its current and best sums. Up to 940px it comes after the player, in two columns down to 720px.
- Bars: `low = min(0, ...input)`, `high = max(0, ...input)`, one scale for a whole run. Still dots from a fixed seed, clipped to each bar (SVG patterns); Solid bars fills them. Gold triangles mark what is compared or moved, a check what is in place. A swap slides for up to 250ms.

## Settings
Solid bars, Show bar values, Reduce motion (from the device until chosen), kept in `localStorage` under `itera-settings`. Solid bars are also what shows when particles cannot be drawn.

## Key screens
| Screen | Purpose |
|---|---|
| Splash page | One centred column: the particle orb with "Itera" in front, "An interactive algorithm lab", and the "Enter" link (route `/`) |
| Landing page | Introduce Itera and lead into the app (route `/home`) |
| Visualizer | Run one algorithm |
| Input Studio | Build or pick input |
| Race Mode | Compare sorting algorithms |
| Algorithm Library | Browse and choose |
| Approach Sketch | See why each move of a pattern works; layout in APPROACH_SKETCH.md |
| Not found | Unknown address: a serif heading in `text`, one line, links to `/` and `/home` |

## Component styles
| Component | Style |
|---|---|
| Buttons | Primary = `MetallicButton`: `surface` face, `text` label, a 2px rim from `muted` to `text` with a slow reflection, pill shape, at least 44px tall. Secondary = 8px radius, `line` outline (`muted` on `surface`); hover `accent` border; disabled 40% opacity. Focus: 2px `accent` ring. A disabled primary has a flat `line` rim and a `muted` label |
| Primary actions | "Visualize", "Open in Visualizer", "Add to Race" |
| Reflection | Still with reduced motion, off screen, in a hidden tab, when disabled, and without hardware WebGL |
| Icon buttons | Lucide icons, 40px minimum hit area, `aria-label` |
| Cards | `surface`, 1px `line` border, 12px radius, 16px padding, no shadow. Spacing steps: 4, 8, 12, 16, 24, 32px |
| Inputs | 1px border, visible focus ring, error text below with an icon |
| Speed control | A menu: 0.25x, 0.5x, 1x, 1.5x, 2x, 4x. 1x is 710ms a step, 2400ms in Approach Sketch |
| Timeline | A slider with "12 / 48" beside it; dragging pauses; above the buttons up to 720px |
| Shortcuts | Space = play, pause or replay; Left/Right = step; R = reset; E = edit input; Esc = close. Ignored with a modifier key, in a dialog, while typing and on a select. Space is left to a focused button, arrows to a slider |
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
- One row per key in the algorithm's `metrics`, then worst-case time and extra space from the catalog. Binary Search shows Target and Probes; Kadane leaves comparisons out.
- On the last step: a "Final totals" heading with a check icon, a `text` border and larger bold numbers.

## Navbar
One `Navbar` on every screen but the Splash page (`src/components/layout/Navbar.tsx`), built on a glass bar with a contour (`src/components/ui/liquid-glass-contour-navigation.tsx`). Both files are TypeScript (checked by `npm run typecheck`); the glass is our own, written from numbers, not a copy of a published component. Colours come from four theme tokens, mapped to the Itera palette: `--color-card` Black, `--color-card-foreground` Milky, `--color-primary` Mint, `--color-ring` Mint. Nothing else reads them.

| Item | Direction |
|---|---|
| Glass | `backdrop-filter`: blur 8px, the card colour at 0.58, edge 1px, and where the browser allows (Chromium) an SVG displacement of 16 to look refracted; elsewhere a frosted blur. The glass dims what is behind it to 80%, so the Milky labels keep at least 7:1 over any screen (measured: 16.9:1 over the Visualizer's bars, 7.2:1 at worst, over the Landing page's Milky button). With "reduce transparency" it is a solid Black bar |
| Place | Sticky on every page, centred, 94% wide up to 68rem, 16px below the top edge. The wrapper keeps its height (80px), so no page moves; on the Landing page it has none (the hero sits under the bar). Above the page, below the dialogs (`z-30`) |
| Left | The dot-grid mark (to `/home`, `aria-label="Itera"`), with "Itera" from 1024px, on its own piece of glass |
| Centre | The glass bar: Visualizer (Activity), Race Mode (Flag), Library, Approach Sketch (PenTool), as real links. A click goes through the router; a new-tab click is left to the browser. From 1024px icon and full name; below it icon and short name (Race, Sketch); below 768px the short name sits under the icon, so the four fit beside the mark and the menu button at 360px |
| Contour | A faint line along the bottom of the bar; under the current item it rises into a Mint bump (10px at height 0.8), and slides there on a spring when the screen changes. A Library entry page marks Library. An unknown address and the Landing page mark nothing: the line stays flat |
| Right | Keys and Settings as round glass icon buttons (`aria-label`), and on the Landing page a Mint "Open lab" button. Under 768px one "Menu" button holds them |
| Keys | Left and Right (and Home, End) move between the four links and wrap; they do not also step the playback. Focus ring: 2px Mint, 2px offset. Every control is at least 44px |
| Scroll | After 24px the bar sits 8px from the top and the bar's padding loses 4px |
| Reduced motion | The contour jumps, and the shrink and hover transitions are off. Either the device setting or the "Reduce motion" setting |
| Under 768px | The "Menu" button opens a full-width sheet, a native modal `<dialog>`: Keys, Settings and (on the Landing page) Open lab, all at least 48px tall. Tab stays inside, Esc and the close button shut it and give focus back to the menu button, and the page behind cannot scroll |

## Landing page
From the Itera Hero Design Guide (values below are the guide's).

### Palette
Variables in `index.css`; the hero and walkthrough use only these.

| Variable | Hex | Use | Share |
|---|---|---|---|
| `obsidian` | `#080A0B` | Page | 75% |
| `deep` | `#132022` | Surfaces, borders | 12% |
| `ivory` | `#F1EDE6` | Text, primary button | 8% |
| `mint` | `#9FD5C8` | Particles, "think." | 4% |
| `champagne` | `#D5CF98` | The active compared pair | 1% |
| `silver` | `#A3AEAF` | Secondary labels | |

`contrast.test.js` checks `ivory`, `silver`, `mint` and `champagne` text at 4.5:1 over the brightest part of the glow. Dimmed particles are 30% `mint` over `obsidian` and carry no text.

### Background
`radial-gradient(ellipse at 75% 50%, rgba(159,213,200,0.08), transparent 55%)` over two 64px grid lines at 0.025, on `#080a0b`, fixed behind the canvas. No vignette or grain. No neon, glass, floating icons, 3D decoration, custom cursor, typewriter or particles behind the chart.

### Hero
- At least `100svh`, 6vw side padding, 45/55 split from 1024px. The shared Navbar, with an "Open lab" button. Below 768px: the mark and the menu button; "Open lab" is in the sheet.
- Headline "See algorithms think.": 90 to 128px (56px on phones), line height 0.95, letter spacing -0.045em.
- Description, 17 to 19px: "Watch each comparison and swap as it happens."
- "Open Visualizer": 52px ivory pill, dark text; on hover the arrow shifts diagonally, the fill eases to mint and it leans up to 5px. "Explore": text link with a moving underline and down arrow, to the first walkthrough section.
- "Scroll to explore" at the foot.
- Stacked below 1024px: headline, description, actions, demo.

### Demo
- Particle bars with a value under each: 12, or 8 below 640px. A tree of 7 nodes for Tree Traversal.
- Under it: the algorithm's name, the step in plain words, the selector (Bubble, Quick, Merge, Binary Search, Tree Traversal), Shuffle, Pause and Replay.
- One step each 600 ms. A swap carries the particles and labels of both values on curved paths in 280 ms. The compared pair is champagne.
- Binary Search has sorted values and a target that is shown; the half it drops is dimmed.
- A finished run waits 1.5 s, shuffles and starts again. It waits while paused, off screen or in a hidden tab.

### Particles
`particleConfig = { interactionRadius: 110, repulsionStrength: 0.35, returnStrength: 0.08, friction: 0.92, particleSize: 1.3, idleDrift: 0.15 }`, in CSS pixels, stepped by elapsed time. A mouse moves nearby particles; the chart's floor and labels stay. No repulsion on touch or with reduced motion. Dots are drawn 1.7px wide in the chart and 2.2px in the wordmark (1.3 times `particleSize`, or 1.7 times). 5000 particles, or 1900 below 640px wide or 500px high.

### Entrance (about 2 s from Enter)
The wordmark's canvas stays mounted from `/` to `/home`.

| Time from Enter | What happens |
|---|---|
| 0 to 0.42 s | The Splash page's way out (see Splash page) |
| 0.42 to 1.6 s | On `/home`: the wordmark's particles stream right and settle into bars |
| 1.2 to 1.8 s | The headline appears line by line |
| 1.5 to 2.0 s | Description, actions and demo controls appear |
| 2.0 s | The first step |

A key or a press skips it. With reduced motion there is no entrance.

### Walkthrough
The same canvas, one scene per section, moved on by scrolling (GSAP ScrollTrigger). From 1024px wide and 600px high each section is pinned for 45% of a screen; otherwise it scrolls as usual.

| Section | Title | Scene |
|---|---|---|
| Sorting | Order from chaos. | Bars arrange by height |
| Searching | Find what matters. | Binary Search dims what it drops |
| Arrays | Discover the pattern. | A window of three moves along cells |
| Graphs | Follow the connections. | Edges light as nodes are visited |
| Trees | Explore every branch. | A row of nodes becomes a hierarchy |
| Final | Now, make it think. | The wordmark re-forms, with "Open Visualizer" |

Each section links to its algorithms' Library pages.

### Fallback and reduced motion
- No WebGL2 or a lost context: no canvas. The chart and each scene are still SVG diagrams of the same shapes, and the demo still works. The name is plain text.
- With reduced motion: no entrance, drift, repulsion or curves; sections show their finished picture; the demo waits until Play is pressed.

### Splash page (Itera Entrance Screen Guide)
- One centred column on `#060809` (`--color-night`): the artwork, `width: min(82vw, 80svh, 900px)` at 4:3; "An interactive algorithm lab" in Instrument Serif Italic; "Enter →", a mint pill at least 152 by 54px. A short screen shrinks the artwork first, then scrolls.
- The orb is as tall as the artwork (60% of a 800px screen's height). "Itera" is sampled from Barlow Condensed Bold and takes 0.8 of the artwork's width, about 40% of a wide screen. The name does not stir or follow the pointer.
- "Itera" is the `h1`; it shows as text when the particles cannot be drawn. Both canvases are `aria-hidden`.
- Enter is a real link to `/home` and the one way in. A modified click opens a new tab as usual.

### Particle orb
- A shell of 1400 points (600 below 640px) in mint, dimmer on the far side, cleared where the wordmark crosses it. Gold (`--color-champagne`) only as a small arc on the rim, up and to the left.
- One revolution in 52 s. A pause button (bottom right) holds it.
- Hover or keyboard focus on Enter: the arrow moves 4px in 180ms and ten gold particles drift from the foot of the orb to the button, which stays still, with a focus outline.
- On Enter: 0 to 120ms the pill compresses; 120 to 420ms the rim loosens and the name fades a little; at 420ms `/home` opens and the orb is drawn into a narrow stream to the right until 700ms. A second press skips the wait.
- Its own canvas; it takes no pointer events and waits in a hidden tab. With reduced motion it is one still frame, there is no pause button and Enter navigates at once. No orb without WebGL2.

## Wireframes

### Landing page
```
+--------------------------------------------+
| Itera  Visualizer Race Library Sketch [Open lab] |
| See               |   particle bars        |  (phones: stacked)
| algorithms        |   12 27 18 46 ...      |
| think.            |   BUBBLE SORT          |
| description       |   Comparing 46 and 31  |
| (Open) Explore    |   selector, controls   |
| SCROLL TO EXPLORE                          |
+--------------------------------------------+
| Sorting, Searching, Arrays, Graphs, Trees  |  one screen each
| Now, make it think. (Open Visualizer)      |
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
| Values (integers, comma or space separated)          7 / 18      |
| [ 7, 12, 9, 3, 15, 5, 8                                       ]  |
|                                                                  |
| Target (Binary Search only)  [ 9   ]                             |
|                                                                  |
| Preview:  # ## ### # #### ## ###                                 |
|                                            [Reset] [Visualize >] |
+------------------------------------------------------------------+
```

### Race Mode
- Two or three of the six comparison sorts (Counting Sort never compares, so it is left out). "Choose algorithms" and "Edit input" are dialogs; a wrong number of lanes is refused with the reason.
- A lane: name and total steps, "Finished", the chart, the action sentence, then comparisons, writes and steps so far. All lanes share one scale and zero line.
- One player under the group. A finished lane stays on its last frame; seeking back restores it.
- At the end the sorts tied for the fewest comparisons and for the fewest writes are named. "Steps are animation events, not CPU time."
- The player stays at the foot of the screen; up to 720px the lanes stack.
- "Add to Race" in the Library replaces the last lane when three are taken.

### Algorithm Library
- `/library`: the whole catalog as cards, three columns, two up to 940px, one up to 720px (search then sits under the heading). The guide's eight come first.
- Filters All, Sorting, Searching, Arrays, Patterns and Saved (`data/shelf.js`); search matches name, category and ID inside the filter. Both are kept in the address, so Back restores them. Entries of other categories show under All.
- A card: category (and "Sketch" or "Planned") with a Save bookmark, a small still diagram, the linked name, one line, worst-case time and extra space. Save is its own focus stop; bookmarks are IDs in `localStorage` under `itera-v2-saved`.
- A runnable algorithm opens the Visualizer, one of the four pattern cards opens Approach Sketch, the rest open `/library/:id`.
- `/library/:id`: back link, name, badge, category and level, prerequisites (links) and practice problems. A visualized entry also has the explanation, "Open in Visualizer" and (sorts) "Add to Race", a still particle sketch with a caption, when to use it and when not, and pseudocode. Others have the idea and complexity. One column below 900px.

## TODO
- Logo and favicon
- Fonts
