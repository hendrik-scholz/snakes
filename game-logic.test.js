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

test('start: status start, length 3, cpu still with score 0', () => {
  const g = L.createGame(seeded(1));
  assert.strictEqual(g.status, 'start');
  assert.strictEqual(g.snake.length, 3);
  assert.strictEqual(g.cpu.length, 3);
  assert.strictEqual(g.cpuScore, 0);
  L.step(g);
  assert.strictEqual(g.cpu[0].x, 14);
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
