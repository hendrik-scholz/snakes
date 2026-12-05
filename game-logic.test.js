const test = require('node:test');
const assert = require('node:assert');
const L = require('./game-logic.js');

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const k = (c) => c.x + ',' + c.y;
const fresh = () => {
  const g = L.createGame(seeded(1));
  g.barriers = [];
  g.food = { x: 0, y: 0 };
  return g;
};

test('barriers: five distinct, clear of snakes, food and lane ahead, fixed across ticks', () => {
  for (let seed = 1; seed < 200; seed++) {
    const g = L.createGame(seeded(seed));
    assert.strictEqual(g.barriers.length, 5);
    const all = [...g.barriers, ...g.snake, ...g.cpu, g.food].map(k);
    assert.strictEqual(new Set(all).size, all.length);
    for (const i of [1, 2, 3]) assert.ok(!g.barriers.some((b) => b.x === 5 + i && b.y === 10));
  }
  const g = L.createGame(seeded(3));
  const before = JSON.stringify(g.barriers);
  g.barriers = g.barriers.filter(() => true);
  g.food = { x: 0, y: 0 };
  L.step(g); L.step(g);
  assert.strictEqual(JSON.stringify(g.barriers), before);
});

test('food spawn: empty cell only; null when board full', () => {
  for (let seed = 1; seed < 100; seed++) {
    const g = L.createGame(seeded(seed));
    const f = L.spawnFood(g, seeded(seed + 7));
    const occ = [...g.snake, ...g.cpu, ...g.barriers].map(k);
    assert.ok(!occ.includes(k(f)));
  }
  const g = L.createGame(seeded(1));
  g.barriers = [];
  for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) {
    if (![...g.snake, ...g.cpu].some((c) => c.x === x && c.y === y)) g.barriers.push({ x, y });
  }
  assert.strictEqual(L.spawnFood(g, seeded(1)), null);
});

test('start: status start, length 3, cpu score 0', () => {
  const g = L.createGame(seeded(1));
  assert.strictEqual(g.status, 'start');
  assert.strictEqual(g.snake.length, 3);
  assert.strictEqual(g.cpu.length, 3);
  assert.strictEqual(g.cpuScore, 0);
});

test('reverse is ignored', () => {
  const g = fresh();
  g.dir = L.DIRS.up;
  assert.strictEqual(L.queueTurn(g, 'down'), false);
  L.step(g);
  assert.deepStrictEqual(g.dir, L.DIRS.up);
});

test('double tap applies both turns, one per tick; extras dropped', () => {
  const g = fresh();
  g.dir = L.DIRS.right;
  g.snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  assert.ok(L.queueTurn(g, 'up'));
  assert.ok(L.queueTurn(g, 'left'));
  assert.strictEqual(L.queueTurn(g, 'down'), false);
  L.step(g);
  assert.deepStrictEqual(g.snake[0], { x: 10, y: 9 });
  L.step(g);
  assert.deepStrictEqual(g.snake[0], { x: 9, y: 9 });
});

test('eat: score and length +1, new food elsewhere', () => {
  const g = fresh();
  g.food = { x: 6, y: 10 };
  L.step(g);
  assert.strictEqual(g.score, 1);
  assert.strictEqual(g.snake.length, 4);
  assert.notDeepStrictEqual(g.food, { x: 6, y: 10 });
  assert.ok(!g.snake.some((c) => k(c) === k(g.food)));
});

test('crash: wall, barrier, own body end the game', () => {
  let g = fresh();
  g.snake = [{ x: 0, y: 5 }, { x: 1, y: 5 }, { x: 2, y: 5 }];
  g.dir = L.DIRS.left;
  L.step(g);
  assert.strictEqual(g.status, 'over');

  g = fresh();
  g.barriers = [{ x: 6, y: 10 }];
  L.step(g);
  assert.strictEqual(g.status, 'over');

  g = fresh();
  g.snake = [{ x: 5, y: 5 }, { x: 5, y: 6 }, { x: 6, y: 6 }, { x: 6, y: 5 }, { x: 6, y: 4 }];
  g.dir = L.DIRS.up;
  L.queueTurn(g, 'right');
  L.step(g);
  assert.strictEqual(g.status, 'over');
});

test('moving into the cell the tail vacates is safe', () => {
  const g = fresh();
  g.snake = [{ x: 5, y: 5 }, { x: 5, y: 6 }, { x: 6, y: 6 }, { x: 6, y: 5 }];
  g.dir = L.DIRS.up;
  L.queueTurn(g, 'right');
  L.step(g);
  assert.strictEqual(g.status, 'start');
  assert.deepStrictEqual(g.snake[0], { x: 6, y: 5 });
});

test('winner: more food wins, equal is draw', () => {
  const g = fresh();
  assert.strictEqual(L.winner(g), 'draw');
  g.score = 2;
  assert.strictEqual(L.winner(g), 'user');
  g.cpuScore = 3;
  assert.strictEqual(L.winner(g), 'cpu');
});

const cpuSetup = (cpu, food) => {
  const g = fresh();
  g.snake = [{ x: 5, y: 15 }, { x: 4, y: 15 }, { x: 3, y: 15 }];
  g.cpu = cpu;
  g.food = food;
  return g;
};

test('cpu: deterministic, moves one cell toward food', () => {
  const run = () => {
    const g = cpuSetup([{ x: 14, y: 5 }, { x: 15, y: 5 }, { x: 16, y: 5 }], { x: 10, y: 5 });
    const path = [];
    for (let i = 0; i < 3; i++) { L.step(g); path.push(k(g.cpu[0])); }
    return path;
  };
  assert.deepStrictEqual(run(), run());
  assert.deepStrictEqual(run(), ['13,5', '12,5', '11,5']);
});

test('cpu: avoids wall, barrier and own body; routes around barrier', () => {
  const g = cpuSetup([{ x: 0, y: 1 }, { x: 0, y: 2 }, { x: 0, y: 3 }], { x: 5, y: 1 });
  g.barriers = [{ x: 1, y: 1 }];
  L.step(g);
  assert.strictEqual(g.status, 'start');
  assert.deepStrictEqual(g.cpu[0], { x: 0, y: 0 });
  for (let i = 0; i < 6 && g.status !== 'over'; i++) L.step(g);
  assert.ok(g.cpu.every((c) => c.x >= 0 && c.y >= 0));
});

test('cpu: falls back to a safe move when food unreachable', () => {
  const g = cpuSetup([{ x: 10, y: 10 }, { x: 11, y: 10 }, { x: 12, y: 10 }], { x: 10, y: 8 });
  g.barriers = [{ x: 9, y: 8 }, { x: 11, y: 8 }, { x: 10, y: 7 }, { x: 10, y: 9 }, { x: 9, y: 9 }, { x: 11, y: 9 }];
  assert.deepStrictEqual(L.cpuMove(g), { x: 10, y: 11 });
});

test('cpu eats: score and length +1, new food on empty cell', () => {
  const g = cpuSetup([{ x: 14, y: 5 }, { x: 15, y: 5 }, { x: 16, y: 5 }], { x: 13, y: 5 });
  L.step(g);
  assert.strictEqual(g.cpuScore, 1);
  assert.strictEqual(g.cpu.length, 4);
  assert.strictEqual(g.score, 0);
  const occ = [...g.snake, ...g.cpu, ...g.barriers].map(k);
  assert.ok(!occ.includes(k(g.food)));
});

test('collision: head-on ends game, marks hit, no score', () => {
  const g = fresh();
  g.snake = [{ x: 5, y: 10 }, { x: 4, y: 10 }, { x: 3, y: 10 }];
  g.cpu = [{ x: 7, y: 10 }, { x: 8, y: 10 }, { x: 9, y: 10 }];
  g.food = { x: 6, y: 10 };
  L.step(g);
  assert.strictEqual(g.status, 'over');
  assert.strictEqual(g.reason, 'collision');
  assert.deepStrictEqual(g.hit, [{ x: 6, y: 10 }]);
  assert.strictEqual(g.score, 0);
  assert.strictEqual(g.cpuScore, 0);
  assert.strictEqual(g.snake.length, 3);
  assert.strictEqual(g.cpu.length, 3);
});

test('collision: user head into cpu body', () => {
  const g = fresh();
  g.snake = [{ x: 5, y: 10 }, { x: 4, y: 10 }, { x: 3, y: 10 }];
  g.cpu = [{ x: 6, y: 8 }, { x: 6, y: 9 }, { x: 6, y: 10 }, { x: 6, y: 11 }];
  g.food = { x: 6, y: 5 };
  L.step(g);
  assert.strictEqual(g.reason, 'collision');
  assert.deepStrictEqual(g.hit, [{ x: 6, y: 10 }]);
});

test('collision: both heads enter the same empty cell', () => {
  const g = fresh();
  g.snake = [{ x: 5, y: 10 }, { x: 4, y: 10 }, { x: 3, y: 10 }];
  g.dir = L.DIRS.up;
  g.cpu = [{ x: 6, y: 9 }, { x: 7, y: 9 }, { x: 8, y: 9 }];
  g.food = { x: 0, y: 9 };
  L.step(g);
  assert.strictEqual(g.reason, 'collision');
  assert.deepStrictEqual(g.hit, [{ x: 5, y: 9 }]);
});

test('same-tick food: collision, scores unchanged', () => {
  const g = fresh();
  g.snake = [{ x: 5, y: 10 }, { x: 4, y: 10 }, { x: 3, y: 10 }];
  g.cpu = [{ x: 7, y: 10 }, { x: 8, y: 10 }, { x: 9, y: 10 }];
  g.food = { x: 6, y: 10 };
  L.step(g);
  assert.strictEqual(g.reason, 'collision');
  assert.strictEqual(g.score + g.cpuScore, 0);
});

test('cpu stuck: game over with reason stuck', () => {
  const g = fresh();
  g.cpu = [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 2 }];
  g.barriers = [{ x: 1, y: 0 }];
  g.food = { x: 10, y: 10 };
  L.step(g);
  // (0,1) is own body; tail (0,2) vacates but is not adjacent, so no neighbour is free
  assert.strictEqual(g.status, 'over');
  assert.strictEqual(g.reason, 'stuck');
});

test('INV-2: seeded full games keep one object per cell except hit cells', () => {
  for (let seed = 1; seed < 40; seed++) {
    const g = L.createGame(seeded(seed));
    g.status = 'playing';
    const turns = ['up', 'right', 'down', 'left'];
    for (let t = 0; t < 400 && g.status !== 'over'; t++) {
      if (t % 7 === 0) L.queueTurn(g, turns[(t / 7) % 4]);
      L.step(g);
      const cells = [...g.snake, ...g.cpu, ...g.barriers, g.food].filter(Boolean).map(k);
      const dup = cells.length - new Set(cells).size;
      if (g.reason === 'collision') assert.ok(dup <= g.hit.length * 2);
      else if (g.status !== 'over' || g.reason !== 'crash') assert.strictEqual(dup, 0);
    }
  }
});

test('REQ-14/18: pause freezes both snakes and ignores turns; resume continues from the frozen tick', () => {
  const g = fresh();
  g.status = 'playing';
  L.step(g);
  assert.ok(L.togglePause(g));
  assert.strictEqual(g.status, 'paused');
  const frozen = JSON.stringify([g.snake, g.cpu, g.score, g.cpuScore, g.queue]);
  L.step(g);
  assert.strictEqual(L.queueTurn(g, 'down'), false);
  assert.strictEqual(JSON.stringify([g.snake, g.cpu, g.score, g.cpuScore, g.queue]), frozen);
  assert.ok(L.togglePause(g));
  assert.strictEqual(g.status, 'playing');
  const head = g.snake[0];
  L.step(g);
  assert.strictEqual(g.snake[0].x, head.x + 1);
});

test('REQ-14: pause is ignored at start and game over', () => {
  const g = fresh();
  assert.strictEqual(L.togglePause(g), false);
  assert.strictEqual(g.status, 'start');
  g.status = 'over';
  assert.strictEqual(L.togglePause(g), false);
  assert.strictEqual(g.status, 'over');
});

test('REQ-15: a new game has start status, zero scores and its own barriers and food', () => {
  const a = L.createGame(seeded(1));
  a.status = 'over';
  a.score = 3;
  const b = L.createGame(seeded(2));
  assert.strictEqual(b.status, 'start');
  assert.strictEqual(b.score + b.cpuScore, 0);
  assert.strictEqual(b.barriers.length, 5);
  assert.notDeepStrictEqual(a.barriers, b.barriers);
});
