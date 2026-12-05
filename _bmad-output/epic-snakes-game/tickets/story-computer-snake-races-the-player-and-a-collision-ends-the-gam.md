---
id: 2
type: story
title: "Computer snake races the player and a collision ends the game"
parent: epic-snakes-game
covers: [REQ-07, REQ-08, REQ-09, REQ-10, REQ-12]
invariants: [INV-2, INV-4]
context: [_bmad-output/ux-mockups/DESIGN.md, _bmad-output/ux-mockups/EXPERIENCE.md, _bmad-output/ux-mockups/layout-2-head-to-head.html]
after: [1]
refined: true
hitl: false
risk: medium
---

# Computer snake races the player and a collision ends the game

## Description

A computer snake heads for the food on its own and eats it. When the snakes collide, or both reach the food on the same tick, both stop and the game ends.

## Requirements

- **REQ-07 — Computer moves:** WHILE the game is in play, the CPU snake shall move one cell per tick without player input.
- **REQ-07 — Computer moves:** WHEN the game starts from the same layout and the same player moves, the CPU snake shall make the same moves.
- **REQ-07 — Computer moves:** The CPU snake shall choose a move that gets nearer the food, never into a wall, a barrier, or its own body.
- **REQ-08 — Computer eats:** WHEN the CPU snake's head enters the food cell, the game shall grow it by one cell.
- **REQ-08 — Computer eats:** WHEN the CPU snake eats, the game shall add one to its score and place new food on an empty cell.
- **REQ-09 — Snake collision:** WHEN a snake's head enters a cell held by the other snake, the game shall stop both snakes.
- **REQ-09 — Snake collision:** WHEN the snakes collide, the game shall show the white collision marker on the cells where they met.
- **REQ-09 — Snake collision:** WHEN the snakes collide, the game shall show the "Head-on collision" overlay with the winner line from story 1.
- **REQ-10 — Same-tick food:** IF both heads enter the food cell on the same tick, THEN the game shall end the game as a collision.
- **REQ-10 — Same-tick food:** IF both heads enter the food cell on the same tick, THEN the game shall add no point to either score.
- **REQ-12 — Computer stuck:** IF every neighbouring cell of the CPU head is a wall, a barrier, or a snake, THEN the game shall end the game.

## Invariants & Boundaries

- Binding invariants: `INV-2` (one object per cell, except at a collision), `INV-4` (magenta only on the CPU snake and panel)
- Must not change: the player's steering, scoring, and crash rules from story 1.
- Out of this story: pause and restart (story 3).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-07 | Start the game and do not touch the keys until the player crashes | The magenta snake moves every tick toward the food | Manual |
| REQ-07 | Run two games from the same layout with the same key presses | Identical CPU paths | Unit test with a fixed layout |
| REQ-07 | Place the CPU between a barrier and a wall in a fixed layout | It never steps into either | Unit test |
| REQ-08 | Let the CPU reach the food | CPU score and length rise by 1; new food appears | Unit test; manual |
| REQ-09 | Steer the player head-on into the CPU head; into its body | Both snakes freeze, the white marker shows, the overlay reads "Head-on collision" | Unit test; manual |
| REQ-10 | Fixed layout where both heads are one cell from the food | The game ends as a collision; both scores are unchanged | Unit test |
| REQ-12 | Fixed layout that boxes the CPU in | The game ends with the "Game over" overlay | Unit test |
| INV-2 | Play a full game | Only the collision cells hold two objects | Unit test |

Verify: Start the game, steer into the magenta snake's path, and see both snakes freeze with the white marker and the "Head-on collision" overlay naming a winner.

## References

- parent — _bmad-output/epic-snakes-game/epic-snakes-game.md, section Requirements
- design — _bmad-output/ux-mockups/DESIGN.md, section Components (collision marker, CPU snake)
- design — _bmad-output/ux-mockups/EXPERIENCE.md, section State Patterns

## Notes

- Assumption: "Deterministic" means the same layout and inputs give the same CPU moves; the algorithm itself, for example a shortest-path search to the food, is a build choice.
- Assumption: when the CPU is not stuck but has no move nearer the food, it takes any safe move.
- Assumption: a head entering the other snake's body, as well as its head, is a collision, as in EXPERIENCE.md.
