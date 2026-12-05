---
name: Snakes
description: Dark, glassy head-to-head arcade board. Cyan player vs magenta computer racing for one yellow food item, on a visible grid.
colors:
  bg: '#07090F'
  surface-glass: 'rgba(255,255,255,0.04)'
  stroke: 'rgba(255,255,255,0.09)'
  text: '#EEF1F8'
  text-muted: '#8A93A8'
  player: '#38D6FF'
  player-deep: '#0066FF'
  cpu: '#FF3D8B'
  food: '#FFD23F'
  barrier-top: '#5A6385'
  barrier-bottom: '#3A4260'
  cell: '#0C1120'
  grid-line: 'rgba(120,140,200,0.20)'
  hit: '#FFFFFF'
  hit-ring: '#FF3D8B'
  eye: '#06101C'
  scrim: 'rgba(7,9,15,0.72)'
typography:
  family:
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
  title:
    fontSize: 0.8rem
    fontWeight: 700
    letterSpacing: 0.42em
  score:
    fontSize: clamp(2.6rem, 5vw, 3.6rem)
    fontWeight: 800
    letterSpacing: -0.03em
    lineHeight: 1
  label:
    fontSize: 0.72rem
    fontWeight: 700
    letterSpacing: 0.22em
  body:
    fontSize: 0.92rem
    fontWeight: 400
  caption:
    fontSize: 0.78rem
    fontWeight: 400
  overlay-title:
    fontSize: 1.5rem
    fontWeight: 800
    letterSpacing: -0.02em
rounded:
  cell: 4px
  head: 7px
  barrier: 3px
  board: 14px
  panel: 18px
  button: 12px
  full: 9999px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 20px
  '6': 24px
  '7': 28px
  grid-gap: 1px
  stage-gap: 24px
  stage-gap-narrow: 14px
components:
  board:
    backgroundColor: '{colors.grid-line}'
    rounded: '{rounded.board}'
    gap: '{spacing.grid-gap}'
    size: 'min(600px, 100vh - 190px) square, 20 x 20 cells'
  cell-empty:
    backgroundColor: '{colors.cell}'
  snake-player:
    backgroundColor: '{colors.player}'
    rounded: '{rounded.cell}'
  snake-player-head:
    backgroundColor: '{colors.player}'
    rounded: '{rounded.head}'
    textColor: '{colors.eye}'
  snake-cpu:
    backgroundColor: '{colors.cpu}'
    rounded: '{rounded.cell}'
  snake-cpu-head:
    backgroundColor: '{colors.cpu}'
    rounded: '{rounded.head}'
    textColor: '{colors.eye}'
  food:
    backgroundColor: '{colors.food}'
    rounded: '{rounded.full}'
  barrier:
    backgroundColor: '{colors.barrier-top}'
    rounded: '{rounded.barrier}'
  collision-marker:
    backgroundColor: '{colors.hit}'
    textColor: '{colors.hit-ring}'
    rounded: '{rounded.head}'
  player-panel:
    backgroundColor: '{colors.surface-glass}'
    rounded: '{rounded.panel}'
    padding: '{spacing.5}'
  cpu-panel:
    backgroundColor: '{colors.surface-glass}'
    rounded: '{rounded.panel}'
    padding: '{spacing.5}'
  overlay-card:
    backgroundColor: '{colors.surface-glass}'
    rounded: '{rounded.panel}'
    padding: '{spacing.6}'
  button-control:
    backgroundColor: '{colors.surface-glass}'
    textColor: '{colors.text}'
    rounded: '{rounded.button}'
    padding: '{spacing.2}'
  keycap:
    backgroundColor: '{colors.stroke}'
    textColor: '{colors.text}'
    rounded: '{rounded.barrier}'
---

# Snakes — Design

> Reference mock: `layout-2-head-to-head.html` (with `board.css`, `board.js`). Where this file and the mock disagree, this file wins. Behaviour lives in `EXPERIENCE.md`.

## Brand & Style

A two-player duel presented like a night-time arcade scoreboard: near-black canvas, frosted-glass panels, and two neon identities facing each other across a gridded board. The rivalry is the hook, so the cyan player and the magenta computer get equal visual weight. Modern and clean, not retro-pixel. Dark mode only; there is no light theme.

## Colors

- **Canvas `{colors.bg}`** with two faint blurred glows behind the page: cyan top-left, magenta bottom-right (blur 120px, ~28% opacity). They hint at the two sides and never sit behind the board's cells.
- **Player `{colors.player}`** (cyan, gradient toward `{colors.player-deep}`) is used only for the player's snake, the "YOU" panel accent and its tag.
- **CPU `{colors.cpu}`** (magenta) is used only for the computer snake, the "CPU" panel accent and its tag. It is also the game-over accent.
- **Food `{colors.food}`** (yellow) is the only yellow in the product. Nothing else may use it, so food is findable at a glance.
- **Barriers `{colors.barrier-top}` to `{colors.barrier-bottom}`** are a desaturated slate, deliberately dull so they never compete with food or snakes.
- **Cell `{colors.cell}`** and **grid line `{colors.grid-line}`** form the playfield. Grid lines must stay visible on every empty and occupied cell (see Layout).
- **Collision `{colors.hit}`** is a white cell with a `{colors.hit-ring}` ring, used only on the cells where the snakes collided.

Avoid: red or green for success/failure semantics (colour pair identity is cyan vs magenta), gradients behind the playfield cells, any second use of yellow.

## Typography

Inter, falling back to the system sans stack. One family only. Ramp: `{typography.score}` for the two scores, `{typography.overlay-title}` for overlay headings, `{typography.label}` for YOU / CPU, `{typography.title}` for the wordmark, `{typography.body}` and `{typography.caption}` for support text. Numerals are tabular so scores do not jitter.

## Layout & Spacing

- **Stage (desktop):** three columns, YOU panel | board | CPU panel, centred, max width about 1080px, gap `{spacing.stage-gap}`. Side panels are at least 150px wide.
- **Board:** a 20 × 20 square sized to the smaller of 600px and the viewport height minus 190px, so board plus controls fit without scrolling.
- **Grid lines:** drawn as a `{spacing.grid-gap}` gap over a `{colors.grid-line}` backing, so lines are crisp and visible between every cell, including under snake segments.
- **Control bar:** centred under the board, buttons separated by `{spacing.3}`.
- **Narrow (≤ 820px):** the two panels sit side by side above the board (gap `{spacing.stage-gap-narrow}`), then the board full width, then the control bar.

## Elevation & Depth

Depth comes from glass and glow, not heavy shadow. Panels use a blur backdrop, a 1px `{colors.stroke}` edge and a faint inner top highlight. The board has a soft outer ring and a cyan-tinted ambient glow. Overlay cards sit on a blurred `{colors.scrim}` over the board and are the highest layer. Snake segments carry a small coloured glow; barriers are slightly raised (top highlight, bottom shade).

## Shapes

Cells `{rounded.cell}`, snake heads `{rounded.head}` so the head reads as a head, barriers `{rounded.barrier}`, board `{rounded.board}`, panels and overlay cards `{rounded.panel}`, buttons `{rounded.button}`, tags and the food `{rounded.full}`.

## Components

- **Board** — 20 × 20 cells with visible grid lines, exactly five barrier cells, one food cell, two snakes.
- **Player snake** — cyan segments with a soft glow. The head is rounder and carries an `{colors.eye}` dot.
- **CPU snake** — magenta segments overlaid with a diagonal dark stripe on the body, so it differs from the player by pattern and not by colour alone. The head is rounder and carries an eye dot.
- **Food** — a yellow orb with a soft halo that pulses gently (scale 1 → 1.12).
- **Barrier** — slate block with a raised bevel.
- **Collision marker** — white, ringed in magenta, pulsing, on both cells where the heads met.
- **Player / CPU panel** — glass card with a 3px glowing accent strip in the snake colour, a colour swatch with the YOU / CPU label, the large score with "food eaten", a length row, and a tag (`⌨ Arrow keys` / `⚙ Auto-pilot`). The CPU panel mirrors the layout, right-aligned, and its swatch carries the same stripe as its snake.
- **Overlay card** — glass card centred on a blurred scrim over the board, one per state (start, paused, game over).
- **Control button** — glass pill-rectangle containing a keycap (`P` or `R`) and a label. Hover lifts 1px and brightens. A visible 2px cyan focus outline is required.
- **Keycap** — small bordered key with a thicker bottom edge, used wherever a key is named in text.

## Do's and Don'ts

| Do | Don't |
|---|---|
| Keep cyan = player and magenta = CPU everywhere | Reuse either colour for non-player UI |
| Reserve yellow for the food | Put yellow in panels, buttons or text |
| Distinguish the CPU snake by stripe as well as colour | Rely on hue alone to tell snakes apart |
| Keep grid lines visible on all cells | Remove or fade lines to look "cleaner" |
| Stop the food pulse and collision pulse when the user prefers reduced motion | Keep animating under `prefers-reduced-motion` |
| Keep barriers dull and flat-toned | Glow or colour barriers |
