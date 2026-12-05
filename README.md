# Snakes

A browser-based, two-snake take on the classic Snake game. You steer one snake with the arrow keys while a computer-controlled snake races you to the same piece of food.

## How it works

- **Two snakes:** you control Snake A; Snake B is driven by deterministic game logic.
- **One food item** is on the board at any time. Both snakes try to reach it first.
- **Barriers:** five single-cell blocks are placed randomly at the start of each game, in addition to the walls.
- **Collisions:** if the two snakes collide, both die and the game ends immediately.

<img src="board.png" width="640">

## Controls

| Key | Action |
| --- | --- |
| Arrow keys | Steer your snake |
| `P` | Pause / resume |
| `R` | Restart |

Pause and restart are also available as on-screen buttons.

## Running the game

No build step or dependencies are needed. Open `index.html` in a modern browser.

## Tests

The game rules live in `game-logic.js` and are covered by `game-logic.test.js`, using Node's built-in test runner:

```
node --test
```

## Project layout

- `index.html`, `board.css`: page and styling (dark theme, head-to-head layout, visible grid)
- `game.js`: rendering, input handling and the game loop
- `game-logic.js`: pure game rules (movement, food, collisions, computer snake)
- `game-logic.test.js`: unit tests for the game logic
- `requirements.md`: the functional requirements

## License

See [LICENSE](LICENSE).
