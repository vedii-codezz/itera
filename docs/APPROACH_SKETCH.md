# Itera: Approach Sketch (design spec)

**Status: version 1 is built (post-MVP, 2026-12-19); version 2 is a proposal.** Paste a LeetCode problem, see the approach (never the code) as a particle drawing that advances as you solve it.

Version 1 is frontend only. Version 2 would change SPEC.md "Later" (Code editor, AI tutor) and, for the classifier, "Out of scope" (Backend, API) and ARCHITECTURE.md "no API and no backend".

## The four worked patterns (Redesign Guide)
Two Pointers, Sliding Window, Prefix Sum and Monotonic Stack are walked over a row of indexed cells instead of particles: `data/walks.js` makes their frames from any input, and `Cells` draws them (pointer labels above, dropped cells dashed, a second row for Prefix Sum and Monotonic Stack). Each frame is a short title for the walkthrough, a sentence that states the decision, and its equation; the last frame is the answer.
- Screen: the pattern picker as the title, "New example" and "Edit input", the target, width or query, the cells, the equation, the sentence, the player, and the walkthrough beside them (below up to 940px).
- Input: 2 to 8 integers from -20 to 20, with a pair target or a window width from 1 to the length. A typed Prefix Sum query is not asked for: it covers index 1 to the end (our choice; the guide names no field).
- Guide examples: [1,3,4,6,8,9,11,13] target 10; [2,1,5,1,3,2,6] width 3; [3,-1,4,2,-3,5] query 1 to 5; [2,5,3,6,1,8].
- A named problem in the problem box (for example container with most water) still shows its particle sketch, as do the other four patterns. The problem box is at the foot of the page.

## Look and limits of the particle sketches (as on the Landing page)
- **Particles only.** Every cell, pointer, node and line is a particle cloud on its outline and fill. A keyframe is a particle distribution; `uMorph` moves each particle from its place in one target to its place in the next.
- **Reuse, not a second renderer:** the Landing page's particle generator (`particles()` in `morphTargets.js`) and its WebGL2 point renderer (`particleRenderer.js`).
- **Edges:** hard-edged dots at device resolution (up to 2x). No glow, blur or additive blending.
- **Cap per canvas:** 7000 particles, 2800 below 640px (with no stagger or curved paths).
- **Pause:** no frames while the canvas is off screen or the tab is hidden. There is no idle drift, so a canvas draws only while particles travel and needs no pause button.
- **Colors** (variables in `src/styles/index.css`):

| Part | Variable |
|---|---|
| Background | `--color-bg` |
| Particles at rest | `--color-muted` |
| Highlights (active cells, pointers, best stretch) | `--color-accent` and thicker |
| Areas (inactive) | `--color-line` |
| Main button (Next) | `--color-accent` fill, `--color-bg` text |
| Captions and labels, headings | `--color-text` |

## 1. Pattern library
Patterns are data in `src/data/patterns.js`: a name, a "when to use it" line, keywords and one or more examples (a name, keywords and keyframes). A keyframe is a caption, a set of items (`box`, `node`, `line`, `area`, each with an optional DOM label) on a 100 by 60 stage, and the ids to highlight. An item id is a slot. `components/sketchParticles.js` gives each slot a fixed number of particles (from its largest size in the pattern) and calls `particles()` once per slot, so a cell never turns into a pointer. A pattern has at most 16 slots. Highlighted items are thicker and full strength, and their labels are bold and underlined.

| Pattern | Built from | Keyword hints | Keyframes, each with its V2 code cue |
|---|---|---|---|
| Two pointers | cell row, markers | sorted array, pair, palindrome, in place, two lines, container | array; ends marked (two indices); compare (loop `l < r`); move one (`l++`, `r--`); meet (return) |
| Sliding window | cell row, frame | substring, subarray (of size k), longest, window, consecutive | array; first window (start index); grow (loop on right); shrink (inner loop moves left); keep best (max/min update) |
| Hash map | cell row, four buckets, marker | frequency, duplicate, anagram, two sum, occurrences | array, empty map (map created); look up (contains); insert (put); hit (return inside lookup) |
| Binary search | cell row, markers | sorted, rotated, minimum largest, log n | sorted row; bounds (`lo`, `hi`); middle (`mid`); discard half (`lo`/`hi` = mid); found (return) |
| Stack | cell row, answers, particle stack | next greater, parentheses, bracket, undo | array, empty stack (stack created); push (push); pop while (loop with pop); answer (write result) |
| Prefix sum | two cell rows | prefix sum, range sum, subarray sum, running sum, cumulative | array; running total (accumulator); fill (loop adds); range (difference of two sums) |
| DP | row of seven, two links | ways to, climb, subsequence (counts double), minimum cost, can reach ("maximum" and "minimum" only break ties) | empty table (array created); base cases (first writes); dependency (read earlier cell); fill (loop); answer (return last) |
| BFS / DFS | graph, waiting line | grid, island, shortest path, tree, connected, graph, neighbor | structure; start (queue, stack or recursive call); visit (mark seen); neighbors (loop over them); done |

Sketches use a small built-in example, not the problem's input. The example with the most of its keywords in the pasted text is shown with its name; if none match, the first one is shown with a "Showing a generic example" note.

| Pattern | Problem examples |
|---|---|
| Two pointers | Sorted pair sum (also the fallback), Container with most water (walls as particle columns, the held area as a filled region, the shorter side moving inward) |
| Sliding window | Longest Substring Without Repeating Characters |
| Hash map | Two Sum |
| Binary search | Search in Rotated Sorted Array (a bar marks the half that is in order) |
| Stack | Valid Parentheses, ending in a mismatch |
| Prefix sum | Subarray Sum Equals K |
| DP | House Robber |
| BFS / DFS | Number of Islands (a 5 by 3 grid; visited land is ticked) |

The fallback is the first example. It has its own keywords for two pointers (sorted pair sum), DP (climbing stairs), stack (next greater number), BFS/DFS (shortest route) and prefix sum (totals of a stretch). The fallbacks for hash map, sliding window and binary search have none, because the problem example covers the same ground. A tie goes to the earlier example.

## 2. Problem to pattern
**V1:** a manual picker. A pure local function (`data/patternHint.js`) matches the keywords above as whole words, longer phrases counting for more, and offers up to two "Use ..." buttons. It never selects a pattern by itself. Pasted text stays in memory and is lost on leaving the screen.

**LLM classifier (out of scope):** needs a backend, because an API key cannot ship in a static site; one endpoint (problem text in; ranked patterns with a short reason out, limited to the eight ids); size and rate limits and a cost cap; a privacy notice, since text leaves the browser; and the picker as fallback and override.

## 3. Advancing the sketch
**V1:** Previous, Next, Auto-play and Restart, plus a clickable step list, reusing `usePlayback` over the keyframe list and the Visualizer's shortcuts (Space, Left, Right). Auto-play runs at 0.25x (2.4 seconds a step), so captions can be read.

**V2 (not built; the extension point is marked in `views/Sketch.jsx`):** a plain code box. Each keyframe would gain a `cue`. Token checks look for each keyframe's cue after stripping comments and strings. Code is read, never run.
- The sketch goes to the furthest keyframe whose cue is present, and shows which line triggered it.
- It updates after typing pauses, never changes pattern, and manual stepping switches following off until re-enabled.
- A cue is a guess about structure, not a check that the solution is right. The UI says so.

## 4. UI
```
| Problem [paste box]        Pattern [picker]  suggested: ... |
| +-------- sketch canvas --------+   Steps                  |
| |  shapes, with DOM labels      |   1 ok  2 >now  3  4     |
| |                               |                          |
| +-------------------------------+                          |
| caption                            (code box: V2)          |
| [Previous] [Next] [Auto-play] [Restart]                    |
```
- Own route with one canvas. A short tween on each step change drives `uMorph` in place of scroll.
- The step list and captions carry the meaning: `aria-current` on the current step, a polite live line for the caption and another for the suggestions, the canvas box is `role="img"` with the pattern and step as its label. Without WebGL2 or after a lost context, a plain panel stays and this text is the whole sketch.
- Reduced motion: jump between keyframes, no tween.
- Below 900px: one column (problem, picker, canvas, controls, steps).

## 5. Milestones
Version 1 tasks are in TASKS.md and are done. Left: V2, the code box and cue detector with tests, then follow mode.

## Decisions (version 1)
1. Route `/sketch`, linked in the top bar.
2. The languages and parser question only affects V2. V1 has no parser and no new dependency.
3. 16 slots is enough for all eight patterns (a test checks it).
4. BFS and DFS are one pattern, and DP is one (1D).

## Open questions (none blocks version 1)
- What happens when a problem needs two patterns, or none of the eight? Today: up to two suggestions, shown one at a time, and the picker always works.
- Should users be able to type their own example input? Today: they cannot.

For version 2:

1. Which code languages? Token checks first, or a parser dependency (needs approval)?
2. If the classifier is ever approved: who hosts it, pays for it and owns the privacy notice?
