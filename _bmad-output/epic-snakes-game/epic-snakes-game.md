---
type: epic
title: "A player races a computer snake to one food item"
okrs: []
invariants: [INV-1, INV-2, INV-3, INV-4]
sources:
  - requirements.md
companions:
  - _bmad-output/ux-mockups/EXPERIENCE.md
  - _bmad-output/ux-mockups/DESIGN.md
after: []
refined: true
risk: medium
status: done
---

# A player races a computer snake to one food item

## Description

A single-screen browser game. The player's snake and an automated snake race for one food item on a walled 20 × 20 board with five random barriers. If the snakes collide, both die and the game ends. Look and behaviour follow Sally's Layout 2 "Head-to-Head" design.

## Outcome

A player opens the page, steers a snake with the arrow keys against a computer snake, and sees a clear result when the game ends.

## OKRs

None set: hobby project.

## Invariants

- **INV-1 — Input safety:** The game shall never scroll the page in response to an arrow key.
- **INV-2 — One object per cell:** The game shall never place a barrier, the food, or a snake segment on a cell another holds, except at a collision.
- **INV-3 — Fixed barriers:** The game shall keep the five barriers on their starting cells until the game restarts.
- **INV-4 — Colour identity:** The game shall use cyan only for the user snake, magenta only for the computer snake, and yellow only for the food.

## Requirements

- **REQ-01 — Board:** The game shall display a walled 20 × 20 board with visible grid lines between all cells.
- **REQ-02 — Barriers:** WHEN a game starts, the game shall place exactly five one-cell barriers on random empty cells.
- **REQ-03 — Single food:** The game shall keep exactly one food item on a random empty cell at all times.
- **REQ-04 — Start state:** WHEN a game is loaded or restarted, the game shall hold both snakes still until the first arrow key.
- **REQ-05 — Steering:** WHEN the player presses an arrow key, the game shall turn the user snake that way, unless it reverses the heading.
- **REQ-06 — User eats:** WHEN the user snake reaches the food, the game shall grow it by one cell, add one to its score, and place new food.
- **REQ-07 — Computer moves:** WHILE a game is in play, the game shall move the computer snake toward the food each tick by a deterministic algorithm.
- **REQ-08 — Computer eats:** WHEN the computer snake reaches the food, the game shall grow it by one cell, add one to its score, and place new food.
- **REQ-09 — Snake collision:** WHEN the two snakes collide, the game shall stop both snakes, end the game, and show the collision cells.
- **REQ-10 — Same-tick food:** IF both snakes reach the food on the same tick, THEN the game shall treat it as a collision and award no point.
- **REQ-11 — Player crash:** IF the user snake hits a wall, a barrier, or its own body, THEN the game shall end the game.
- **REQ-12 — Computer stuck:** IF the computer snake has no safe move, THEN the game shall end the game.
- **REQ-13 — Winner:** WHEN a game ends, the game shall declare the snake with more food eaten the winner, or a draw on equal scores.
- **REQ-14 — Pause:** WHEN the player presses P or the Pause button during play, the game shall freeze the board.
- **REQ-18 — Resume:** WHEN the player presses P or the Pause button while paused, the game shall continue from the frozen tick.
- **REQ-15 — Restart:** WHEN the player presses R or the Restart button, the game shall start a new game with new random barriers and scores at zero.
- **REQ-16 — Status panels:** The game shall show the food eaten and length of each snake beside the board.
- **REQ-17 — Narrow screens:** WHILE the viewport is 820 px wide or less, the game shall stack the two panels above the board.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **S1** | The player steers a snake on the Layout 2 board, eats food, and sees the game end | REQ-01, REQ-02, REQ-03, REQ-04, REQ-05, REQ-06, REQ-11, REQ-13, REQ-16, REQ-17 | INV-1, INV-2, INV-3, INV-4 | — |
| **S2** | The computer snake races the player, and a collision ends the game | REQ-07, REQ-08, REQ-09, REQ-10, REQ-12 | INV-2, INV-4 | — |
| **S3** | The player pauses and restarts | REQ-14, REQ-15, REQ-18 | INV-1, INV-3 | — |

## Done when

- A person opens the page, presses an arrow key, and plays until the snakes collide head-on; the overlay shows the collision and names a winner.
- The same person presses P to pause and resume, then R, and gets a new board with different barriers and scores at zero.
- `tickets.py trace` shows every `REQ-NN` and `INV-N` owned by a story.
- The page matches Layout 2 on a desktop window and on a narrow one.

## Boundaries

- Non-goal: touch steering (swipe or on-screen D-pad).
- Non-goal: multiple food items, levels, speed-ups, high-score storage, sound, or a light theme.
- Non-goal: a second human player or a CPU difficulty setting.

## References

- source — requirements.md
- design — _bmad-output/ux-mockups/DESIGN.md
- design — _bmad-output/ux-mockups/EXPERIENCE.md
- design — _bmad-output/ux-mockups/layout-2-head-to-head.html (with board.css and board.js; static mock, no game logic)

## Notes

- Decision: 2026-12-05 — a wall, barrier, or self hit ends the game (REQ-11, REQ-12).
- Decision: 2026-12-05 — a same-tick food grab is a collision (REQ-10).
- Decision: 2026-12-05 — the game declares a winner by food eaten (REQ-13).
- Decision: 2026-12-05 — keyboard only; touch is out.
- Source conflict: EXPERIENCE.md says game over has no winner and lists these four questions as open; Sally should update it to match the decisions above.
- Assumption: a static page in plain HTML, CSS, and JS, reusing `board.css`; tick speed, start positions, and computer-snake pathing are build decisions.
- Assumption: EXPERIENCE.md defaults stand: start length 3, one queued turn per tick, auto-pause on window blur, minimum cell 14 px.
- Assumption: hobby stakes, so no specialist offers (John, Winston) and no OKRs.
- Decision: 2026-12-05 — epic closed. The user played the page and confirmed all four `Done when` checks pass (collision and winner, pause/resume/restart, colours and no scrolling, Layout 2 on desktop and narrow). Retro open items (blur auto-pause, queue cap of two vs. the one-turn note, cleanup ticket) are not blocking.
