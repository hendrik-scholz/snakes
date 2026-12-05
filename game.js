(function () {
  const L = window.SnakesLogic;
  const TICK_MS = 140;
  const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
  const board = document.getElementById('b');
  const MESSAGES = { user: 'You win', cpu: 'CPU wins', draw: 'Draw' };
  let game, cells, timer;

  function build() {
    board.style.setProperty('--n', L.N);
    const frag = document.createDocumentFragment();
    cells = [];
    for (let i = 0; i < L.N * L.N; i++) {
      const d = document.createElement('div');
      d.className = 'cell';
      cells.push(d);
      frag.appendChild(d);
    }
    board.prepend(frag);
  }

  const pad = (n) => String(n).padStart(2, '0');
  const set = (sel, v) => document.querySelectorAll(sel).forEach((e) => (e.textContent = v));

  function render() {
    const cls = new Array(cells.length).fill('');
    const put = (c, k) => (cls[c.y * L.N + c.x] = k);
    game.barriers.forEach((c) => put(c, 'barrier'));
    if (game.food) put(game.food, 'food');
    game.snake.forEach((c, i) => put(c, i ? 'a-body' : 'a-head'));
    game.cpu.forEach((c, i) => put(c, i ? 'b-body' : 'b-head'));
    (game.hit || []).forEach((c) => put(c, 'hit'));
    cells.forEach((el, i) => (el.className = 'cell ' + cls[i]));
    set('[data-score-you]', pad(game.score));
    set('[data-score-cpu]', pad(game.cpuScore));
    set('[data-len-you]', game.snake.length);
    set('[data-len-cpu]', game.cpu.length);
    document.querySelector('[data-pause]').disabled = game.status !== 'playing' && game.status !== 'paused';
    document.body.dataset.state = game.status === 'playing' ? 'playing' : game.status;
    if (game.status === 'over') set('[data-headline]', game.reason === 'collision' ? 'Head-on collision' : 'Game over');
    if (game.status === 'over' && game.reason === 'collision') set('[data-sub]', 'Both snakes are out.');
    if (game.status === 'over') set('[data-winner]', MESSAGES[L.winner(game)]);
  }

  function tick() {
    L.step(game);
    if (game.status === 'over') {
      clearInterval(timer);
      timer = null;
    }
    render();
  }

  function togglePause() {
    if (!L.togglePause(game)) return;
    if (game.status === 'paused') {
      clearInterval(timer);
      timer = null;
    } else {
      timer = setInterval(tick, TICK_MS);
    }
    render();
  }

  function restart() {
    clearInterval(timer);
    timer = null;
    set('[data-sub]', '');
    set('[data-winner]', '');
    game = L.createGame();
    render();
  }

  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = String(e.key || '').toLowerCase();
    if (k === 'p' || k === 'r') {
      if (e.repeat) return;
      e.preventDefault();
      if (k === 'p') togglePause();
      else restart();
      return;
    }
    const dir = KEYS[e.key];
    if (!dir) return;
    e.preventDefault();
    if (game.status === 'over' || game.status === 'paused') return;
    L.queueTurn(game, dir);
    if (game.status === 'start') {
      game.status = 'playing';
      timer = setInterval(tick, TICK_MS);
      render();
    }
  });

  document.querySelector('[data-pause]').addEventListener('click', togglePause);
  document.querySelector('[data-restart]').addEventListener('click', restart);

  build();
  game = L.createGame();
  render();
})();
