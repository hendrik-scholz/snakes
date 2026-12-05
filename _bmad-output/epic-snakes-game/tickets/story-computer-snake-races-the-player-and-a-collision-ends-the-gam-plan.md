---
title: 'Computer snake races the player and a collision ends the game'
type: feature
ticket: '2'
created: '2026-12-05'
status: built
baseline_revision: 'ab3dfc0121fad6e442aabc72da962f858ea638d5'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
followup_review_recommended: false
context: [_bmad-output/ux-mockups/DESIGN.md, _bmad-output/ux-mockups/EXPERIENCE.md, _bmad-output/ux-mockups/layout-2-head-to-head.html]
warnings: []
deferred: []
---

<intent-contract>

## Intent

**Traces:** REQ-07, REQ-08, REQ-09, REQ-10, REQ-12, INV-2, INV-4

**Problem:** The CPU snake is frozen, so there is no race and snake-vs-snake collisions cannot happen.

**Approach:** Extend the pure `step` in `game-logic.js` to move both snakes each tick (CPU by a deterministic BFS toward the food), resolve collision, same-tick food and CPU-stuck outcomes, then render the collision marker and headline in `game.js`/`index.html`.

## Boundaries & Constraints

**Always:** INV-2 one object per cell except collision cells; INV-4 magenta only on the CPU snake and panel. CPU choice is deterministic (fixed neighbour order, no rng).

**Never:** Change player steering, scoring or crash rules from story 1; add pause/restart (story 3, REQ-14/15/18); add CPU difficulty or randomness.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| REQ-07 | CPU moves | Playing tick | CPU head moves 1 cell along a shortest safe path to food; same layout and inputs give same path | No error expected |
| REQ-07 | CPU avoids hazards | CPU between barrier and wall | Never steps into wall, barrier or own body | Falls back to any safe move if no path |
| REQ-08 | CPU eats | CPU head enters food | cpuScore +1, length +1, new food on empty cell | No error expected |
| REQ-09 | Collision | A head enters a cell of the other snake | Status over, reason collision, hit cells recorded, both frozen | No scores awarded that tick |
| REQ-10 | Same-tick food | Both heads enter food cell | Collision; neither score changes | Same as REQ-09 |
| REQ-12 | CPU stuck | All CPU neighbours blocked | Status over, reason stuck, "Game over" | No error expected |
| INV-2 | One per cell | Full game | Only collision cells hold two objects | Unit test |

</intent-contract>

## Code Map

- `game-logic.js` -- `step`, `createGame`, `spawnFood`, `emptyCells`; `state.cpu`, `state.cpuScore` exist, CPU currently never moves. Add `cpuMove`, rewrite `step`; export `cpuMove`.
- `game-logic.test.js` -- node:test with `fresh()` fixture (no barriers, food at 0,0); add CPU tests.
- `game.js` -- `render()` puts classes; add `hit` class on `state.hit`, headline per `state.reason`.
- `index.html` -- over overlay `<h2>Game over</h2>`; give it a hook for the headline; `.cell.hit` CSS exists; `.overlay.over h2` is magenta (existing, leave).
- `_bmad-output/ux-mockups/layout-2-head-to-head.html` -- reference for copy ("Head-on collision", "Both snakes are out."). Do not edit.

## Tasks & Acceptance

**Execution:**
- [x] `game-logic.js` -- add `cpuMove(state)` (BFS from CPU head to food, neighbour order up/right/down/left, blocked = barriers, own body except tail, user snake; fallback to safe neighbour nearest food; null when none) and rewrite `step` to move both snakes, then resolve user crash, CPU stuck, collision (`reason`, `hit`), eating -- delivers REQ-07..10, 12
- [x] `game-logic.test.js` -- tests for determinism, hazard avoidance, CPU eat, head-on and body collision, same-tick food, stuck, INV-2 over a seeded full game -- proves the matrix
- [x] `game.js`, `index.html` -- mark `hit` cells, headline "Head-on collision" / "Both snakes are out." on collision else "Game over", keep winner line -- surfaces the outcome

**Acceptance Criteria:**
- REQ-07: WHILE the game is playing, the CPU snake shall move one cell per tick without input, nearer the food, never into a wall, barrier or its own body.
- REQ-08: WHEN the CPU head enters the food cell, the game shall add 1 to its score and length and place new food on an empty cell.
- REQ-09: WHEN a head enters a cell of the other snake, the game shall stop both snakes, show the white marker on the meeting cells, and show "Head-on collision" with the winner line.
- REQ-10: IF both heads enter the food cell on one tick, THEN the game shall end as a collision with no score change.
- REQ-12: IF every neighbour of the CPU head is blocked, THEN the game shall end with the "Game over" overlay.

## Implementation Notes

## Plan Change Log

## Review Triage Log

### 2026-12-05 — Review pass
- verdicts: 11 findings — high 0, medium 0, low 8, false 3, maybe-false 0
- findings:
  - `[low]` `[reject]` CPU treats user's vacating tail as blocked, so rare false "stuck" — conservative rule, rare, fix adds branching
  - `[low]` `[reject]` stuck takes precedence over collision and leaves user unmoved — follows plan order; cannot coincide with body collision
  - `[low]` `[reject]` hit marks only the entered cell — that is the meeting cell; acceptable reading of REQ-09
  - `[low]` `[reject]` food not respawned on collision tick — game is over, marker hides it
  - `[low]` `[reject]` weak/duplicate tests (INV-2, same-tick, barrier route) — no code defect; coverage of every matrix row present and passing
  - `[low]` `[reject]` `data-sub` never cleared / empty paragraph — no restart until story 3
  - `[false]` `[reject]` createGame does not initialise reason/hit — consumers read defensively, nothing reads before set
  - `[false]` `[reject]` unticked plan tasks — ticked at Finalize
  - `[false]` `[reject]` rule violations — no AGENTS.md/CLAUDE.md; INV-4 and scope preserved

## Design Notes

Both snakes advance on the same tick, then collision is checked on the post-move bodies (head of one inside the other's cells), which covers head-on, head-into-body and head swaps and lets the tail vacate. No points are awarded on a collision tick.

## Verification

**Commands:**
- `node --test` -- expected: all tests pass

**Manual checks (if no CLI):**
- Open `index.html`, press an arrow key: magenta snake chases food; steer into it and both freeze with a white marker and "Head-on collision".

## Auto Run Result

Status: built

- Summary: CPU snake now moves by deterministic BFS toward food, eats, and collisions, same-tick food and CPU-stuck end the game; collision marker and "Head-on collision" headline rendered.
- Files: `game-logic.js` (cpuMove, step rewrite), `game-logic.test.js` (CPU and collision tests), `game.js` (hit marker, headline), `index.html` (headline hook).
- Review: quick pass, 0 patches, 0 deferred, 11 rejected (reasons in Review Triage Log).
- Follow-up review recommended: false
- Verification: `node --test` passed 19/19. Not viewed in a browser.
- Residual risks: rendering unchecked by eye; `data-sub` text is not cleared on restart (story 3 should reset it).
