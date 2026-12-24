/* ───────────── menus: where the camera stands, what the arrows do, and the settings ───────────── */
// how each page is composed. distance, height of the camera, and where the traveller stands on the screen
let page = 'title';
const POSED = {
  wide: { title: [640, 26, 0.62, 0.64], lake: [580, 26, 0.78, 0.63], extras: [620, 26, 0.79, 0.63], settings: [620, 26, 0.79, 0.63], way: [430, 34, 0.355, 0.6] },
  tall: { title: [1080, 30, 0.5, 0.55], lake: [1080, 30, 0.5, 0.2], extras: [1080, 30, 0.5, 0.2], settings: [1080, 30, 0.5, 0.2], way: [760, 36, 0.5, 0.255] },
};
const posed = () => {
  const high = H / DPR,
    short = high < 520,
    tall = H > W * 1.05,
    lean = Math.tan(15 * D2R);
  let [d, y, fx, fy] = POSED[tall ? 'tall' : 'wide'][page] || POSED.wide.title;
  if (tall && page === 'way') {
    // on a phone the traveller stands in the strip between the level and the tabs
    const strip = high < 700 ? 140 : 236;
    d = (54 * high) / (lean * strip);
    fy = (80 + strip / 2) / high;
  }
  const h = 2 * d * lean;
  return [d, y, 2 * (short && page === 'title' ? 0.7 : short && page === 'way' ? 0.3 : fx) - 1, 55 + (fy - 0.5) * h];
};

const shown_ = () => document.querySelector('.screen.on');
const first = (s) => s.querySelector('.go:not([hidden]),.mode') || s.querySelector('button:not([hidden])');
// arrows and the gamepad walk between buttons, by where they are on the screen
function steer(dx, dy) {
  const s = shown_();
  if (!s) return;
  document.body.classList.add('nav');
  const now = document.activeElement;
  if (!s.contains(now) || now.tagName !== 'BUTTON') return first(s) && first(s).focus();
  const a = now.getBoundingClientRect(),
    ax = a.left + a.width / 2,
    ay = a.top + a.height / 2;
  let best = 1e9,
    to = null;
  for (const b of s.querySelectorAll('button')) {
    const r = b.getBoundingClientRect();
    if (b === now || !r.width) continue;
    // measured from edge to edge, so a wide row is as near as it looks
    const x = clamp(ax, r.left, r.right) - ax,
      y = clamp(ay, r.top, r.bottom) - ay,
      along = dx ? x * dx : y * dy,
      off = Math.abs(dx ? r.top + r.height / 2 - ay : x),
      q = along + off * 2.2;
    if (along > 2 && q < best) {
      best = q;
      to = b;
    }
  }
  if (to) {
    to.focus();
    S.tick();
  }
}
addEventListener('pointermove', () => document.body.classList.remove('nav'));
document.addEventListener('click', (e) => {
  if (e.target.closest('.screen button')) {
    initAudio();
    S.tick();
  }
});
// after a screen appears its main button is ready. results wait a moment, so a hurried press does not skip them
let readyT = 0;
function readyScreen(id) {
  clearTimeout(readyT);
  const s = id && $(id);
  if (!s) return;
  const go = () => s.classList.contains('on') && !s.contains(document.activeElement) && first(s).focus({ preventScroll: true });
  readyT = setTimeout(go, id === 'over' || id === 'dawn' ? 900 : 30);
}

/* settings, the same ones wherever they are shown */
const SET = {
  sound: [() => !muted, toggleMute],
  music: [() => musicOn, toggleMusic],
  scenes: [
    () => cutsOn,
    () => {
      cutsOn = !cutsOn;
      try {
        localStorage.setItem('stillwater.scenes', cutsOn ? '1' : '0');
      } catch (e) {}
    },
  ],
  full: [
    () => !!document.fullscreenElement,
    () => {
      const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      if (p && p.catch) p.catch(() => {});
    },
  ],
};
function drawSet() {
  for (const b of document.querySelectorAll('[data-set]')) {
    const on = SET[b.dataset.set][0]();
    b.lastElementChild.textContent = on ? 'On' : 'Off';
    b.setAttribute('aria-pressed', on);
    if (b.dataset.set === 'full') b.hidden = !document.fullscreenEnabled;
  }
}
for (const b of document.querySelectorAll('[data-set]'))
  b.addEventListener('click', () => {
    SET[b.dataset.set][1]();
    drawSet();
  });
document.addEventListener('fullscreenchange', drawSet);
drawSet();
$('prefs').addEventListener('click', () => {
  state = 'extras';
  drawSet();
  drawWipes();
  show('settings');
});
for (const b of document.querySelectorAll('[data-back]')) b.addEventListener('click', () => closeExtras());

// erasing always asks twice
const WIPES = {
  wipe: [
    'the story',
    () => prog.across || prog.open > 1,
    () => {
      prog = FRESH();
      keep();
      check = null;
      try {
        localStorage.removeItem('stillwater.check');
      } catch (e) {}
    },
  ],
  wWipe: [
    'Wander',
    () => way.across,
    () => {
      way = NEWWAY();
      learn();
      try {
        localStorage.removeItem('stillwater.wander');
      } catch (e) {}
    },
  ],
};
function drawWipes(asked) {
  let any = false;
  for (const id in WIPES) {
    const [name, has] = WIPES[id];
    $(id).hidden = !has();
    any = any || !!has();
    $(id).textContent = asked === id ? 'Erase all of ' + name + '? Press again' : 'Erase ' + name;
    $(id).dataset.asked = asked === id ? 1 : '';
  }
  $('wipe').parentElement.hidden = $('wipe').parentElement.previousElementSibling.hidden = !any;
}
for (const id in WIPES)
  $(id).addEventListener('click', () => {
    if (!$(id).dataset.asked) return drawWipes(id);
    WIPES[id][2]();
    drawWipes();
  });
