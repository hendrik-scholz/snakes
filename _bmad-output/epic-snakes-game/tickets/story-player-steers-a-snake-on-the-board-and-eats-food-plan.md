---
title: 'Player steers a snake on the board and eats food'
type: feature
ticket: '1'
created: '2026-12-05'
status: built
baseline_revision: '93eddfa69877e5c5a6b0207be7cba8a81deba0fd'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
followup_review_recommended: false
context: [_bmad-output/ux-mockups/DESIGN.md, _bmad-output/ux-mockups/EXPERIENCE.md, _bmad-output/ux-mockups/layout-2-head-to-head.html, _bmad-output/ux-mockups/board.css, _bmad-output/ux-mockups/board.js]
warnings: []
deferred:
  - summary: >-
      Game over overlay text is inside the role=img board, so screen readers miss the winner line.
    evidence: |-
      index.html nests overlays in the role=img board; plan prescribed role=img; no live region exists.
    location: >-
      index.html
    severity: low
---

<intent-contract>

## Intent

**Traces:** REQ-01, REQ-02, REQ-03, REQ-04, REQ-05, REQ-06, REQ-11, REQ-13, REQ-16, REQ-17, INV-1, INV-2, INV-3, INV-4

**Problem:** No game exists yet; only a static Layout 2 mock. The player needs a playable page where an arrow-key snake eats food and a crash ends the game with a winner.

**Approach:** A static page (plain HTML, CSS, JS) at the project root built from the Layout 2 mock, with pure game logic in its own module so it is unit-testable, and a thin DOM layer that renders it.

## Boundaries & Constraints

**Always:** INV-1 arrow keys call preventDefault, never scroll. INV-2 one object per cell. INV-3 barriers fixed after placement. INV-4 cyan only user snake, magenta only CPU, yellow only food. Start length 3, one queued turn per tick. Grid lines visible on every cell.

**Never:** CPU movement (story 2: the CPU snake is drawn still at its start cells, panel shows 00 and length 3). Pause, restart, P/R keys and buttons (story 3). Touch input, speed-ups, sound, storage. No frameworks or build step.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| REQ-02, INV-3 | Barrier placement | New game | Exactly 5 distinct barrier cells, none on a snake or the food; unchanged across ticks | No error expected |
| REQ-03, INV-2 | Food spawn | Food eaten | One food on an empty cell, never on a snake or barrier | No empty cell: end the game |
| REQ-04 | Start | Load page | Snake still, Start overlay; first arrow key clears overlay and moves | No error expected |
| REQ-05 | Reverse | Heading up, press down | Press ignored | No error expected |
| REQ-05 | Double tap | Up then left within one tick | Both turns apply, one per tick | Extra presses beyond one queued are dropped |
| REQ-06 | Eat | Head enters food | Score +1, length +1, new food | No error expected |
| REQ-11 | Crash | Head enters wall, barrier or own body | Game over | Moving into the cell the tail just vacates is safe |
| REQ-13 | Winner | Game ends | More food wins ("You win" / "CPU wins"); equal shows "Draw" | No error expected |

</intent-contract>

## Code Map

- `_bmad-output/ux-mockups/layout-2-head-to-head.html` -- markup and CSS to port (stage, panels, board, overlays, 820px breakpoint); drop the mockbar and mock script.
- `_bmad-output/ux-mockups/board.css` -- cell, snake, food, barrier, overlay styles to copy and reuse. Do not edit the mock files.
- `_bmad-output/ux-mockups/board.js` -- renderer shape (cells in a `.board`, class per cell: `barrier food a-head a-body b-head b-body`); mock data, not logic.
- `_bmad-output/ux-mockups/DESIGN.md`, `EXPERIENCE.md` -- DESIGN wins on conflict with the mock; game-over copy per story Notes.

## Tasks & Acceptance

**Execution:**
- [x] `game-logic.js` -- pure functions/state (createGame with injectable rng, queueTurn, step, spawnFood, placeBarriers, winner); works as a browser script and under `require` -- testable without DOM
- [x] `game-logic.test.js` -- node:test cases for every matrix row, using seeded rng -- proves placement, spawn, steering, eat, crash, winner
- [x] `board.css`, `index.html` -- copy board.css from the mock; port Layout 2 page with YOU/CPU panels, board (role img, aria-label "Game board"), Start and Game over overlays, no control bar -- REQ-01, REQ-16, REQ-17, INV-4
- [x] `game.js` -- DOM layer: render cells, setInterval tick (about 140 ms), keydown handling with preventDefault on arrows (ignore with Ctrl/Cmd/Alt), update panels and overlays -- REQ-04, REQ-05, INV-1

**Acceptance Criteria:**
- REQ-01: The page shall show a 20 x 20 board with 1px grid lines visible between all cells including under snakes.
- REQ-04: WHEN the page loads, the snake shall stay still under the Start overlay until the first arrow key.
- REQ-06: WHEN the user snake enters the food cell, the YOU panel shall show score and length each one higher.
- REQ-11, REQ-13: WHEN the user snake crashes, the board shall freeze under a "Game over" overlay naming the winner or a draw.
- REQ-16: The CPU panel shall show 00 and length 3.
- REQ-17: WHILE the viewport is 820 px wide or less, the panels shall sit side by side above the board.
- INV-1: WHEN an arrow key is pressed, the page shall not scroll.
- INV-4: The page shall use cyan only on the user snake, magenta only on the CPU snake and panel accent, yellow only on food.

## Implementation Notes

- Files: game-logic.js, game-logic.test.js, game.js, index.html, board.css (copy of mock). Turn queue cap is 2 so the double-tap matrix row works (plan's Design Notes said one; the matrix governs). Hitting the still CPU snake counts as a crash. No control bar (story 3).

## Plan Change Log

## Review Triage Log

### 2026-12-05 — Review pass
- verdicts: 7 findings — high 0, medium 0, low 5, false 1, maybe-false 0 (one finding, test coverage, counted low; one dead-code finding counted low)
- findings:
  - `[false]` `[reject]` Magenta on Game over headline breaks INV-4 — DESIGN.md names magenta as the game-over accent.
  - `[low]` `[reject]` Queue cap 2 vs plan text — plan contradicts itself; the double-tap matrix row requires 2; test locks it in.
  - `[low]` `[reject]` Weak tail-vacate test and missing no-empty-cell, CPU-crash tests — negligible; fix adds tests only.
  - `[low]` `[reject]` step does not guard start status — unreachable, DOM layer starts the timer only after play begins.
  - `[low]` `[reject]` Dead mockbar and pause CSS, unused crashed flag — harmless.
  - `[low]` `[defer]` Winner text hidden from screen readers by role=img — plan prescribed role=img; deferred.

## Design Notes

Cells are `{x,y}`; the game state holds `snake` (head first), `dir`, `queue` (at most one pending turn), `barriers`, `food`, `score`, `cpu` (static start cells), `status` (`start|playing|over`). `step` moves, checks the crash against the tail-vacated rule, then eats. Game over headline is "Game over" with a winner line; the overlay does not mention R (restart arrives in story 3). The CPU snake sits still in the mock start position; barriers must avoid both snakes' start cells and the first three cells ahead of the user snake.

## Verification

**Commands:**
- `node --test game-logic.test.js` -- expected: all tests pass

**Manual checks (if no CLI):**
- Open `index.html`: Start overlay shows, an arrow key starts play, eating raises YOU score and length, a wall hit shows "Game over" and the winner, at 800 px wide the panels sit above the board.

## Auto Run Result

Status: built

- Summary: static Layout 2 game page; user snake steers, eats food, crashes end the game with a winner or draw; CPU snake is still.
- Files: `game-logic.js` (pure logic), `game-logic.test.js` (9 tests), `game.js` (DOM layer), `index.html` (Layout 2 page), `board.css` (copy of mock CSS).
- Review: 0 patches, 1 deferred (screen reader access to game-over text), 5 rejected (see triage log).
- Follow-up review recommended: false.
- Verification: `node --test game-logic.test.js` passed 9 of 9. Not run in a browser; manual checks (overlays, 800 px layout, colours) are unverified.
- Residual risks: DOM layer untested in a browser; holding an arrow key repeat behaviour untested.
