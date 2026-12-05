---
id: 3
type: story
title: "Player pauses and restarts the game"
parent: epic-snakes-game
covers: [REQ-14, REQ-15, REQ-18]
invariants: [INV-1, INV-3]
context: [_bmad-output/ux-mockups/DESIGN.md, _bmad-output/ux-mockups/EXPERIENCE.md, _bmad-output/ux-mockups/layout-2-head-to-head.html]
after: [2]
refined: true
hitl: false
risk: low
---

# Player pauses and restarts the game

## Description

The player pauses and resumes with P and starts a fresh game with R, using the keys or the buttons under the board.

## Requirements

- **REQ-14 — Pause:** WHEN the player presses P or the Pause button during play, the game shall freeze both snakes and show the Paused overlay.
- **REQ-14 — Pause:** WHILE the game is paused, the game shall ignore arrow keys.
- **REQ-14 — Pause:** WHILE the game is at Start or Game over, the game shall ignore P and disable the Pause button.
- **REQ-18 — Resume:** WHEN the player presses P or the Pause button while paused, the game shall clear the overlay and continue from the frozen tick.
- **REQ-15 — Restart:** WHEN the player presses R or the Restart button, the game shall show the Start overlay with scores at 00.
- **REQ-15 — Restart:** WHEN the player presses R or the Restart button, the game shall place five new random barriers and new food.
- **REQ-15 — Restart:** WHEN the player presses R, the game shall restart from Playing, Paused, or Game over without asking for confirmation.

## Invariants & Boundaries

- Binding invariants: `INV-1` (arrow keys never scroll the page), `INV-3` (barriers stay fixed during a game, change only on restart)
- Must not change: scoring, steering, collision, and winner behaviour from stories 1 and 2.
- Keys are case-insensitive.
- A key press with Ctrl, Cmd, or Alt held is not a game input.
- Buttons are real buttons, reachable by Tab, activated by Enter or Space, with a visible focus ring.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-14 | Press P mid-game | Both snakes stop; "Paused" overlay shows | Manual |
| REQ-14 | Press arrow keys while paused | Nothing moves | Manual |
| REQ-14 | Press P at Start and at Game over | No change; the Pause button is disabled | Manual |
| REQ-18 | Press P again | Overlay clears; snakes continue from the same cells | Manual; unit test on tick state |
| REQ-15 | Press R mid-game, while paused, and at Game over | Start overlay, scores 00, a new barrier layout and food each time | Manual |
| INV-3 | Play without restarting | Barriers never move | Visual check |
| INV-1 | Press arrow keys on a scrollable page | The page does not scroll | Manual |
| Buttons | Click, or Tab to each button and press Enter | Same result as P and R | Manual |

Verify: Start a game, press P and see the freeze, press P to continue, then press R and see a Start screen with scores at 00 and barriers in new places.

## References

- parent — _bmad-output/epic-snakes-game/epic-snakes-game.md, section Requirements
- design — _bmad-output/ux-mockups/EXPERIENCE.md, sections Controls and Input and State Patterns
- design — _bmad-output/ux-mockups/DESIGN.md, section Components (control button, keycap)
- design — _bmad-output/ux-mockups/layout-2-head-to-head.html

## Notes

- Assumption: auto-pause when the window loses focus (EXPERIENCE.md) is not in the epic's requirements, so this story leaves it out; say so if you want it added.
- Assumption: the Restart button stays enabled in every state.
