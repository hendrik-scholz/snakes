---
title: 'Player pauses and restarts the game'
type: feature
ticket: '3'
created: '2026-12-05'
status: built
baseline_revision: '411aa39277d0c414de6e328a4f83ab113a7f2c45'
route: oneshot
route_source: auto
risk: low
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

**Traces:** REQ-14, REQ-15, REQ-18, INV-1, INV-3

**Problem:** The player cannot pause, resume or restart; after Game over the page must be reloaded.

**Approach:** Add a `paused` status with a pure `togglePause` in `game-logic.js`; in `game.js` wire P/R keys (case-insensitive, no Ctrl/Cmd/Alt) and two real buttons under the board (mockup markup), add a Paused overlay, and make restart build a fresh game (new barriers and food), clear the timer and reset `data-sub`/`data-winner`.

</intent-contract>

## Implementation Notes

Oneshot: small change (about 70 lines) across logic, UI wiring and one markup block. Assumptions from the story kept: no auto-pause on blur; Restart enabled in every state; Pause button disabled at Start and Game over. Arrow keys still call preventDefault while paused (INV-1) but do nothing else. Story 2 note honoured: restart clears `data-sub` (collision subtitle).

## Verification

**Commands:**
- `node --test` -- expected: all tests pass

**Manual checks (if no CLI):**
- Open `index.html`, press an arrow key, press P (freeze, Paused overlay), arrows (nothing), P (continue), R (Start overlay, scores 00, new barriers).

## Auto Run Result

Status: built

- Summary: P/Pause button toggles a Paused overlay (both snakes frozen, arrows ignored); R/Restart button returns to Start with scores 00, five new barriers and new food from any state; `data-sub` and `data-winner` are cleared on restart.
- Files: `game-logic.js` (paused status, `togglePause`), `game-logic.test.js` (3 tests), `game.js` (P/R keys, buttons, restart), `index.html` (Paused overlay, button bar, styles, restart hint).
- Review: quick pass, 1 patch (undefined `e.key` guard), 0 deferred, 6 rejected (reasons in Review Triage Log).
- Follow-up review recommended: false
- Verification: `node --test` passed 22/22. Not viewed in a browser.
- Residual risks: UI wiring (buttons, focus after a button is disabled, overlays) unchecked by eye; no auto-pause on blur (out of scope per story).
