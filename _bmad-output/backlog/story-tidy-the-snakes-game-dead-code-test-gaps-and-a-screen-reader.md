---
id: 1
type: story
title: "Tidy the Snakes game: dead code, test gaps, and a screen-reader result"
covers: []
invariants: []
context: [_bmad-output/epic-snakes-game/epic-snakes-game-retrospective.md]
after: []
refined: true
hitl: false
risk: low
---

# Tidy the Snakes game: dead code, test gaps, and a screen-reader result

## Description

The finished Snakes game carries dead code and three untested edge cases, and a screen reader cannot hear who won. This story removes the dead code, adds the tests, and announces the game result. Play stays the same.

## Requirements

- **REQ-01 — Dead flag:** The game shall not keep a `crashed` state flag that nothing reads.
- **REQ-02 — Dead styles:** The game shall not ship the `.mockbar` styles, which no page element uses.
- **REQ-03 — CPU into player:** WHEN the computer snake's head enters a cell of the user snake's body, the game shall end in a collision.
- **REQ-04 — No empty cell:** IF no empty cell remains for new food, THEN the game shall end without error.
- **REQ-05 — Tail vacate:** WHEN a snake moves into the cell its own tail leaves on the same tick, the game shall not count a crash.
- **REQ-06 — Announce result:** WHEN the game ends, the game shall announce the headline, the cause, and the winner to screen readers.

## Invariants & Boundaries

- Must not change: steering, scoring, collision, winner, pause and restart behaviour, or any visible styling.
- Must not change: the existing 22 tests pass unchanged.
- The announcement must not sit inside the `role="img"` board, where screen readers skip it.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-01 | Search the source for `crashed` | No match | Code search |
| REQ-02 | Search `board.css` and the page for `mockbar` | No match | Code search |
| REQ-03 | Computer head steps onto a user body cell | Game over, collision | Automated test |
| REQ-04 | Board with no empty cell when food is due | Game over, no exception | Automated test |
| REQ-05 | Snake steps onto its own vacating tail cell | Game continues, no crash | Automated test |
| REQ-06 | A game ends in a collision, a crash, and a draw | Live region text names each result and the winner | Screen reader or DOM check |

Verify: run `node --test` and see every test pass, then end a game with a screen reader on and hear the result read out.

## References

- epic — _bmad-output/epic-snakes-game/epic-snakes-game-retrospective.md, findings 1, 5, 7, 8
- epic — _bmad-output/epic-snakes-game/epic-snakes-game.md, Notes

## Notes

- Assumption: REQ-05 treats a move into the vacating tail cell as legal. The user should confirm against the current rule in `game-logic.js` before build, and the retro called the existing test "weak".
- Assumption: `.mockbar` is the only leftover mock CSS. The builder confirms by searching before removing.
- Decision: 2026-12-05 — the epic's note "one queued turn per tick" is stale: the build queues two turns (`MAX_QUEUE = 2`), chosen in story 1 for double-taps. The closed epic file stays untouched, and this note is the record.
- Out of scope: auto-pause on window blur (open decision), the Pause button losing focus on game over (retro finding 10), and the winner rule that lets a crashing player win on food (retro finding 3).
