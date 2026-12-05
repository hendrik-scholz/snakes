---
epic: epic-snakes-game
date: 2026-12-05
verdict: accepted-with-open-items
criteria: declared
headless: false
---

# Retrospective: A player races a computer snake to one food item

## Epic summary

| Ticket | Status | Plan range | Commit |
|---|---|---|---|
| 1 Player steers a snake on the board and eats food | built | `93eddfa..ab3dfc0` (recorded baseline) | `ab3dfc0` |
| 2 Computer snake races the player and a collision ends the game | built | `ab3dfc0..411aa39` | `411aa39` |
| 3 Player pauses and restarts the game | built | `411aa39..HEAD` (inferred end) | `7f21018` |

- All three tickets are `built`; none is `done`. No ticket is unfinished (`pending_tickets` is empty).
- Every plan baseline is on `HEAD`'s history. Each range holds exactly one commit, and no commit subject names a story, so the range is the attribution.
- Trace (`tickets.py trace`): clean. 18 REQ and 4 INV declared, none uncovered, no dangling ids, no OKRs declared (the epic sets none), all three plans linked.
- Size: 699 lines of source and tests across `game-logic.js` (195), `game-logic.test.js` (285), `game.js` (102), `index.html` (98), `board.css` (19).
- Evidence read: epic file, three story files, three plans, `git_evidence.py` for each range, the source. Companions (DESIGN.md, EXPERIENCE.md) were not reopened: no finding cites them.
- Missing: session logs, a previous retrospective, and any run folders. The retro had no process-lesson evidence beyond the plans' own triage logs.
- Going-in concerns were not invited before Phase 1. The user's request carried none.
- Process note: ticket 1 was built unattended although foundational tickets are normally built with a person approving the plan. The user asked for an unattended run.

## Findings

### Aggregate views

1. **Spec-to-implementation divergence: turn queue depth.** The epic's Notes assume "one queued turn per tick". `game-logic.js:13` sets `MAX_QUEUE = 2` and `queueTurn` (`game-logic.js:78-81`) accepts two. Ticket 1's plan records the contradiction and chose two for the double-tap case. Disposition: **accept**, then reconcile the epic note through Sofia.
2. **Spec-to-implementation divergence: auto-pause on blur.** EXPERIENCE.md defaults (quoted in the epic's Notes) include auto-pause on window blur. Story 3 leaves it out (`story-player-pauses-and-restarts-the-game.md:63`) and `game.js` has no blur handler. Disposition: **defer**. It is a deliberate omission the story flagged for the user to decide.
3. **Winner rule rewards a crash.** REQ-13 and the epic decision pick the winner by food eaten. In the simulation below, 26 of 3,000 games ended with the user crashing into a wall, barrier or itself and still seeing "You win" (`game.js:42`, `game-logic.js` `winner`). Disposition: **accept**: it follows the stated decision. Surface it to the user, since it may surprise a player.
4. **Duplication and growth.** None found. `game-logic.js` is one 195-line module with the logic separated from the DOM; no file grew across tickets beyond its purpose. Checked, clean.
5. **Pattern divergence: leftover mock CSS and an unused `crashed` flag.** `state.crashed` is set in `step` and read nowhere; ticket 1's review rejected it as low. Disposition: **defer** as cleanup.

### Diff-scope review (inline lenses, narrowed)

`bmad-review` was not run. The adversarial, edge-case and verification-gap lenses were applied inline by reading `game-logic.js` and `game.js` in full, so the scope is narrower than a parallel review.

6. **Ticket boundary 2→3: stale collision subtitle.** Ticket 2's report flagged that `data-sub` was never cleared. Ticket 3 clears it and `data-winner` in `restart` (`game.js:68-69`). **Landed.**
7. **Accessibility gap (ticket 1's deferred item).** The winner and "Head-on collision" text sits inside a `role="img"` board, so screen readers miss it. Source: ticket 1 plan, `deferred`. Disposition: **defer**.
8. **Verification gaps in the tests.** Per the plans' triage logs: no test for a CPU head moving into the user's body, none for the no-empty-cell case, and a weak tail-vacate test. The restart and pause wiring in `game.js` has no automated test. Disposition: **defer**.
9. **`step` has no start-state guard.** At `status: 'start'` a direct call to `step` would move the snakes. The page never does this, because the timer starts only after the first arrow key (`game.js:89-91`). Disposition: **accept**.
10. **Focus loss.** The Pause button becomes `disabled` on game over (`game.js:38`), and a focused disabled button drops keyboard focus. Disposition: **defer** (ticket 3 triage, low).

## Behavior verification

- **What ran:** `node --test` passes 22 of 22. I also ran 3,000 seeded games headlessly, with random steering, against `game-logic.js` directly (script at `/tmp/claude-1000/s/230102460721/scratchpad/sim.js`).
- **Observed:**
  - INV-2 held after every tick: no overlapping object, 0 violations.
  - INV-3 held: the barriers never moved, 0 changes.
  - Every game ended, the longest at 78 ticks.
  - End reasons: 2,711 crashes, 288 collisions, 1 computer-stuck.
- **Not exercised:** the page itself. Nobody opened it in a browser: no worker, and not this retro. Unchecked by eye:
  - The overlays, the colours (INV-4), and the arrow-key scroll behaviour (INV-1).
  - The 820 px stacking (REQ-17), the board's grid lines, the pause and restart buttons, and key repeat.
  - `Done when` bullets 1, 2 and 4 are exactly these browser-level checks.

## Previous-retro follow-through

None to follow through on: no previous retrospective exists (this is the first epic).

## Action items

| # | Item | Owner |
|---|---|---|
| 1 | Open `index.html` in a desktop window and a narrow one, and play through collision, winner, pause, resume and restart (the epic's `Done when`). Check cyan, magenta and yellow only for their snakes and food, and that arrow keys never scroll. | User |
| 2 | Decide on auto-pause on window blur: add it as a ticket, or drop it from the EXPERIENCE.md defaults. | User, then Sofia |
| 3 | Reconcile the epic note "one queued turn per tick" with the built cap of two. Proposed, not applied. | Sofia |
| 4 | Update EXPERIENCE.md to match the epic's decisions (winner by food eaten), as the epic's Source conflict note already asks. | Sally |
| 5 | Remove the unused `crashed` flag and leftover mock CSS, add tests for CPU-into-user-body and the no-empty-cell case, and give the game-over overlay a live region so screen readers announce the result. Proposed as one small ticket. | Amelia, via Sofia |
| 6 | Process lesson: unattended builds need a clean working tree, and untracked tooling files blocked ticket 1's first run. Add the BMad and workspace files to `.gitignore` or commit them, rather than relying on the local `.git/info/exclude` entry made during this run. | User |
| 7 | Process lesson: no worker could view a browser, so every UI claim is unverified. A browser-check step in the epic's verification would close this. | Sofia |

Items 3 to 5 are proposed remediation or spec reconciliation awaiting a person to apply them. Nothing here edited a ticket.

## Decision records

None proposed. The queue cap of two, the collision rule and the winner rule are cheap to change and the epic's Notes already record the collision and winner decisions, so none passes the test of hard to reverse and surprising without context. No ADR file was written.

## Acceptance verdict

**accepted-with-open-items**, with criteria **declared**.

- **Met on the evidence:** every REQ-01 to REQ-18 and INV-1 to INV-4 is owned by a story, the trace is clean, 22 tests pass, and the simulation upheld INV-2 and INV-3 over 3,000 games. All three tickets are finished (`built`).
- **Open:** `Done when` asks that a person plays the page and that it matches Layout 2 on both widths. No evidence exists for that, so the visual and interaction criteria are unproven rather than failed. Findings 2, 3, 5, 7, 8 and 10 stay deferred or accepted as listed above.
- **Not blocking:** no finding shows a requirement unmet. If action item 1 turns up a defect, the verdict should move to rejected until it is fixed. The user's decision overrides this machine verdict.

## Open questions

- Should the game auto-pause when the window loses focus? (Finding 2.)
- Is it acceptable that a player who crashes while ahead on food sees "You win"? (Finding 3.)
- Does the page match Layout 2 on a desktop window and on a narrow one? Only a person can say.
