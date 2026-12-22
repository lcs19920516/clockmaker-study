// The puzzle chain. Every clue sits in plain sight; each lock rewards
// understanding the room, not trying everything:
//  rug -> brass key -> desk drawer -> note ("twenty-five past seven")
//  clock dial 7:25 -> silver key (door lock 2)
//  painting birds red/blue/gold/green -> singing shelf -> keypad code note
//  window stars 7-2-5 + shelf code -> safe keypad -> glass fuse
//  fuse + screwdriver vent -> power the door keypad, enter 725 (lock 1)
//  door dial: set to the birds' order numbers 1-2-3-4 colours (lock 3)

const ui = {}; // filled by main.js: msg, toast, card, refresh, win
const $$ = (id) => document.getElementById(id);
function progress() { state.lastProgressAt = Date.now(); }

function objective() {
  if (!state.rugLifted) return '🔎 Something in this room is hiding in plain sight…';
  if (!state.drawerOpen) return '🗝️ A brass key. What does it open?';
  if (!state.clockSolved) return '🕰️ “She left at twenty-five past seven.” The clock is listening.';
  if (!state.booksSolved) return '🐦 Four birds sing in order. The shelf is listening too.';
  if (!state.safeOpen) return '🔢 Stars say 7-2-5. The safe wants a code.';
  if (!state.ventOpen) return '🔋 A glass fuse, and a vent held by screws…';
  if (!state.locks[0]) return '⌨️ Power hums in the door keypad. The stars remember: 7-2-5.';
  if (!state.locks[1]) return '🔑 Turn the silver key in the door.';
  if (!state.locks[2]) return '🎛️ One dial left: the birds’ colours, in singing order.';
  return '🚪 Push the door!';
}

function hint() {
  state.hintsUsed++;
  const hints = [
    !state.rugLifted && 'Rugs hide things. Click the rug’s corner.',
    state.rugLifted && !state.drawerOpen && 'Select the brass key, then click the desk drawer.',
    state.drawerOpen && !state.clockSolved && 'Click the clock and set its hands to 7:25.',
    state.clockSolved && !state.booksSolved && 'Painting birds: red, blue, gold, green. Click the books in that order.',
    state.booksSolved && !state.safeOpen && 'Safe code is the window stars: 7-2-5, then the shelf’s last digit.',
    state.safeOpen && !state.ventOpen && 'Select the screwdriver, click the cat statue’s vent… look low, by the plant.',
    state.ventOpen && !state.locks[0] && 'Click the door: keypad code 7-2-5.',
    state.locks[0] && !state.locks[1] && 'Select the silver key, click the door.',
    state.locks[1] && !state.locks[2] && 'Click the door dial: red, blue, gold, green.',
  ].filter(Boolean);
  ui.msg('💡 ' + (hints[0] || 'Push the door — you are free!'));
  sfx.click();
}

function openLock(i, label) {
  if (state.locks[i]) return;
  state.locks[i] = true; progress(); sfx.unlock();
  ui.toast(`🔓 Lock ${i + 1} open — ${label} (${locksOpen()}/3)`);
  ui.refresh();
  if (locksOpen() === 3) setTimeout(() => ui.win(), 700);
}

function examine(what) {
  const sel = state.selected;
  switch (what) {
    case 'rug':
      if (!state.rugLifted) {
        state.rugLifted = true; progress(); sfx.pickup(); give('brassKey');
        $$('rugKey').setAttribute('opacity', '1');
        ui.toast('🗝️ Under the rug: a brass key!');
        ui.msg('A brass key, hidden where every guest would step. Added to inventory.');
      } else ui.msg('Just dust and a rug-shaped secret, already told.');
      break;
    case 'desk':
      if (!state.drawerOpen) {
        if (sel === 'brassKey' || has('brassKey')) {
          state.drawerOpen = true; progress(); sfx.unlock(); give('screwdriver'); give('note');
          $$('drawerState').textContent = '🔓 drawer';
          ui.toast('✉️ Drawer open: screwdriver + a note');
          ui.card('✉️ Mara’s note', '“If you are reading this, the study has locked itself again — it does that when it misses me.<br><br>She left at <b>twenty-five past seven</b>, and the clock has not forgiven her. Set it right and it will give up what it guards.<br><br>— Mara”<br><br>🪛 You also take the <b>screwdriver</b>.');
        } else { sfx.denied(); ui.msg('The desk drawer is locked. A small brass lock, waiting for a small brass key.'); }
      } else ui.msg('Cold coffee, account books, and a letter that begins “dear Mara…” and stops.');
      break;
    case 'clock': clockCard(); break;
    case 'painting':
      ui.card('🖼️ Four Birds', 'Four round birds on a branch, numbered in the order they sing:<br><br><span style="font-size:26px">🔴 1 &nbsp; 🔵 2 &nbsp; 🟡 3 &nbsp; 🟢 4</span><br><br><i>“Four birds, in the order they sing.”</i> Somewhere in this room, something else is coloured the same way…');
      break;
    case 'window':
      ui.card('🌙 The Window', 'Moonlight, and three bright stars the clockmaker has inked onto the glass, top to bottom:<br><br><span style="font-size:34px;color:#ffe9a8">✦ 7 &nbsp; ✦ 2 &nbsp; ✦ 5</span><br><br>A clue hidden in plain sight, for whoever looks up.');
      break;
    case 'books': booksCard(); break;
    case 'safe': safeCard(); break;
    case 'plant':
      if (!state.ventOpen) {
        if (sel === 'screwdriver' || has('screwdriver')) {
          if (!has('fuse')) { sfx.denied(); ui.msg('Behind the plant: a screwed vent cover, and inside it an empty fuse socket. You need a fuse first.'); break; }
          state.ventOpen = true; progress(); sfx.unlock();
          ui.toast('⚡ Fuse seated — the door keypad lights up!');
          ui.msg('Screwdriver, vent, glass fuse: the door keypad wakes with a soft blue glow.');
        } else ui.msg('A fern, thriving. Behind it, a vent cover held by four screws.');
      } else ui.msg('The fern hums faintly with borrowed electricity.');
      break;
    case 'cat':
      ui.msg(state.ventOpen ? 'The cat approves of your electrical work.' : 'A black cat statue. Its eyes follow you. It knows where the vent is.');
      sfx.click(); break;
    case 'door': doorCard(); break;
  }
  ui.refresh();
}

function clockCard() {
  let hour = 12, min = 0;
  const render = () => {
    $$('hourHand').setAttribute('transform', `rotate(${(hour % 12) * 30 + min / 2} 650 128)`);
    $$('minHand').setAttribute('transform', `rotate(${min * 6} 650 128)`);
    const d = $$('clockDisplay'); if (d) d.textContent = `${hour}:${String(min).padStart(2, '0')}`;
  };
  ui.card('🕰️ The Grandfather Clock', `
    <p>The pendulum swings, but the hands are frozen. Set them to the time in Mara’s note.</p>
    <div class="display" id="clockDisplay">12:00</div>
    <div class="dialRow"><button id="hMinus">− hour</button><button id="hPlus">hour +</button>
    <button id="mMinus">− 5 min</button><button id="mPlus">5 min +</button></div>
    <button id="clockTry" style="font-size:19px;padding:10px 26px">⏰ Set the clock</button>`);
  const bind = (id, fn) => $(id).onclick = () => { fn(); sfx.tick(); render(); };
  bind('hPlus', () => hour = hour % 12 + 1); bind('hMinus', () => hour = (hour + 10) % 12 + 1);
  bind('mPlus', () => min = (min + 5) % 60); bind('mMinus', () => min = (min + 55) % 60);
  render();
  $$('clockTry').onclick = () => {
    if (hour === 7 && min === 25) {
      if (!state.clockSolved) {
        state.clockSolved = true; progress(); sfx.unlock(); give('silverKey');
        ui.toast('🔑 The clock sighs open: a silver key!');
      }
      ui.card('🕰️ 7:25', 'Somewhere inside, a chime that has waited years finally rings. The little door at the clock’s base clicks open:<br><br><span style="font-size:30px">🔑</span> a <b>silver key</b>, still warm.');
    } else { sfx.denied(); ui.msg(`The clock considers ${hour}:${String(min).padStart(2, '0')} and disapproves. “Twenty-five past seven…”`); $$('card').classList.add('shake'); setTimeout(() => $$('card').classList.remove('shake'), 400); }
    ui.refresh();
  };
}

const BOOK_ORDER = ['red', 'blue', 'gold', 'green'];
function booksCard() {
  let seq = [];
  const colors = { red: '#d64541', blue: '#3f7fbf', gold: '#e8b93e', green: '#4da564', purple: '#7d5ba6', teal: '#2a9d8f' };
  ui.card('📚 The Singing Shelf', `<p>Coloured spines, humming faintly. Press them in the order the birds sing.</p>
    <div>${Object.entries(colors).map(([n, c]) => `<button class="bookBtn" data-book="${n}" style="background:${c}">${n}</button>`).join('')}</div>
    <p id="bookSeq" style="font-size:22px;min-height:30px">♪ …</p>`);
  document.querySelectorAll('[data-book]').forEach(b => b.onclick = () => {
    sfx.tick(); seq.push(b.dataset.book);
    $$('bookSeq').textContent = '♪ ' + seq.join(' → ');
    if (seq.join() === BOOK_ORDER.join()) {
      if (!state.booksSolved) { state.booksSolved = true; progress(); sfx.unlock(); }
      ui.card('📚 A Panel Slides Open', 'The shelf exhales and a panel swings wide. Scratched inside, in Mara’s hand:<br><br><span style="font-size:26px">“The safe remembers the stars —<br>and ends with the number of locks on my door.”</span><br><br>Stars: <b>7-2-5</b>. Locks on the door: <b>3</b>.');
      ui.refresh();
    } else if (seq.length >= 4) { sfx.denied(); seq = []; $$('bookSeq').textContent = '♪ …the shelf forgets. Try the birds’ order.'; }
  });
}

function keypadCard(title, intro, code, onOk) {
  let entered = '';
  ui.card(title, `<p>${intro}</p><div class="display" id="kpDisplay">····</div>
    <div class="keypad">${[1,2,3,4,5,6,7,8,9,'⌫',0,'⏎'].map(k => `<button data-k="${k}">${k}</button>`).join('')}</div>`);
  document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
    const k = b.dataset.k; sfx.tick();
    if (k === '⌫') entered = entered.slice(0, -1);
    else if (k === '⏎') {
      if (entered === code) onOk();
      else { sfx.denied(); entered = ''; $$('card').classList.add('shake'); setTimeout(() => $$('card').classList.remove('shake'), 400); }
    } else if (entered.length < code.length) entered += k;
    const d = $$('kpDisplay'); if (d) d.textContent = entered.padEnd(code.length, '·');
  });
}

function safeCard() {
  if (state.safeOpen) { ui.msg('The safe stands open and empty. The fuse is yours.'); return; }
  keypadCard('🔐 The Safe', 'A four-digit keypad. <i>The safe remembers the stars, and ends with the number of locks on the door.</i>', '7253', () => {
    state.safeOpen = true; progress(); sfx.unlock(); give('fuse');
    $$('safeState').textContent = '🔓 safe';
    ui.toast('🔋 Inside the safe: a glass fuse!');
    ui.card('🔓 Safe Open', 'On a bed of velvet, one <b>glass fuse</b> 🔋 — exactly the shape of the empty socket behind the fern.');
    ui.refresh();
  });
}

function doorCard() {
  const [a, b, c] = state.locks;
  ui.card('🚪 The Door — Three Locks', `
    <p style="font-size:21px;line-height:2">
    ${a ? '🔓' : '🔒'} <b>Lock 1 — keypad</b> ${state.ventOpen ? '(powered, glowing blue)' : '(dark — no power)'}<br>
    ${b ? '🔓' : '🔒'} <b>Lock 2 — silver keyhole</b><br>
    ${c ? '🔓' : '🔒'} <b>Lock 3 — colour dial</b></p>
    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
      <button id="doorKeypad" ${a ? 'disabled' : ''}>⌨️ Keypad</button>
      <button id="doorKey" ${b ? 'disabled' : ''}>🔑 Use silver key</button>
      <button id="doorDial" ${c ? 'disabled' : ''}>🎛️ Colour dial</button>
    </div>`);
  $$('doorKeypad').onclick = () => {
    if (!state.ventOpen) { sfx.denied(); ui.msg('The keypad is dark. Something must power it — a fuse, perhaps, behind the fern.'); ui.closeCard(); return; }
    keypadCard('⌨️ Door Keypad', 'Three digits. The stars remember.', '725', () => { ui.closeCard(); openLock(0, 'the stars were right'); });
  };
  $$('doorKey').onclick = () => {
    if (has('silverKey')) { ui.closeCard(); openLock(1, 'the silver key turns'); }
    else { sfx.denied(); ui.msg('A silver keyhole. You have no silver key — yet. The clock guards something…'); ui.closeCard(); }
  };
  $$('doorDial').onclick = () => {
    let seq = [];
    const colors = { red: '#d64541', blue: '#3f7fbf', gold: '#e8b93e', green: '#4da564' };
    ui.card('🎛️ The Colour Dial', `<p>Four coloured studs. Turn them in the order the birds sing.</p>
      <div>${Object.entries(colors).map(([n, col]) => `<button class="bookBtn" data-dial="${n}" style="background:${col}">${n}</button>`).join('')}</div>
      <p id="dialSeq" style="font-size:22px;min-height:30px">🎛️ …</p>`);
    document.querySelectorAll('[data-dial]').forEach(btn => btn.onclick = () => {
      sfx.tick(); seq.push(btn.dataset.dial);
      $$('dialSeq').textContent = '🎛️ ' + seq.join(' → ');
      if (seq.join() === BOOK_ORDER.join()) { ui.closeCard(); openLock(2, 'the birds sing you out'); }
      else if (seq.length >= 4) { sfx.denied(); seq = []; $$('dialSeq').textContent = '🎛️ …the dial resets.'; }
    });
  };
}
