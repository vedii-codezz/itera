# Itera: Design

## UI direction
- A calm instrument: the Visualizer is the largest thing on screen, controls stay quiet.
- Color carries algorithm state, not decoration.
- Flat surfaces, thin borders, little or no shadow.
- Motion explains change (swap, move). It never delays a step.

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
| `text-muted` | Silver | Black at reduced opacity (keep 4.5:1) |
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

| Role | Color | Cue |
|---|---|---|
| default | Silver | plain bar |
| compare | Flashlight | marker above |
| swap / write | Red | arrow marker |
| pivot | Flashlight | "P" label |
| pointer (low/mid/high) | Flashlight | text label under bar |
| range (active window) | Silver band | bracket under bars |
| sorted / found | Mint | check marker |
| best (Kadane) | Mint | second bracket labelled "best" |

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
- Desktop: Visualizer left (about 2/3), Pseudocode Panel and Metrics Panel right.
- Below about 900px: single column (Visualizer, Playback Controls, Metrics Panel, Pseudocode Panel).
- 4/8px spacing scale.

## Key screens
| Screen | Purpose |
|---|---|
| Visualizer | Run one algorithm (default screen) |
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
| Speed control | Segmented: 0.25x, 0.5x, 1x, 2x, 4x |
| Bars | SVG rects; value labels when space allows; negative values go below a zero baseline |
| Code line | Active line: background tint plus left bar |

## Wireframes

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
| [|<] [<] [ > / || ] [>]   step 23/61 ======o-------  [1x]        |
+------------------------------------------------------------------+
```

### Input Studio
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
  * average; worst case O(n^2) time, O(n) space
```

## TODO
- Logo and favicon
- Fonts
- Motion durations per speed
