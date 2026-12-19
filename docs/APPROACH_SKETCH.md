# Itera: Approach Sketch (design spec)

**Status: proposal, post-MVP, not built.** Paste a LeetCode problem, see the approach (never the code) as a shader drawing that advances as you solve it.

Before any build: SPEC.md "Later" (Code editor, AI tutor) and, for the classifier, "Out of scope" (Backend, API) and ARCHITECTURE.md "no API and no backend" would have to change.

## 1. Pattern library
A sketch is a list of **keyframes**: a shape set, DOM labels and one caption. Stepping morphs one into the next (`uMorph`). Limits: 16 rounded bars, two tones (Mint, Flashlight) plus alpha. A shape keeps its slot across keyframes, so a cell never turns into a pointer. State is shown by position, shape and caption, not tone alone.

| Pattern (shapes) | Built from | Keyword hints | Keyframes, each with its V2 code cue |
|---|---|---|---|
| Two pointers (10) | new cell row | sorted, pair, palindrome, in place | array; ends marked (two indices); compare (loop `l < r`); move one (`l++`, `r--`); meet (return) |
| Sliding window (12) | cell row + `search` frame | substring, subarray, longest, window | array; empty window (start index); grow (loop on right); shrink (inner loop moves left); keep best (max/min update) |
| Hash map (12) | new buckets and link | frequency, duplicate, anagram, two sum | array, empty map (map created); look up (contains); insert (put); hit (return inside lookup) |
| Binary search (15) | `search` | sorted, rotated, minimum largest | sorted row; bounds (`lo`, `hi`); middle (`mid`); discard half (`lo`/`hi` = mid); found or gap (return) |
| Stack (14) | `block` | next greater, parentheses, undo | array, empty stack (stack created); push (push); pop while (loop with pop); answer (write result) |
| DP (14: row of 10, or 4×3 grid) | new row or grid | ways, minimum cost, maximum, can reach | empty table (array created); base cases (first writes); dependency (read earlier cell); fill (loop); answer (return last) |
| BFS / DFS (16, tree 13) | `graph`, `tree` | grid, island, shortest path, tree, connected | structure; start (queue, stack or recursive call); visit (mark seen); neighbors (loop over them); done |
| Prefix sum (14) | `sum` | range sum, subarray sum equals | array; running sum (accumulator); curve (loop adds); range (difference of two sums); count (map of sums) |

Today's targets are fixed pictures. Each needs parameters (window, pointers, visited, filled cells), so `target()` takes a keyframe as well as a kind. Sketches use a small built-in example, not the problem's input.

## 2. Problem to pattern
**V1:** a manual picker. A pure local function scores the keywords above and marks up to two patterns "suggested". It never selects one. Pasted text stays in memory in the browser.

**LLM classifier (out of scope):** needs a backend, because an API key cannot ship in a static site; one endpoint (problem text in; ranked patterns with a short reason out, limited to the eight ids); size and rate limits and a cost cap; a privacy notice, since text leaves the browser; and the picker as fallback and override.

## 3. Advancing the sketch
**V1:** Back, Next and Restart, reusing `usePlayback` over the keyframe list and its arrow-key shortcuts.

**V2:** a plain code box. Token checks look for each keyframe's cue after stripping comments and strings. Code is read, never run.
- The sketch goes to the furthest keyframe whose cue is present, and shows which line triggered it.
- It updates after typing pauses, never changes pattern, and manual stepping switches following off until re-enabled.
- A cue is a guess about structure, not a check that the solution is right. The UI says so.

## 4. UI
```
| Problem [paste box]        Pattern [picker]  suggested: ... |
| +-------- sketch canvas --------+   Steps                  |
| |  shapes, with DOM labels      |   1 ok  2 >now  3  4     |
| |  caption                      |   Code [box, V2]         |
| +-------------------------------+   [Back] [Next] [Restart]|
```
- Own route with one canvas. The renderer takes `from`, `to` and `morph` as inputs; a short tween on each step change drives `uMorph` in place of scroll.
- The step list and captions carry the meaning: `aria-current` on the current step, one polite live line, canvas `aria-hidden`. Without WebGL, this text is the whole sketch.
- Reduced motion: jump between keyframes, no tween and no drift.
- Below 900px: one column (problem, picker, canvas, steps, code). Below 640px: 0.6 resolution, no flow or stagger, and at most 8 array cells.

## 5. Milestones
- [ ] Decide the open questions; update SPEC, ARCHITECTURE and DESIGN
- [ ] Shared renderer: `from`, `to`, `morph` inputs; Landing page unchanged
- [ ] Keyframe data shape and parameterized targets, with tests (16 finite shapes each)
- [ ] One pattern end to end (binary search): screen, step list, controls, fallbacks
- [ ] The other seven patterns, one task each
- [ ] Paste box and keyword hints, with tests on our own short summaries (no copied LeetCode text)
- [ ] Accessibility and 360px check
- [ ] V2: code box and cue detector with tests, then follow mode

## Open questions
1. Route name, and does it go in the top bar?
2. Which code languages for V2? Token checks first, or a parser dependency (needs approval)?
3. Is 16 shapes enough? Raising it costs every pixel, which phones feel.
4. Should BFS and DFS be two patterns, and DP split into 1D and 2D?
5. What happens when a problem needs two patterns, or none of the eight?
6. Should users be able to type their own example input?
7. If the classifier is ever approved: who hosts it, pays for it and owns the privacy notice?
