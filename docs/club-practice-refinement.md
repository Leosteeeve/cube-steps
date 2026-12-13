# Webb Cubing Club practice review

December 13, 2026 · Local branch `codex/club-practice-refactor` · Baseline `f64ecc0`

## What got in the way

I followed the path from the club homepage to a solve, a lesson, a timed attempt and a formula lookup. The biggest obstacles were reaching the input on a phone, knowing which turn to make while holding a cube, and finding a case from a remembered sequence. Shortening individual stages also sometimes made the rest of a solve longer.

This pass builds on the [club design research](club-design-research.md), [redesign report](club-redesign-report.md) and [Phase 2 review](club-phase2-refinement-report.md). It keeps the existing typography, paper background, ink and green accents. It uses the project’s own pages and solve traces as evidence. No new external references, student claims, packages or services were needed.

## Interface decisions

| Observation                                                                                                    | Change                                                                                                                                                                                                           | Regression to watch                                                                                                          |
| -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| The club homepage offered learning paths but no obvious way to solve a cube immediately.                       | Put **Solve your cube** in the header and carry the current or saved method into the solver. Keep the student-led introduction, lesson resume action and short, reversible cube example.                         | Direct entry must keep working without saved progress. Reduced motion and pause must work independently.                     |
| At 375 × 820 the original stack of navigation and guidance pushed the scramble field off screen.               | Consolidate secondary links, keep method choices visible and place the scramble and submit controls within the first screen. Bound the tool menus at tablet widths.                                              | Preserve keyboard access, active routes and guided-tour targets. A 701 px menu previously extended 30 px past the left edge. |
| A person with a physical cube could lose their place or read the wrong orientation during a series of regrips. | Add **Show one move**, numbered moves, stage navigation and a cue using the current face, center color and viewing direction. Update the cue after each rotation and preserve keyboard focus when playback ends. | Test stepping, stage skips, returning to the beginning, comparisons and consecutive Roux rotations.                          |
| The library required a case name even when a solver remembered part of the sequence.                           | Enter two or more space-separated turns such as `R U R’`. Highlight the exact run and open the matching CFOP or CMLL variant, including on refresh. Preserve ordinary name and single-letter searches.           | Keep saved sets and filters independent. A match must stay inside one variant. The formula catalog itself is unchanged.      |
| Tool headings and secondary controls competed with the actual task.                                            | Tighten timer, Move Explorer and lab layouts. Place the Roux experiment notebook below the primary controls and playback.                                                                                        | Retain saved times, trials, the trial lock and the standard CubeSteps entry points.                                          |

## Solver decisions

- Layer by layer compares the original plan with one that prioritizes ready first-layer corners and middle-layer edges. Beginner CFOP compares two cross strategies including direct placement. Both evaluate complete teaching routes, preserving stage boundaries and the solve budget. The chosen route is checked before compaction and replayed after compaction.
- An initial comparison by non-rotation turns alone admitted seven cases with extra playback steps or higher slice-weighted cost. Those cases are regression tests. For two successful plans the alternate must now reduce turns and absorb the cost of any extra regrips under both counts.
- Advanced CFOP prunes F2L continuations that cannot beat the existing quality bound. With two pairs left it compares the known final insertions together with the last layer and final alignment. Selection protects the existing comfort ratings, rotation count and weighted turn budgets. The shortest cross and stage checks stay in place.
- Roux received playback, orientation and workspace improvements. Its route search is unchanged.

## Paired results

The same 1,000 scrambles from `seededScramble(1..1000)` in `tests/fixtures/lbl-cases.ts` were used for each method. All 3,000 new routes replayed to solved. A playback step is one written move, including a whole-cube rotation. A half turn counts once. The separate turns column excludes whole-cube rotations.

| Method         | Mean playback steps, before → after | Shorter | Same | Longer | Mean turns, before → after |
| -------------- | ----------------------------------: | ------: | ---: | -----: | -------------------------: |
| Layer by layer |                   186.345 → 174.251 |     438 |  562 |      0 |          170.193 → 158.576 |
| Beginner CFOP  |                   118.279 → 105.669 |     696 |  304 |      0 |           108.051 → 95.552 |
| Advanced CFOP  |                     66.094 → 65.789 |      93 |  907 |      0 |            60.618 → 60.367 |

For a concrete comparison, try seed 28 from a solved cube. It changed from 178 to 158 playback steps for layer by layer, 120 to 114 for beginner CFOP and 71 to 64 for advanced CFOP.

```text
D R D' B' U D R' D' R2 F' L2 F' R' D2 B U' B U B2 L2 B2 U' R' F L2
```

The site also counts middle slices twice. No sampled solution increased that cost, with or without rotations. The number of rotations alone rose for 95 layer-by-layer and 229 beginner CFOP solves. Some people may prefer fewer regrips even when the total is lower. Comparing two plans also adds computation. These measurements establish neither global optimality nor faster physical solving.

## Validation

- Captured before and after screens for 17 routes and entry points at 375 and 1440 px. Checked 85 Chromium first viewports across 320, 375, 768, 1024 and 1440 px. Each had a heading and zero document overflow. Inspected the overview sheets and selected individual captures, including the mobile turn controls and both formula libraries.
- The local comparison viewer loads all 34 pairs and includes the example above. Source images, `compare.html`, `solver-summary.json` and run logs are under `validation/club-practice-refactor` in the parent workspace, outside the published website.
- TypeScript passed. The initial source suite passed 1,176 of 1,177 tests. The remaining Roux coverage test exceeded its time limit under load, then passed in isolation at the original limit. Focused UI and solver runs passed 97 and 91 tests respectively, including the seven new cost regressions. The three crop geometry tests also passed.
- All four final layer-by-layer and beginner CFOP corpus checks passed, including deterministic replays and color-input sessions. The 93 changed advanced routes also reproduced the same moves and passed checkpoint checks from color input.
- The development browser batch passed 121 of 124 cases. A CMLL test incorrectly expected a welcome dialog and was corrected. The color-grid and 360 px notation cases failed during active development and passed unchanged on the stable page. Focused Chromium and WebKit runs passed 6/6 and 10/10, covering those failures, menu bounds, player focus and comparisons.

- The full advanced CFOP corpus passed. It solves each of 1,000 seeds twice and through color input, checking recorded states, method stages, algorithm identities and final replay. The separate efficiency check verified the shortest cross on all 1,000 seeds. The three F2L diagnostics passed for mean cost, median cost and mean rotations relative to the beginner method.
- The local production suite passed 84/84 Chromium and WebKit cases on the build preceding the final regrip guard. After rebuilding with the guard, all 20 targeted cases passed across both engines, covering entry points, refresh, text and color input, comparisons, playback and formula lookup. The preview returned HTTP 200 and the served club HTML matched the built file.
- On the final build, all three menus stayed within the screen at 11 widths from 320 to 1440 px. For seed 28 the mobile Chromium player matched all three predicted totals, advanced one move, then showed the solved state at the final position. No page errors or HTTP failures were observed in that check.

## Limits

These are local automated and visual checks. Native 200% browser zoom, screen-reader workflows and physical hand comfort still need human evaluation. The approved films retain their earlier interface. Solver preview and experimental labels, teaching acceptance and the films are unchanged. Vite still warns about large split bundles. No hosted deployment was made as part of this review.
