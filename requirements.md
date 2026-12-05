# Requirements Document: Snakes

## 1. Game Overview

This document specifies the functional requirements for the **Snakes** game, which is a simple two-snake gameplay where players and a deterministic algorithm attempt to reach a single food item.

## 2. Core Game Concept

The game follows a classic snake gameplay structure with a key differentiator: two snakes in play.

- **Snake A (User Snake):** Controlled by the player through arrow-key input.
- **Snake B (Computer Snake):** Controlled by game logic (automated).
- **Objective:** Both snakes attempt to reach and consume the single food item.
- **Collision Rule:** If the two snakes collide, both snakes die and the game ends immediately.

## 3. Game Mechanics

### 3.1 Snake Control

- The user snake is controlled via arrow keys (standard keyboard input for movement).
- The computer snake is implemented by the game logic, meaning its movement is determined automatically rather than by human input.

### 3.2 Food Management

- There is exactly one food item available at any time.
- The player and the computer snake must both reach and consume this single food item first.

### 3.3 Collision Handling

- If the user snake and the computer snake collide, both snakes stop, the game ends, and the collision event is recorded.

### 3.4 Barriers

- Additional barriers (other than the game walls) are placed at the start of the game.
- Exactly five one-field-sized blocks are randomly distributed at the beginning of the game.
- The barriers are distinct from the walls and are part of the game setup.

## 4. Controls

### 4.1 Pause

- Press `P` to pause the game.

### 4.2 Restart

- Press `R` to restart the game.

## 5. Input Requirements

- **Arrow Keys:** Used to move the user snake.
- **P:** Pauses the game.
- **R:** Restarts the game.

## 6. Game Rules Summary

- The game begins with a setup: two snakes, one user-controlled and one game-logic-controlled.
- One food item is available at a time; both snakes must reach it first.
- If snakes collide, the game ends immediately.
- Five one-field-sized blocks are randomly placed among the non-wall barriers at game start.
- The player uses arrow keys to control the user snake; the computer snake is handled by game logic.
- Pause and restart are supported via the P and R keys.