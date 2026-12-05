// Pure Snakes game logic. Works as a browser script (global SnakesLogic) and under require().
(function (root) {
  const N = 20;
  const DIRS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };
  const USER_START = [{ x: 5, y: 10 }, { x: 4, y: 10 }, { x: 3, y: 10 }];
  const CPU_START = [{ x: 14, y: 5 }, { x: 15, y: 5 }, { x: 16, y: 5 }];
  const BARRIER_COUNT = 5;
  const MAX_QUEUE = 2; // next turn plus one queued turn

  const key = (c) => c.x + ',' + c.y;
  const same = (a, b) => a.x === b.x && a.y === b.y;
  const inBounds = (c) => c.x >= 0 && c.y >= 0 && c.x < N && c.y < N;

  function pick(cells, rng) {
    return cells[Math.floor(rng() * cells.length)];
  }

  function occupiedSet(state) {
    const s = new Set();
    state.snake.forEach((c) => s.add(key(c)));
    state.cpu.forEach((c) => s.add(key(c)));
    state.barriers.forEach((c) => s.add(key(c)));
    return s;
  }

  function emptyCells(state, extraBlocked) {
    const occ = occupiedSet(state);
    (extraBlocked || []).forEach((c) => occ.add(key(c)));
    if (state.food) occ.add(key(state.food));
    const out = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!occ.has(x + ',' + y)) out.push({ x, y });
    return out;
  }

  // Returns the new food cell, or null when no empty cell remains.
  function spawnFood(state, rng) {
    const cells = emptyCells({ ...state, food: null });
    return cells.length ? pick(cells, rng || Math.random) : null;
  }

  // Five distinct cells, clear of both snakes, the food and the first three cells ahead of the user snake.
  function placeBarriers(state, rng) {
    const head = state.snake[0];
    const ahead = [1, 2, 3].map((i) => ({ x: head.x + state.dir.x * i, y: head.y + state.dir.y * i }));
    const pool = emptyCells({ ...state, barriers: [] }, ahead);
    const out = [];
    while (out.length < BARRIER_COUNT && pool.length) {
      out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
    }
    return out;
  }

  function createGame(rng) {
    rng = rng || Math.random;
    const state = {
      snake: USER_START.map((c) => ({ ...c })),
      dir: { ...DIRS.right },
      queue: [],
      barriers: [],
      food: null,
      score: 0,
      cpu: CPU_START.map((c) => ({ ...c })),
      cpuScore: 0,
      status: 'start',
      rng,
    };
    state.food = spawnFood(state, rng);
    state.barriers = placeBarriers(state, rng);
    return state;
  }

  // Queue a turn by direction name. Reverse and repeated headings are ignored; extras beyond the cap are dropped.
  function queueTurn(state, name) {
    const d = DIRS[name];
    if (!d || state.status === 'over') return false;
    if (state.queue.length >= MAX_QUEUE) return false;
    const ref = state.queue.length ? state.queue[state.queue.length - 1] : state.dir;
    if (same(d, ref)) return false;
    if (d.x === -ref.x && d.y === -ref.y) return false;
    state.queue.push({ ...d });
    return true;
  }

  function step(state) {
    if (state.status === 'over') return state;
    if (state.queue.length) state.dir = state.queue.shift();
    const head = state.snake[0];
    const next = { x: head.x + state.dir.x, y: head.y + state.dir.y };
    const eating = state.food && same(next, state.food);
    // The tail cell is vacated this tick unless the snake grows.
    const body = eating ? state.snake : state.snake.slice(0, -1);
    const crash =
      !inBounds(next) ||
      state.barriers.some((c) => same(c, next)) ||
      state.cpu.some((c) => same(c, next)) ||
      body.some((c) => same(c, next));
    if (crash) {
      state.status = 'over';
      state.crashed = true;
      return state;
    }
    state.snake.unshift(next);
    if (eating) {
      state.score += 1;
      state.food = spawnFood(state, state.rng);
      if (!state.food) state.status = 'over';
    } else {
      state.snake.pop();
    }
    return state;
  }

  // 'user' | 'cpu' | 'draw'
  function winner(state) {
    if (state.score > state.cpuScore) return 'user';
    if (state.score < state.cpuScore) return 'cpu';
    return 'draw';
  }

  const api = { N, DIRS, createGame, queueTurn, step, spawnFood, placeBarriers, winner };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SnakesLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
