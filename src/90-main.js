/* ───────────── menus ───────────── */
function begin() {
  roam = false;
  palTo(0, 0.6); // night falls quickly, even after the last morning
  reset();
}
const REEL = [
  ['The night', ['opening', 'ferryIn', 'ferryOut', 'tideIn', 'tideOut', 'emperorIn', 'emperorOut', 'ending', 'last', 'wander']],
  ['The people', ['ronin', 'archer', 'oni', 'monk', 'warden']],
];
function openExtras() {
  state = 'extras';
  $('reel').innerHTML = REEL.map(
    ([title, ids]) =>
      `<h3>${title}</h3>` +
      ids
        .filter((k) => (k !== 'last' || prog.done) && (k !== 'wander' || seen.wander))
        .map((k) => `<button type="button" data-scene="${k}">${SCENES[k].name}</button>`)
        .join(''),
  ).join('');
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
/* the story: how many are across, which night, and what you take with you */
function openLake() {
  state = 'extras';
  drawLake();
  show('lake');
}
let lampsOn = false;
function drawLake() {
  const n = prog.across,
    lit = LATE.filter((q) => n >= q).length,
    pick = (on, open, act, title) => `<button type="button" class="${open ? '' : 'shut'}" ${open ? act : 'disabled'} aria-pressed="${on}">${title}</button>`;
  $('lCount').textContent = n + ' of ' + SOULS;
  $('lSub').textContent = prog.done ? 'All of them are across' : lastOne() ? MISSING : 'carried across';
  if (!$('souls').childElementCount) $('souls').innerHTML = '<i></i>'.repeat(SOULS);
  [...$('souls').children].forEach((d, i) => (d.className = i < n ? 'on' : ''));
  $('nights').innerHTML = NIGHTS.map((d, i) => pick(prog.night === i + 1, i < prog.open, `data-night="${i + 1}" aria-label="Night ${i + 1}"`, ROMAN[i + 1])).join('');
  $('nightSays').textContent =
    NIGHTS[prog.night - 1] + (prog.open < NIGHTS.length && prog.night === prog.open ? '. Win it to open night ' + ROMAN[prog.open + 1] : '');
  const any = prog.kept.some(Boolean);
  $('kept').innerHTML = KEPT.map((k, i) => pick(prog.carry === i, prog.kept[i], `data-carry="${i}"`, k[0])).join('');
  $('keptSays').textContent = prog.carry >= 0 ? KEPT[prog.carry][1] : any ? 'Nothing tonight' : 'Each boss leaves one behind';
  const next = LATE.find((q) => q > n);
  $('lampsOpen').innerHTML = `<b>${lit} of ${LATE.length} new lanterns</b><span>${lit ? (lampsOn ? 'Hide' : 'Show') : 'The first at ' + LATE[0] + ' across'}</span>`;
  $('lampsOpen').setAttribute('aria-expanded', lampsOn && lit > 0);
  $('lamps').hidden = !(lampsOn && lit);
  $('lamps').innerHTML =
    LATE.map((q, i) => (n >= q ? `<div><b>${BOONS[FIRST_LATE + i][0]}</b><br><span class="soft">${BOONS[FIRST_LATE + i][1]}</span></div>` : '')).join('') +
    (next ? `<div class="soft">The next at ${next} across</div>` : '');
  $('begin').textContent = 'Begin' + (prog.open > 1 ? ' night ' + ROMAN[prog.night] : '');
  $('begin').classList.toggle('go', !check);
  $('resumeAct').hidden = !check;
  if (check) $('resumeAct').textContent = 'Continue from Act ' + ROMAN[Math.ceil(check.wave / 5)];
}
$('lampsOpen').addEventListener('click', () => {
  lampsOn = !lampsOn;
  drawLake();
});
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
$('begin').addEventListener('click', begin);
// the very first time there is nothing to choose, so it simply begins
$('story').addEventListener('click', () => (prog.across || prog.open > 1 || check ? openLake() : begin()));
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
  $('storySub').textContent = prog.done
    ? 'All four hundred are across'
    : prog.across
      ? prog.across + ' of ' + SOULS + ' across' + (check ? ', Act ' + ROMAN[Math.ceil(check.wave / 5)] + ' is waiting' : '')
      : 'One night, three acts, four hundred people';
  $('wanderSub').textContent = way.across ? 'Level ' + level() + ', ' + valleyName(way.at) : 'One button, other valleys, things to find';
  drawLake();
}
$('skip').addEventListener('click', () => cutSkip());
const fromAct = (e) => {
  e.currentTarget.blur();
  initAudio();
  roam = false;
  if (check) reset(check);
};
$('fromAct').addEventListener('click', fromAct);
$('resumeAct').addEventListener('click', fromAct);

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
let night = false,
  sky = -1;
function step(raw) {
  const n = (cut ? cut.s.pal : act) === 1;
  if (n !== night) document.body.classList.toggle('night', (night = n));
  if (act !== sky) document.body.dataset.sky = sky = act;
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
