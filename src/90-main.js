/* ───────────── menus ───────────── */
const ORDER = [
  'opening',
  'ronin',
  'archer',
  'oni',
  'monk',
  'ferryIn',
  'ferryOut',
  'warden',
  'tideIn',
  'tideOut',
  'emperorIn',
  'emperorOut',
  'ending',
  'last',
  'wander',
];
function begin() {
  if (state !== 'title') return;
  roam = false;
  palTo(0, 0.6); // night falls quickly, even after the last morning
  reset();
}
function openExtras() {
  state = 'extras';
  $('reel').innerHTML = ORDER.filter((k) => (k !== 'last' || prog.done) && (k !== 'wander' || seen.wander))
    .map((k) => `<button type="button" data-scene="${k}" class="${seen[k] ? '' : 'new'}">${SCENES[k].name}</button>`)
    .join('');
  show('extras');
}
$('reel').addEventListener('click', (e) => {
  const b = e.target.closest('[data-scene]');
  if (!b || state !== 'extras') return;
  initAudio();
  playScene(b.dataset.scene, openExtras, true);
});
$('scenes').addEventListener('click', () => {
  initAudio();
  openExtras();
});
function closeExtras() {
  state = 'title';
  roam = false;
  learn();
  refreshTitle();
  show('title');
}
/* the crossing: how many are across, and what you take with you */
function openLake() {
  state = 'extras';
  drawLake();
  show('lake');
}
let wipe = 0;
function drawLake() {
  const n = prog.across,
    pick = (on, act, title, sub) => `<button type="button" ${act} aria-pressed="${on}"><b>${title}</b><span>${sub}</span></button>`,
    blank = (title, sub) => `<div class="blank"><b>${title}</b><span>${sub}</span></div>`;
  $('lCount').textContent = n + ' of ' + SOULS;
  $('lSub').textContent = prog.done ? 'All of them are across.' : lastOne() ? MISSING : 'carried across';
  if (!$('souls').childElementCount) $('souls').innerHTML = '<i></i>'.repeat(SOULS);
  [...$('souls').children].forEach((d, i) => (d.className = i < n ? 'on' : ''));
  $('kept').innerHTML = KEPT.map((k, i) =>
    prog.kept[i] ? pick(prog.carry === i, `data-carry="${i}"`, 'The ' + k[0], k[1]) : blank('Not yet', BOSS[i] + ' has it'),
  ).join('');
  $('nights').innerHTML = NIGHTS.map((d, i) =>
    i < prog.open
      ? pick(prog.night === i + 1, `data-night="${i + 1}"`, 'Night ' + ROMAN[i + 1], d)
      : blank('Night ' + ROMAN[i + 1], 'Win night ' + ROMAN[i] + ' first'),
  ).join('');
  $('lamps').innerHTML = LATE.map((need, i) =>
    n >= need ? blank(...BOONS[FIRST_LATE + i]).replace('blank', 'have') : blank('Not yet', need + ' across'),
  ).join('');
  $('wipe').hidden = !n && prog.open === 1;
  $('wipe').textContent = 'Start over';
  wipe = 0;
}
$('lake').addEventListener('click', (e) => {
  const c = e.target.closest('[data-carry]'),
    n = e.target.closest('[data-night]');
  if (c) prog.carry = prog.carry === +c.dataset.carry ? -1 : +c.dataset.carry;
  else if (n) prog.night = +n.dataset.night;
  else return;
  const at = c ? `[data-carry="${c.dataset.carry}"]` : `[data-night="${n.dataset.night}"]`;
  keep();
  drawLake();
  $('lake').querySelector(at).focus();
});
$('wipe').addEventListener('click', () => {
  if (!wipe++) {
    $('wipe').textContent = 'Erase all the nights? Press again';
    return;
  }
  prog = FRESH();
  keep();
  check = null;
  try {
    localStorage.removeItem('stillwater.check');
  } catch (e) {}
  drawLake();
});
$('across').addEventListener('click', () => {
  initAudio();
  openLake();
});
$('lakeBack').addEventListener('click', closeExtras);
// leaving a night half way still keeps everyone you carried
function toTitle() {
  roam ? keepWay() : keep();
  news = [];
  clearPools();
  if (ac) ac.resume();
  bn.fill(0);
  det.on = P.dead = false;
  P.x = P.y = P.z = P.vx = P.vy = P.sheath = P.still = P.recoil = P.blink = P.flash = 0;
  P.dash = -1;
  P.drawn = false;
  boss = null;
  pend = overT = omen = hurtFx = ink = wave = 0;
  slice = -1;
  phase = 'fight';
  heroYaw = 2.7;
  SF.forEach((s, i) => ((s.x = i * 6), (s.y = i), (s.z = 80 - i * 2))); // the scarf, already in the wind
  veil = 1;
  closeExtras();
}
$('leave').addEventListener('click', toTitle);
$('oLeave').addEventListener('click', toTitle);
$('dLeave').addEventListener('click', toTitle);
function refreshTitle() {
  // once everyone is across, it is always morning here
  act = prog.done ? 3 : 0;
  wx = act;
  palTo(act, 1);
  $('begin').textContent = 'Begin' + (prog.night > 1 ? ' night ' + ROMAN[prog.night] : '');
  $('across').hidden = !prog.across;
  $('across').textContent = prog.across + ' of ' + SOULS + ' across';
  $('wander').textContent = 'Wander' + (way.across ? ', level ' + level() : '');
  $('resumeAct').hidden = !check;
  if (check) $('resumeAct').textContent = 'Continue from Act ' + ROMAN[Math.ceil(check.wave / 5)];
}
$('back').addEventListener('click', closeExtras);
$('skip').addEventListener('click', () => cutSkip());
const scenePref = () => ($('cuts').textContent = 'Scenes: ' + (cutsOn ? 'on' : 'off'));
$('cuts').addEventListener('click', () => {
  cutsOn = !cutsOn;
  scenePref();
  try {
    localStorage.setItem('stillwater.scenes', cutsOn ? '1' : '0');
  } catch (e) {}
});
const fromAct = (e) => {
  e.currentTarget.blur();
  initAudio();
  roam = false;
  if (check) reset(check);
};
$('fromAct').addEventListener('click', fromAct);
$('resumeAct').addEventListener('click', fromAct);
scenePref();

/* ───────────── main loop ───────────── */
const warm = [];
let last = 0,
  slowN = 0,
  calmN = 0,
  tried = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let raw = (now - last) / 1000;
  last = now;
  if (!(raw > 0)) raw = 1 / 60;
  // hold the frame rate by giving up resolution, and take it back once things have been smooth for a while
  if (state !== 'pause' && raw < 0.2 && !window.__still) {
    if (raw > 0.0225) {
      slowN++;
      calmN = 0;
    } else {
      slowN = Math.max(0, slowN - 0.5);
      calmN++;
    }
    if (slowN > 50 && glQ > 0.5) {
      if (tried) glTop = Math.max(0.5, glQ - 0.1); // it was too much last time as well: stop asking
      glQ = Math.max(0.5, glQ - 0.15);
      slowN = calmN = tried = 0;
      sizeGL();
    } else if (calmN > 600 && glQ < glTop - 0.01) {
      glQ = Math.min(glTop, glQ + 0.15);
      calmN = 0;
      tried = 1;
      sizeGL();
    }
  }
  raw = Math.min(raw, 1 / 30);
  step(raw);
}
let night = false;
function step(raw) {
  const n = (cut ? cut.s.pal : act) === 1;
  if (n !== night) document.body.classList.toggle('night', (night = n));
  pollPad();
  if (state === 'cut') {
    time += raw;
    cutUpdate(raw);
    if (state === 'cut') {
      cutDraw(raw);
      cutInk();
      music();
      return;
    }
  }
  if (state !== 'pause') update(raw);
  veil = Math.max(0, veil - raw * 1.6);
  drawWorld(state === 'pause' ? 0 : raw);
  hud();
  music();
}
if (R3) {
  R3.setClearColor('#d3dbdf', 1);
  buildWorld();
  refreshTitle();
  P.y = 0;
  moon.y = 0;
  for (let i = 0; i < SF.length; i++) {
    SF[i].x = i * 4;
    SF[i].z = 60;
  }
  resize();
  const go = () => {
    // build the whole cast behind the curtain, so nobody stutters on their first entrance
    for (const k of Object.keys(DEF)) {
      const a = borrow(k);
      a.pose({}, 1);
      a.place(0, -4000, 0, 0);
      a.done();
      actorsG.add(a.group);
      a.warm = 1;
      warm.push(a);
    }
    step(1 / 60);
    warm.forEach(giveBack);
    document.body.classList.add('ready');
    requestAnimationFrame((t) => {
      last = t;
      frame(t);
    });
  };
  const fonts = document.fonts
    ? Promise.all(['400', '500', '600'].map((w) => document.fonts.load(w + ' 20px "Hanken Grotesk"').catch(() => {})))
    : Promise.resolve();
  Promise.race([fonts, new Promise((r) => setTimeout(r, 1500))]).then(go);
}
