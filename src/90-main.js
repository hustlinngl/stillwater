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
];
function begin() {
  if (state !== 'title') return;
  reset();
}
function openExtras() {
  state = 'extras';
  $('reel').innerHTML = ORDER.map(
    (k) => `<button type="button" data-scene="${k}" class="${seen[k] ? '' : 'new'}">${SCENES[k].name}</button>`,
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
  show('title');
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
  if (check) reset(check);
};
$('fromAct').addEventListener('click', fromAct);
$('resumeAct').addEventListener('click', fromAct);
if (check) {
  $('resumeAct').hidden = false;
  $('resumeAct').textContent = 'Continue from Act ' + ROMAN[Math.ceil(check.wave / 5)];
}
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
