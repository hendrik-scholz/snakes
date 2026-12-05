---
name: Snakes
status: draft
sources:
  - ../../requirements.md
  - layout-2-head-to-head.html
---

# Snakes — Experience Spine

> Standalone, single-screen browser game (desktop first, narrow screens supported). Visual identity lives in `DESIGN.md`; this file is behaviour. Items marked `[ASSUMPTION]` are inferred from the mockup or filled by UX; they are not in `requirements.md` and should be confirmed.

## Foundation

One screen, one loop: the player's snake and a computer snake race for a single food item on a walled 20 × 20 board with five random barriers. Keyboard is the primary input; the P and R buttons duplicate the P and R keys for mouse and touch users. Dark mode only. Layout is `layout-2-head-to-head.html`; the mock is a static composition and `DESIGN.md` and this file win on conflict.

## Information Architecture

| Region | Contents | Purpose |
|---|---|---|
| Header | Wordmark with a cyan and a magenta dot | Identity only |
| YOU panel (left) | Score, length, "Arrow keys" tag | Player status |
| Board (centre) | 20 × 20 grid, snakes, food, barriers, state overlays | The game |
| CPU panel (right) | Score, length, "Auto-pilot" tag | Opponent status |
| Control bar (under board) | `P` Pause, `R` Restart | Game control |

No navigation, no routes, no settings screen. Overlays are the only layers and never stack: at most one overlay shows at a time.

Narrow screens (≤ 820px): the order becomes YOU and CPU panels side by side, then board, then control bar.

→ Composition reference: `layout-2-head-to-head.html`.

## Voice and Tone

Short, neutral, factual; no exclamation marks and no taunting. Named keys appear as keycaps.

| Do | Don't |
|---|---|
| "Race to the food" | "Let's go!!!" |
| "Paused" / "Press P to resume" | "Game is currently paused" |
| "Head-on collision" / "Both snakes are out." | "You lose!" |

## Controls and Input

| Input | Action | When |
|---|---|---|
| Arrow keys | Steer the player snake | Playing; the first arrow key also starts the game from Start |
| `P` / Pause button | Toggle pause | Playing ↔ Paused. Ignored on Start and Game over |
| `R` / Restart button | Restart: new board, scores to 0 | Any state; returns to Start |

Rules:

- Arrow keys call `preventDefault` so the page never scrolls during play.
- `[ASSUMPTION]` A snake cannot reverse into its own neck: the opposite direction of the current heading is ignored.
- `[ASSUMPTION]` Only the most recent valid arrow press per tick counts, with up to one queued, so quick double-taps (for example up then left) both register.
- Keys are case-insensitive (`p` and `P`). Key input is ignored while a modifier (Ctrl, Cmd, Alt) is held, so browser shortcuts still work.
- Buttons are real buttons: focusable, Enter and Space activate them, and a 2px cyan focus ring shows.

## Component Patterns

| Component | Behavioural rules |
|---|---|
| Board | Fixed 20 × 20. No scrolling or resizing mid-game beyond responsive scaling. |
| Player snake | Moves one cell per tick in its current direction. Grows by one when it eats the food. |
| CPU snake | `[ASSUMPTION]` Moves one cell per tick toward the food, avoids walls, barriers and its own body. The movement algorithm is not a UX concern. It grows by one when it eats the food. |
| Food | Exactly one at all times. After it is eaten, a new one appears immediately. |
| Barriers | Exactly five single cells, placed randomly at game start, fixed for the whole game, never moved. |
| Score | Counts food eaten by each snake. Updates on eat, with no animation beyond the number changing. |
| Length | Starts at 3, +1 per food eaten. `[ASSUMPTION]` Start length 3 for both. |
| Overlay | One at a time, centred on the board. The board stays visible behind the blurred scrim. |

## State Patterns

| State | Entered from | Board | Overlay | Panels / controls |
|---|---|---|---|---|
| Start | Page load; `R` | Fresh layout: snakes at starting positions, five barriers, one food, scores 00 | "Race to the food · Press an arrow key to start" | Pause is disabled; Restart enabled |
| Playing | First arrow key; resume | Live, one tick per step | None | Both buttons enabled |
| Paused | `P` while Playing | Frozen, nothing moves, no input except `P` or `R` | "Paused · Press P to resume" | Both buttons enabled |
| Game over | Snake collision | Frozen | "Head-on collision · Both snakes are out. · Press R to restart" | Pause disabled; Restart enabled |

Edge states and rules:

| Situation | Behaviour |
|---|---|
| Snakes collide (head into head, or either head into the other's body) | Both die and the game ends immediately. Both snakes freeze and the collision cells show the white pulsing marker. The collision is recorded `[ASSUMPTION: in the final score line only]`. |
| Both snakes reach the food on the same tick | Both heads share a cell, which counts as a collision and Game over. No point is awarded. |
| Player hits a wall, a barrier or its own body | `[ASSUMPTION]` The player snake dies and the game ends. The requirements only define snake-vs-snake collisions, so wall, barrier and self hits need a decision (see Open questions). Same overlay, headline "Game over". |
| CPU snake has no safe move | `[ASSUMPTION]` Same as above: the game ends with the headline "Game over". |
| Food spawn | A new food appears on a random empty cell: never on a snake, a barrier or a wall. `[ASSUMPTION]` Not adjacent to a head, if a cell exists. |
| No empty cell left for food | `[ASSUMPTION]` Game over; the snake with more food eaten is shown as the winner. |
| Barrier placement at start | Random cells, never on a snake, the food, or a starting row that blocks a snake's first three moves. |
| Restart while Paused or Game over | Immediate, no confirmation, a brand-new random layout. |
| Window loses focus mid-game | `[ASSUMPTION]` Auto-pause, with the Paused overlay. |
| Narrow screen | Board scales down to the available width; cells never fall below `[ASSUMPTION: 14px]`. Below that, show a "Use a larger screen" notice instead of the board. |
| Touch devices | `[ASSUMPTION]` Keyboard-only in v1; a swipe or D-pad is out of scope. |

## Key Flows

**Flow 1 — Mia plays a round**

1. Mia opens the page and sees Start: scores 00, the board with five barriers and one food.
2. She presses an arrow key; the overlay clears and both snakes start moving.
3. She steers toward the yellow food while the magenta snake heads for it too.
4. She eats it first: her score becomes 01, her snake grows and a new food appears.
5. Climax: she and the CPU snake turn toward each other and collide head-on.
6. Both freeze, the white marker pulses and the overlay says "Head-on collision". She presses `R`.
7. A new board appears at Start.

Failure path: she hits a wall in step 3 and sees "Game over", the same overlay as step 6, with the same `R` recovery.

**Flow 2 — Mia pauses**

1. During play the phone rings; she presses `P`.
2. The board freezes under "Paused · Press P to resume".
3. She presses `P` again and play continues from the exact frozen tick.

## Accessibility (basics only)

Formal WCAG targets are not required. The basics kept:

- The CPU snake differs from the player snake by stripe pattern as well as colour.
- All text on the dark canvas uses `{colors.text}` or `{colors.text-muted}`; both are readable on `{colors.bg}`.
- Animations (food pulse, collision pulse) stop when `prefers-reduced-motion` is set.
- Controls are real buttons with a visible focus ring; every action has a key and a button.
- The board has an accessible name ("Game board"). `[ASSUMPTION]` A visually hidden live region announces "Paused", "Resumed", food eaten and the game-over message.

## Open questions

| Question | Owner | Revisit when |
|---|---|---|
| What happens when the player snake hits a wall, a barrier or itself? Requirements only cover snake-vs-snake. | Product owner | Before build |
| Is "both reach the food on the same tick" a collision, or does one snake win the food? | Product owner | Before build |
| Should the game have a winner or a score at game over, given a collision ends it for both? | Product owner | Before build |
| Tick speed, starting positions and CPU difficulty: a build decision, or a UX setting? | Dev + PO | Build |
| Is a touch control needed in v1? | Product owner | Before build |
