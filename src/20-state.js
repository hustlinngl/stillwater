/* ───────────── state & pools ───────────── */
// attack kinds: 0 lunge, 1 arrow, 2 slam, 3 ring
const TY = [
  {
    name: 'ronin',
    hp: 1,
    val: 100,
    sp: 128,
    r: 18,
    s: 1,
    keep: 125,
    range: 195,
    wind: 0.62,
    cd: 1.5,
    atk: 0,
    len: 215,
  },
  {
    name: 'archer',
    hp: 1,
    val: 150,
    sp: 112,
    r: 17,
    s: 1.02,
    keep: 430,
    range: 620,
    wind: 1.0,
    cd: 2.3,
    atk: 1,
    len: 700,
  },
  {
    name: 'brute',
    hp: 3,
    val: 350,
    sp: 78,
    r: 30,
    s: 1.45,
    keep: 85,
    range: 135,
    wind: 0.92,
    cd: 1.8,
    atk: 2,
    len: 140,
  },
  {
    name: 'bell',
    hp: 2,
    val: 250,
    sp: 84,
    r: 20,
    s: 1.1,
    keep: 300,
    range: 470,
    wind: 0.95,
    cd: 3.4,
    atk: 3,
    len: 500,
  },
  {
    name: 'ferry',
    hp: 12,
    val: 2500,
    sp: 104,
    r: 36,
    s: 2.05,
    keep: 150,
    range: 560,
    wind: 0.8,
    cd: 1.25,
    atk: 0,
    len: 370,
  },
  {
    name: 'warden',
    hp: 1,
    val: 300,
    sp: 92,
    r: 22,
    s: 1.15,
    keep: 95,
    range: 165,
    wind: 0.8,
    cd: 1.9,
    atk: 0,
    len: 190,
  },
];
const RISE = 0,
  MOVE = 1,
  WIND = 2,
  STRIKE = 3,
  REST = 4,
  DOOM = 5,
  UNDER = 6;
const E = pool(28, () => ({
  on: false,
  ty: 0,
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  hp: 1,
  cuts: 0,
  st: 0,
  t: 0,
  cd: 0,
  ax: 1,
  ay: 0,
  ph: 0,
  ang: 0,
  id: -1,
  atk: 0,
  wind: 1,
  hit: 0,
  orb: 1,
  sink: 0,
  trail: 0,
  heat: 0,
  struck: false,
  big: false, // carries something worth finding
  by: 1, // the skill that will have carried them
  s: 0,
  open: 0, // until when a guard is knocked aside
  uid: 0,
  m: null,
  g: 0,
}));
const AR = pool(24, () => ({ on: false, x: 0, y: 0, vx: 0, vy: 0, t: 0 }));
const RG = pool(14, () => ({ on: false, x: 0, y: 0, r: 0, max: 0, hit: false }));
const PT = pool(620, () => ({
  on: false,
  k: 0,
  x: 0,
  y: 0,
  z: 0,
  vx: 0,
  vy: 0,
  vz: 0,
  t: 0,
  m: 1,
  s: 1,
}));
let ptI = 0;
const CO = pool(28, () => ({ on: false, ty: 0, x: 0, y: 0, face: 1, ang: 0, t: 0, ph: 0 }));
let coI = 0;
const BR = pool(6, () => ({ on: false, x: 0, y: 0, r: 0, max: 0, id: 0, by: 1, gold: false })); // rings of your own, from the bell
const LN = pool(60, () => ({ on: false, x0: 0, y0: 0, x1: 0, y1: 0, t: 0, rel: -1, bad: false, gold: false }));
let lnI = 0;
const RP = pool(NR, () => ({ x: 0, y: 0, r: 0, w: 0 }));
let rpI = 0;
const GR = pool(6, () => ({ x: 0, y: 0, r: 0, t: 9 })); // golden rings
let grI = 0;
const TX = pool(16, () => ({ on: false, x: 0, y: 0, t: 0, m: 1, s: '', f: F28, c: TXT, dy: 0 }));
let txI = 0;
const EC = pool(24, () => ({ on: false, x0: 0, y0: 0, x1: 0, y1: 0, t: 0, ang: 0 }));
let ecI = 0;
const LAN = pool(3, () => ({ on: false, x: 0, y: 0, b: 0, t: 0, taken: false }));
// lanes that something will strike along: the Ferryman's wakes, the Emperor's spears
const HZ = pool(24, () => ({ on: false, x: 0, y: 0, a: 0, L: 0, w: 0, t: 0, wind: 1, hit: false, spear: false }));
const BOONS = [
  ['Long Reach', 'Leap 18% farther'],
  ['Quick Hand', 'Sheathe 18% faster'],
  ['Wide Edge', 'Blade 40% wider'],
  ['Echo', 'Leaps cut again'],
  ['Undertow', 'Kills cut those nearby'],
  ['Full Moon', 'Moon 25% larger'],
  ['Spare Lantern', 'One more life, healed'],
  ['Steady Hand', 'One free hit a wave'],
  ['Moonlit', 'Stillness fills faster'],
  ['Long Breath', 'Stillness lasts longer'],
  ['Twin Edge', 'First cut is doubled'],
  ['Slipstream', 'Dodges fill the moon'],
  // the later ones: they change how you play, and turn up as more people are carried across
  ['Featherweight', 'Held cuts weigh a third less'],
  ['Wide Return', 'Turning a blow cuts those nearby'],
  ['Firm Grip', 'Keep half your cuts when hit'],
  ['Returned Arrow', 'Arrows you cut fly back'],
  ['Open Water', 'Farther leaps, no stumble on a miss'],
  ['Second Bloom', 'Lotuses return sooner, fill the moon'],
  ['First Step', 'Untouchable just after a sheathe'],
  ['High Water', 'Six cuts held: leap a third farther'],
];
const BMAX = [4, 3, 3, 2, 2, 3, 3, 2, 3, 2, 1, 2, 2, 2, 1, 1, 1, 2, 1, 2];
const bn = new Uint8Array(BOONS.length);

const P = {
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  ax: 1,
  ay: 0,
  hp: 4,
  max: 4,
  inv: 0,
  cool: 0,
  heft: 0, // how long this landing takes to recover
  dash: -1,
  sx: 0,
  sy: 0,
  dx: 0,
  dy: 0,
  len: 0,
  hits: 0,
  sheath: 0,
  drawn: false,
  ward: 0,
  moon: 0,
  still: 0,
  stillMax: 1,
  z: 0,
  sq: 0,
  dur: 0.18,
  land: 9,
  flow: 0,
  lotus: 0, // seconds of Lotus Grace left
  gold: 0, // this leap is a Lotus Leap: 2 with its double cut unspent, 1 once spent
  bloom: false, // this leap has passed through a lotus
  spin: 0,
  arc: 30,
  step: 0,
  after: 0,
  dead: false,
  recoil: 0,
  flash: 0,
  blink: 0,
  p0: 0,
  graze: false,
  first: false, // the next leap is the first since a sheathe
  safe: false, // this leap cannot be touched
  by: 1, // the skill this leap belongs to
  rush: 0, // presses made too fast to have looked
  again: 0, // leaps still to come from the same press
  ex: 0,
  ey: 0,
  calm: false,
  line: LN[0],
};
const SF = pool(11, () => ({ x: 0, y: 0, z: 0 }));
const cam = { x: 0, y: 0, z: 1, sx: 0, sy: 0, vx: 0, vy: 0, tr: 0 };
const moon = { x: 0, y: 0, r: 205, a: 0 };
const det = {
  on: false,
  t: 0,
  i: 0,
  n: 0,
  gap: 0.06,
  kills: 0,
  turned: 0, // blows turned back by this sheathe
  cuts: 0,
  base: 0,
  mult: 1,
  moon: false,
  calm: false,
  cut: false,
  frame: false,
  fx: 0,
  fy: 0,
  fz: 1,
  lx: 0,
  ly: 0,
  la: 0,
  px: 0,
  py: 0,
};
const dl = new Array(28).fill(null);
const spawn = new Uint8Array(160);
let spN = 0,
  spI = 0,
  spT = 0;
let state = 'title',
  wave = 0,
  phase = 'fight',
  phT = 0,
  score = 0,
  shown = 0,
  best = 0,
  most = 0,
  dashId = 1,
  pend = 0,
  ready = 0,
  stake = 0,
  inMoon = false;
let stop = 0,
  slow = 1,
  time = 0,
  hurtFx = 0,
  banner = '',
  sub = '',
  banT = 9,
  banL = 2.1, // how long a banner stays
  overT = 0,
  tCut = false,
  tSh = false,
  boss = null,
  healN = 0;
// mood: hush drains sound, wind and water as cuts are held; ink is the film cut to black
let hudA = 0,
  hush = 0,
  ink = 0,
  omen = 0,
  waveS = 'Wave 1';
try {
  best = +localStorage.getItem('stillwater.best') || 0;
  muted = localStorage.getItem('stillwater.muted') === '1';
  musicOn = localStorage.getItem('stillwater.music') !== '0';
} catch (e) {}
audioPrefs();

// the open lotuses you can leap through: x, y. kept clear of the torii and the centre
const LOTUS = [
  [0, -210],
  [380, -310],
  [650, 0],
  [380, 310],
  [0, 210],
  [-380, 310],
  [-650, 0],
  [-380, -310],
].map(([x, y]) => ({ x0: x, y0: y, x, y, r: rnd(34, 40), a: rnd(0, TAU), dip: 0, cd: 0, open: 1 }));
function updPads(dt) {
  for (const p of LOTUS) {
    const tx = p.x0 + Math.sin(time * 0.3 + p.a) * 6,
      ty = p.y0 + Math.cos(time * 0.26 + p.a) * 4,
      k = damp(0.5, dt);
    p.dip = Math.max(0, p.dip - dt * 1.6);
    if (roam && !found(SK.lotus)) p.cd = 1;
    if (p.cd > 0) p.cd -= dt;
    if (p.open >= 0) p.open += ((p.cd > 0.35 ? 0 : 1) - p.open) * damp(p.cd > 0.35 ? 9 : 5, dt);
    p.x += (tx - p.x) * k;
    p.y += (ty - p.y) * k;
  }
}
