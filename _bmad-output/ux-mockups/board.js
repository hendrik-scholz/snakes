// Shared mock data + renderer for the Snakes layout mockups (static, no real game logic).
const N = 20;
const BARRIERS = [[4,4],[9,3],[12,9],[15,14],[3,16]]; // exactly five one-cell blocks
const FOOD = [10,13];
const STATES = {
  start:   { a:[[5,10],[4,10],[3,10]],            b:[[14,5],[15,5],[16,5]],           msg:null },
  playing: { a:[[7,10],[6,10],[5,10],[4,10],[3,10]], b:[[13,6],[14,6],[15,6],[16,6]], msg:null },
  paused:  { a:[[7,10],[6,10],[5,10],[4,10],[3,10]], b:[[13,6],[14,6],[15,6],[16,6]], msg:'paused' },
  over:    { a:[[10,8],[9,8],[8,8],[7,8],[6,8]],  b:[[11,8],[12,8],[13,8],[14,8]],    msg:'over', hit:[[10,8],[11,8]] }
};
function renderBoard(el, name) {
  const s = STATES[name], cls = {};
  const put = (c, k) => cls[c[0]+','+c[1]] = k;
  BARRIERS.forEach(c => put(c,'barrier'));
  if (name !== 'over') put(FOOD,'food');
  s.a.forEach((c,i) => put(c, i ? 'a-body' : 'a-head'));
  s.b.forEach((c,i) => put(c, i ? 'b-body' : 'b-head'));
  (s.hit||[]).forEach(c => cls[c[0]+','+c[1]] += ' hit');
  el.style.setProperty('--n', N);
  el.querySelectorAll('.cell').forEach(c => c.remove());
  const frag = document.createDocumentFragment();
  for (let y=0;y<N;y++) for (let x=0;x<N;x++) {
    const d = document.createElement('div');
    d.className = 'cell ' + (cls[x+','+y]||'');
    frag.appendChild(d);
  }
  el.prepend(frag);
  document.body.dataset.state = name;
  document.querySelectorAll('[data-set]').forEach(b => b.setAttribute('aria-pressed', b.dataset.set===name));
  const sc = {start:[0,0], playing:[3,2], paused:[3,2], over:[3,2]}[name];
  document.querySelectorAll('[data-score-you]').forEach(e => e.textContent = String(sc[0]).padStart(2,'0'));
  document.querySelectorAll('[data-score-cpu]').forEach(e => e.textContent = String(sc[1]).padStart(2,'0'));
  document.querySelectorAll('[data-len-you]').forEach(e => e.textContent = s.a.length);
  document.querySelectorAll('[data-len-cpu]').forEach(e => e.textContent = s.b.length);
}
function initMock(board) {
  let cur = 'playing';
  const set = n => { cur = n; renderBoard(board, n); };
  document.querySelectorAll('[data-set]').forEach(b => b.onclick = () => set(b.dataset.set));
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (k==='p' && (cur==='playing'||cur==='paused')) set(cur==='playing'?'paused':'playing');
    if (k==='r') set('start');
    if (k.startsWith('arrow') && cur==='start') { e.preventDefault(); set('playing'); }
  });
  set(cur);
}
