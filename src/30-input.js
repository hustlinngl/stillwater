/* ───────────── input ───────────── */
const K = Object.create(null),
  M = {
    x: innerWidth / 2,
    y: innerHeight / 2,
    wx: 0,
    wy: 0,
    r: false,
    touch: false,
    tt: 0,
    down: false,
    l: false,
    lt: 0,
  };
const DIRS = /^(Key[WASD]|Arrow(Up|Down|Left|Right))$/;
let buf = 0,
  bufMouse = true,
  bufTimed = false,
  dirT = 0,
  lastPress = -9; // mashing is not rhythm
// a press made as you come down, or just after, keeps the stone skipping
function wantDash(mouse, auto) {
  buf = 0.18;
  bufMouse = mouse;
  bufTimed = !auto && time - lastPress > 0.19 && (P.dash > 0.45 || (P.dash < 0 && P.land < 0.22));
  if (bufTimed && !pend) P.cool = Math.min(P.cool, 0.03); // rhythm carries you across open water, but not with cuts in hand
  if (!auto) lastPress = time;
}
function press() {
  // generic confirm
  initAudio();
  if (state === 'cut') {
    cutNext();
    return true;
  }
  if (state === 'title' || state === 'extras') return state === 'title' ? (begin(), true) : false;
  if (state === 'over') {
    if (overT > 1.7) reset();
    return true;
  }
  if (state === 'pause') {
    setPause(false);
    return true;
  }
  if (state === 'dawn') {
    if (overT > 1) {
      state = 'play';
      show('');
      offerBoons();
    }
    return true;
  }
  return false;
}
addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('button') && /^(Enter|Space|Tab)$/.test(e.code)) return;
  const c = e.code;
  if (/^(Space|Arrow|Tab)/.test(c)) e.preventDefault();
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (state === 'cut' && (c === 'Escape' || c === 'KeyX')) {
    cutSkip();
    return;
  }
  K[c] = true;
  if (c === 'Escape' && state === 'extras') {
    closeExtras();
    return;
  }
  if (c === 'KeyM') {
    toggleMute();
    return;
  }
  if ((c === 'KeyP' || c === 'Escape') && (state === 'play' || state === 'pause')) {
    setPause(state === 'play');
    return;
  }
  if (c === 'KeyR' && state === 'over') {
    press();
    return;
  }
  if (c === 'Enter' || c === 'Space') {
    if (press()) return;
  }
  if (roam) {
    if (c === 'Space' && state === 'play') wayPress();
    return;
  }
  if (c === 'Space' && state === 'play') wantDash(true);
  if (DIRS.test(c) && state === 'play' && dirT <= 0) dirT = 0.04; // a breath, so two keys make a diagonal
  if (c === 'KeyQ') stillness();
});
addEventListener('keyup', (e) => {
  K[e.code] = false;
  if (roam && e.code === 'Space') wayRelease();
});
addEventListener('pointermove', (e) => {
  M.x = e.clientX;
  M.y = e.clientY;
});
addEventListener('pointerdown', (e) => {
  if (e.target.closest('button,#extras,#lake,#way')) return;
  e.preventDefault();
  M.x = e.clientX;
  M.y = e.clientY;
  M.touch = e.pointerType === 'touch';
  const wasPlay = state === 'play';
  if (roam && wasPlay) return wayPress();
  if (e.button === 2) {
    if (state === 'play') M.r = true;
    return;
  }
  if (e.button !== 0) return;
  // menus answer to their buttons. a stray click must never start or restart a night
  if (state === 'cut' || state === 'pause') press();
  if (state !== 'play' || !wasPlay) return;
  if (M.touch) {
    M.down = true;
    M.tt = 0;
  } else {
    M.l = true;
    M.lt = 0;
    wantDash(true);
  }
});
addEventListener('pointerup', (e) => {
  if (roam) return wayRelease();
  if (e.pointerType === 'touch') {
    if (M.down && M.tt < 0.19 && state === 'play') {
      M.x = e.clientX;
      M.y = e.clientY;
      wantDash(true);
    }
    M.down = false;
  } else if (e.button === 2) M.r = false;
  else M.l = false;
});
addEventListener('pointercancel', () => {
  M.down = M.l = false;
  M.r = false;
});
addEventListener('contextmenu', (e) => e.preventDefault());
$('pauseBtn').addEventListener('click', () => {
  if (state === 'play') setPause(true);
});
$('sound').addEventListener('click', (e) => {
  toggleMute();
  e.currentTarget.blur();
});
$('music').addEventListener('click', (e) => {
  toggleMusic();
  e.currentTarget.blur();
});
$('moonBtn').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  stillness();
});
for (const b of document.querySelectorAll('[data-go]'))
  b.addEventListener('click', () => {
    b.blur();
    press();
  });
$('restart').addEventListener('click', (e) => {
  e.currentTarget.blur();
  if (ac) ac.resume();
  reset();
});
// gamepad: stick moves, A dashes, B or right trigger sheathes, Y is stillness, start pauses
const PAD = { x: 0, y: 0, hold: false, was: [] };
let padOK = !!navigator.getGamepads;
function pollPad() {
  if (!padOK) return;
  let p = null;
  try {
    p = [...navigator.getGamepads()].find((p) => p && p.connected);
  } catch (e) {
    padOK = false;
    return;
  }
  if (!p) {
    PAD.x = PAD.y = 0;
    PAD.hold = false;
    return;
  }
  const dead = (v) => (Math.abs(v) < 0.22 ? 0 : v),
    b = (i) => !!(p.buttons[i] && p.buttons[i].pressed),
    hit = (i) => b(i) && !PAD.was[i];
  PAD.x = dead(p.axes[0] || 0);
  PAD.y = dead(p.axes[1] || 0);
  PAD.hold = b(1) || b(7);
  if (roam && state === 'play') {
    // any of the four buttons is the button
    const one = b(0) || b(1) || b(2) || b(3);
    if (one !== PAD.one) one ? wayPress() : wayRelease();
    PAD.one = one;
    if (hit(9)) setPause(true);
    PAD.was = p.buttons.map((q) => q.pressed);
    return;
  }
  PAD.one = b(0) || b(1) || b(2) || b(3);
  if (hit(0) || hit(9)) {
    if (state === 'cut' && hit(9)) cutSkip();
    else if (state !== 'play') press();
    else if (hit(9)) setPause(true);
    else wantDash(false);
  }
  if (hit(3)) stillness();
  PAD.was = p.buttons.map((q) => q.pressed);
}
function dropKeys() {
  for (const k in K) K[k] = false;
  M.r = M.down = M.l = false;
  buf = dirT = 0;
}
addEventListener('blur', () => {
  dropKeys();
  if (state === 'play') setPause(true);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state === 'play') {
    dropKeys();
    setPause(true);
  }
});
function show(id) {
  for (const s of ['title', 'pause', 'over', 'dawn', 'extras', 'lake', 'way']) $(s).classList.toggle('on', s === id);
  $('pauseBtn').hidden = $('moonBtn').hidden = state !== 'play';
  if (roam) $('moonBtn').hidden = true; // one button is enough
  $('over').classList.toggle('roam', roam);
  $('skip').hidden = state !== 'cut';
}
function setPause(on) {
  if (on && roam)
    $('lights').innerHTML = [itemName(way.worn[0]), arms.tap, ...SKILLS.map((s, i) => found(i) && s.name + ' ' + lv[i])]
      .filter(Boolean)
      .map((t) => '<span>' + t + '</span>')
      .join('');
  else if (on) $('lights').innerHTML = BOONS.map((b, i) => (bn[i] ? '<span>' + b[0] + ' ' + (ROMAN[bn[i]] || bn[i]) + '</span>' : '')).join('');
  state = on ? 'pause' : 'play';
  show(on ? 'pause' : '');
  if (ac) {
    on ? ac.suspend() : ac.resume();
  }
  if (!on) dropKeys();
}
