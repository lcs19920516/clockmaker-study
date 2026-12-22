// Wiring: room decoration, inventory, timer, overlays, win screen.

const $ = (id) => document.getElementById(id);

// --- decorate the room: clock ticks + coloured books ---
(function decorate() {
  const ticks = $('clockTicks');
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, r1 = 42, r2 = 48;
    const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    l.setAttribute('x1', 650 + r1 * Math.sin(a)); l.setAttribute('y1', 128 - r1 * Math.cos(a));
    l.setAttribute('x2', 650 + r2 * Math.sin(a)); l.setAttribute('y2', 128 - r2 * Math.cos(a));
    ticks.appendChild(l);
  }
  const palette = ['#d64541', '#3f7fbf', '#e8b93e', '#4da564', '#7d5ba6', '#2a9d8f', '#b5651d', '#5a6b8a'];
  const rows = $('bookRows');
  [78, 178, 278].forEach((y, row) => {
    let x = 766;
    for (let i = 0; x < 940; i++) {
      const w = 16 + ((i * 7 + row * 3) % 12), h = 78 + ((i * 5 + row) % 14);
      const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      r.setAttribute('x', x); r.setAttribute('y', y + 90 - h); r.setAttribute('width', w); r.setAttribute('height', h);
      r.setAttribute('fill', palette[(i + row * 3) % palette.length]); r.setAttribute('stroke', '#00000055');
      rows.appendChild(r); x += w + 3;
    }
  });
})();

// --- UI helpers handed to puzzles.js ---
let toastTimer = null;
ui.msg = (t) => { $('message').textContent = t; };
ui.toast = (t) => {
  const el = $('toast'); el.textContent = t; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.hidden = true, 3400);
};
ui.card = (title, html) => { $('cardTitle').textContent = title; $('cardBody').innerHTML = html; $('overlay').hidden = false; };
ui.closeCard = () => { $('overlay').hidden = true; };
ui.refresh = refresh;
ui.win = () => {
  state.won = true; state.elapsed = Math.floor((Date.now() - state.startAt) / 1000);
  sfx.win();
  const best = Number(localStorage.getItem('clockmaker-best') || 0);
  if (!best || state.elapsed < best) localStorage.setItem('clockmaker-best', state.elapsed);
  $('winText').innerHTML = `All three locks open. You escaped Mara’s study in <b>${fmt(state.elapsed)}</b>` +
    ` with ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'}.` +
    `<br>Best escape: <b>${fmt(Math.min(best || state.elapsed, state.elapsed))}</b>. The cat pretends not to care. 🐈‍⬛`;
  $('winScreen').hidden = false;
};

function fmt(s) { return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
function refresh() {
  $('locksHud').textContent = state.locks.map(l => l ? '🔓' : '🔒').join('');
  state.locks.forEach((l, i) => { const el = $('lockIcon' + i); if (el) el.textContent = l ? '🔓' : '🔒'; });
  $('objective').textContent = objective();
  const box = $('invItems');
  box.innerHTML = state.inventory.length ? '' : '<span class="empty">empty — click the room to find things</span>';
  state.inventory.forEach(id => {
    const b = document.createElement('button');
    b.className = 'invItem' + (state.selected === id ? ' sel' : '');
    b.textContent = `${ITEMS[id].icon} ${ITEMS[id].name}`;
    b.onclick = () => { state.selected = state.selected === id ? null : id; sfx.click(); refresh(); };
    box.appendChild(b);
  });
}

// --- input ---
document.querySelectorAll('.hot').forEach(el =>
  el.addEventListener('click', () => { if (state.started && !state.won) examine(el.dataset.hot); }));
$('closeCard').onclick = () => ui.closeCard();
$('overlay').addEventListener('click', (e) => { if (e.target === $('overlay')) ui.closeCard(); });
$('hintBtn').onclick = () => { if (state.started) hint(); };
$('soundBtn').onclick = (e) => { e.target.textContent = toggleMute() ? '🔇' : '🔊'; };
function start() {
  resetState(); state.started = true; state.startAt = Date.now(); state.lastProgressAt = Date.now();
  $('startScreen').hidden = true; $('winScreen').hidden = true; ui.closeCard();
  $('drawerState').textContent = '🔒 drawer'; $('safeState').textContent = '🔒 safe';
  $('rugKey').setAttribute('opacity', '0');
  $('hourHand').removeAttribute('transform'); $('minHand').removeAttribute('transform');
  ui.msg('The door has three locks. The room is keeping its secrets in plain sight.');
  refresh(); sfx.click();
}
$('startBtn').onclick = start;
$('againBtn').onclick = start;
$('resetBtn').onclick = start;
setInterval(() => {
  if (state.started && !state.won) $('timer').textContent = '⏱ ' + fmt(Math.floor((Date.now() - state.startAt) / 1000));
}, 500);
refresh();
// exposed for screenshot scripting / play-testing
window.__game = { state, examine, start, locksOpen };
