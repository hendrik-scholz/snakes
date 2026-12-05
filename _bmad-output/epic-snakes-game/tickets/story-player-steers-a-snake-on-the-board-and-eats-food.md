---
id: 1
type: story
title: "Player steers a snake on the board and eats food"
parent: epic-snakes-game
covers: [REQ-01, REQ-02, REQ-03, REQ-04, REQ-05, REQ-06, REQ-11, REQ-13, REQ-16, REQ-17]
invariants: [INV-1, INV-2, INV-3, INV-4]
context: [_bmad-output/ux-mockups/DESIGN.md, _bmad-output/ux-mockups/EXPERIENCE.md, _bmad-output/ux-mockups/layout-2-head-to-head.html, _bmad-output/ux-mockups/board.css, _bmad-output/ux-mockups/board.js]
after: []
refined: true
hitl: false
risk: medium
---

# Player steers a snake on the board and eats food

## Description

The player opens the Layout 2 page, steers a snake with the arrow keys around five barriers, and eats food. A wall, barrier, or self hit ends the game and names a winner.

## Requirements

- **REQ-01 — Board:** The page shall show a walled 20 × 20 board with grid lines visible between every cell.
- **REQ-02 — Barriers:** WHEN the page loads, the game shall place exactly five one-cell barriers on random empty cells.
- **REQ-03 — Single food:** The game shall show exactly one food item on a random empty cell.
- **REQ-04 — Start state:** WHEN the page loads, the game shall hold the user snake still and show the Start overlay.
- **REQ-04 — Start state:** WHEN the player presses the first arrow key, the game shall clear the overlay and start moving the snake.
- **REQ-05 — Steering:** WHEN the player presses an arrow key, the user snake shall turn that way on the next tick.
- **REQ-05 — Steering:** IF the arrow key is opposite the current heading, THEN the game shall ignore it.
- **REQ-06 — User eats:** WHEN the user snake's head enters the food cell, the game shall grow the snake by one cell.
- **REQ-06 — User eats:** WHEN the user snake eats, the game shall add one to its score and place new food on an empty cell.
- **REQ-11 — Player crash:** IF the user snake's head enters a wall, a barrier, or its own body, THEN the game shall end the game.
- **REQ-13 — Winner:** WHEN the game ends, the game shall name the snake with more food eaten as the winner.
- **REQ-13 — Winner:** IF both scores are equal, THEN the game shall show a draw.
- **REQ-16 — Status panels:** The YOU panel shall show the user snake's food eaten and length, and the CPU panel shall show the same for the CPU snake.
- **REQ-17 — Narrow screens:** WHILE the viewport is 820 px wide or less, the page shall show the panels side by side above the board.

## Invariants & Boundaries

- Binding invariants: `INV-1` (input safety), `INV-2` (one object per cell), `INV-3` (fixed barriers), `INV-4` (colour identity)
- Must not change: nothing yet; this story creates the page.
- Out of this story: the computer snake moves in story 2, and pause and restart arrive in story 3. The CPU panel shows score 00 and its start length until then.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-01 | Open the page | 20 × 20 cells with visible lines, including under snake cells | Visual check |
| REQ-02, INV-3 | Reload ten times; play a round | Five barrier cells each time, in varying positions, none moving during play | Visual check; unit test on placement |
| REQ-03, INV-2 | Eat ten foods | One food on screen at all times, never on a snake or barrier | Unit test on spawn |
| REQ-04 | Load the page; wait; press ← | Nothing moves and the Start overlay shows; the first arrow key clears it and play begins | Manual |
| REQ-05, INV-1 | Press ↑ then ↓ while moving up; press arrow keys on a scrollable window | The ↓ press is ignored; the page does not scroll | Manual |
| REQ-06 | Steer onto the food | Score rises by 1, length rises by 1, new food appears | Manual; unit test |
| REQ-11 | Steer into a wall; into a barrier; into own body | Each ends the game with a "Game over" overlay | Manual; unit test |
| REQ-13 | End the game with the player on 2 and the CPU on 0; end it at 0 and 0 | The player is named winner; the 0–0 game shows a draw | Manual |
| REQ-16 | Eat food | The YOU panel updates food eaten and length; the CPU panel stays at 00 | Manual |
| REQ-17 | Resize to 800 px wide | Panels sit side by side above the board | Manual |
| INV-4 | Inspect the page | Cyan only on the user snake, yellow only on the food | Visual check |

Verify: Open the page, press an arrow key, eat two foods and see the YOU score at 02, then steer into a wall and see "Game over" with the player named winner.

## References

- parent — _bmad-output/epic-snakes-game/epic-snakes-game.md, section Requirements
- design — _bmad-output/ux-mockups/DESIGN.md, sections Layout & Spacing and Components
- design — _bmad-output/ux-mockups/EXPERIENCE.md, sections State Patterns and Controls and Input
- design — _bmad-output/ux-mockups/layout-2-head-to-head.html (with board.css and board.js)

## Notes

- Assumption: the "Game over" overlay for a crash uses the headline "Game over" and a winner line such as "You win" or "CPU wins" or "Draw", written in the neutral voice from EXPERIENCE.md.
- Assumption: a game ended by a crash names the winner by food eaten, as REQ-13 says, whatever the cause.
- Assumption: tick speed and the player's start position are build choices; the mockup's start row is a good default.
