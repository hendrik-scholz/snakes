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
    if (!d || state.status === 'over' || state.status === 'paused') return false;
    if (state.queue.length >= MAX_QUEUE) return false;
    const ref = state.queue.length ? state.queue[state.queue.length - 1] : state.dir;
    if (same(d, ref)) return false;
    if (d.x === -ref.x && d.y === -ref.y) return false;
    state.queue.push({ ...d });
    return true;
  }

  const ORDER = [DIRS.up, DIRS.right, DIRS.down, DIRS.left];

  // Deterministic CPU move: first step of a BFS shortest path to the food (neighbour order up/right/down/left).
  // Returns the next head cell, or null when every neighbour is blocked.
  function cpuMove(state) {
    const head = state.cpu[0];
    const blocked = new Set();
    state.barriers.forEach((c) => blocked.add(key(c)));
    state.snake.forEach((c) => blocked.add(key(c)));
    state.cpu.slice(0, -1).forEach((c) => blocked.add(key(c))); // tail vacates
    const free = (c) => inBounds(c) && !blocked.has(key(c));
    const nbrs = (c) => ORDER.map((d) => ({ x: c.x + d.x, y: c.y + d.y })).filter(free);
    const first = nbrs(head);
    if (!first.length) return null;
    if (state.food) {
      const seen = new Set([key(head)]);
      const queue = first.map((c) => ({ c, step: c }));
      first.forEach((c) => seen.add(key(c)));
      for (let i = 0; i < queue.length; i++) {
        const { c, step: st } = queue[i];
        if (same(c, state.food)) return st;
        for (const n of nbrs(c)) {
          if (seen.has(key(n))) continue;
          seen.add(key(n));
          queue.push({ c: n, step: st });
        }
      }
      const dist = (c) => Math.abs(c.x - state.food.x) + Math.abs(c.y - state.food.y);
      return first.reduce((best, c) => (dist(c) < dist(best) ? c : best));
    }
    return first[0];
  }

  function step(state) {
    if (state.status === 'over' || state.status === 'paused') return state;
    if (state.queue.length) state.dir = state.queue.shift();
    const head = state.snake[0];
    const next = { x: head.x + state.dir.x, y: head.y + state.dir.y };
    const userEats = !!state.food && same(next, state.food);
    // The tail cell is vacated this tick unless the snake grows.
    const body = userEats ? state.snake : state.snake.slice(0, -1);
    const crash =
      !inBounds(next) ||
      state.barriers.some((c) => same(c, next)) ||
      body.some((c) => same(c, next));
    if (crash) {
      state.status = 'over';
      state.crashed = true;
      state.reason = 'crash';
      return state;
    }
    const cpuNext = cpuMove(state);
    if (!cpuNext) {
      state.status = 'over';
      state.reason = 'stuck';
      return state;
    }
    const cpuEats = !!state.food && same(cpuNext, state.food);
    const userNew = [next, ...(userEats ? state.snake : state.snake.slice(0, -1))];
    const cpuNew = [cpuNext, ...(cpuEats ? state.cpu : state.cpu.slice(0, -1))];
    const hit = [];
    if (cpuNew.some((c) => same(c, next))) hit.push({ ...next });
    if (userNew.some((c) => same(c, cpuNext)) && !hit.some((c) => same(c, cpuNext))) hit.push({ ...cpuNext });
    if (hit.length) {
      // Bodies advance without growing; nobody scores.
      state.snake = userNew;
      state.cpu = cpuNew;
      if (userEats) state.snake.pop();
      if (cpuEats) state.cpu.pop();
      state.status = 'over';
      state.reason = 'collision';
      state.hit = hit;
      return state;
    }
    state.snake = userNew;
    state.cpu = cpuNew;
    if (userEats) state.score += 1;
    if (cpuEats) state.cpuScore += 1;
    if (userEats || cpuEats) {
      state.food = spawnFood(state, state.rng);
      if (!state.food) {
        state.status = 'over';
        state.reason = 'full';
      }
    }
    return state;
  }

  // Playing <-> paused. Ignored at start and game over. Returns true when the status changed.
  function togglePause(state) {
    if (state.status === 'playing') state.status = 'paused';
    else if (state.status === 'paused') state.status = 'playing';
    else return false;
    return true;
  }

  // 'user' | 'cpu' | 'draw'
  function winner(state) {
    if (state.score > state.cpuScore) return 'user';
    if (state.score < state.cpuScore) return 'cpu';
    return 'draw';
  }

  const api = { N, DIRS, createGame, queueTurn, step, togglePause, cpuMove, spawnFood, placeBarriers, winner };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SnakesLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
