/* ───────────── Wander: the other valleys, with one button ─────────────
   Everyone you carry across teaches the skill you used. What you find changes what the button does.
   Nothing here is ever lost, and nothing here touches the four hundred. */
let roam = false;
const VALLEYS = [
  'Reedmouth',
  'Low Bridge',
  'Nine Wells',
  'Saltmill',
  'Crane Field',
  'Old Ferry',
  'Long Orchard',
  'Bell Hill',
  'Cold Harbour',
  'Red Gate',
  'Winter Market',
];
const SEA = VALLEYS.length + 1; // from here on it is open sea, and it does not end
const valleyName = (v) => VALLEYS[v - 1] || 'Open sea' + (v > SEA ? ' ' + (v - SEA + 1) : '');
const STEPS = 5; // four waves and whoever keeps the valley

/* skills. each has four passives, and the third always feeds another skill */
const SK = { leap: 0, blade: 1, lotus: 2, turn: 3, moon: 4 };
const CAP = 30;
const SKILLS = [
  {
    name: 'Leap',
    from: 1,
    how: 'Leap just as a blow lands, and cut someone on the way',
    pass: [
      [5, 'Sure Foot', 'A miss no longer slows you', 16],
      [10, 'First Step', 'Untouchable just after a sheathe', 18],
      [20, 'Slip Cut', 'Leap just as a blow lands and you cut twice', 'slip'],
      [30, 'Echo', 'Every cut is made again a moment later', 3],
    ],
  },
  {
    name: 'Blade',
    from: 1,
    how: 'Cut people in any other way',
    pass: [
      [5, 'Featherweight', 'Held cuts weigh a third less', 12],
      [10, 'Undertow', 'Those who fall cut those nearby', 4],
      [20, 'Patience', 'Holding five cuts, blows are easier to turn', 'wait'],
      [30, 'Twin Edge', 'The first cut is doubled', 10],
    ],
  },
  {
    name: 'Lotus',
    from: 2,
    how: 'Cut with the leap after a lotus',
    pass: [
      [5, 'Second Bloom', 'Lotuses return sooner', 17],
      [10, 'Seeds', 'Sheathing four cuts opens every lotus near you', 'seeds'],
      [20, 'Dry Feet', 'The leap after a lotus cannot be touched', 'dry'],
      [30, 'Full Bloom', 'The leap after a lotus cuts everyone twice', 'full'],
    ],
  },
  {
    name: 'Return',
    from: 3,
    how: 'Let the sword go home just as a blow lands',
    pass: [
      [5, 'Wide Return', 'Turning a blow cuts those nearby', 13],
      [10, 'Firm Grip', 'Keep half your cuts when hit', 14],
      [20, 'Bright Edge', 'Every blow turned fills the moon', 'bright'],
      [30, 'Given Back', 'Once a wave, turning a blow wins back a life', 'give'],
    ],
  },
  {
    name: 'Moon',
    from: 4,
    how: 'Cut while time is stopped',
    pass: [
      [5, 'Long Breath', 'Time stays stopped longer', 9],
      [10, 'Moonlight', 'People who fall in moonlight fill it faster', 'light'],
      [20, 'Night Garden', 'Stopping time opens every lotus', 'garden'],
      [30, 'Second Moon', 'People who fall in stopped time fill the moon', 'again'],
    ],
  },
];
// people it takes to go from this level to the next. most people fall to the plain blade, so it asks for more
const need = (i, l) => Math.round((2 + l * 0.6 + l * l * 0.07) * (i === SK.blade ? 1.7 : 1));
function levelOf(i, xp) {
  let l = 1;
  while (l < CAP && xp >= need(i, l)) xp -= need(i, l++);
  return [l, l < CAP ? xp / need(i, l) : 1];
}

/* what you can wear. a weapon is what the button does */
const DEPTH = [
  ['Drift', '#8b9aa3'],
  ['Shallow', '#4d8ea6'],
  ['Deep', '#3563a8'],
  ['Sunken', '#7a4fae'],
  ['Abyssal', '#c2851a'],
  ['Stillwater', '#14171c'],
];
const ARMS = [
  { name: 'Sword', tap: 'Leap through one person', icon: 'M4 20L20 4M6.5 13.5l4 4' },
  { name: 'Spear', tap: 'A long thrust through everyone in line', reach: 1.6, wide: 0.7, land: 0.05, icon: 'M3 21L15 9M15 9l1-5 5-1-1 5z' },
  { name: 'Great sword', tap: 'A short leap, then a full circle', reach: 0.85, circle: 138, land: 0.12, icon: 'M3 21l4-4M6 13l5 5M8.5 15.5L18 3h3v3L8.5 15.5' },
  { name: 'Twin blades', tap: 'Two leaps, one after the other', reach: 0.9, again: 1, light: 0.8, land: 0.12, icon: 'M3 18L15 3M9 21L21 6M4 13.5l3.5 3M10 16.5l3.5 3' },
  { name: 'Bow', tap: 'Step back and shoot through the line', shot: 760, wide: 0.6, light: 1.2, land: 0.2, icon: 'M5 4c9 0 15 6 15 15M5 4l15 15M3 21L19 5M14.5 5H19v4.5' },
  { name: 'Bell', tap: 'Leap and ring. The ring cuts what it touches', reach: 1, ring: 185, land: 0.2, icon: 'M12 3v2M6 17c1-3 1-12 6-12s5 9 6 12zM12 17v3' },
];
const WEAR = [
  { name: 'Hat', icon: 'M2 17C8 15 10 8 12 6c2 2 4 9 10 11-6 2-14 2-20 0z' },
  { name: 'Robe', icon: 'M9 3L4 6v8h3L6 21h12l-1-7h3V6l-5-3-3 5zM12 8v13' },
  { name: 'Charm', icon: 'M12 3v5M12 8a5 5 0 1 0 .01 0M12 18v4' },
];
const KINDS = ARMS.concat(WEAR);
const slotOf = (k) => (k < ARMS.length ? 0 : k - ARMS.length + 1);
// small gifts: what they add at their weakest and strongest
const GIFTS = [
  ['reach', 0.03, 0.14],
  ['draw', 0.03, 0.12],
  ['turn', 0.01, 0.05],
  ['moon', 0.08, 0.35],
  ['lotus', 0.08, 0.35],
  ['still', 0.2, 0.9],
  ['edge', 0.03, 0.14],
  ['luck', 0.05, 0.3],
  ['learn', 0.05, 0.25],
].concat(SKILLS.map((s, i) => ['sk' + i, 1, 3.4]));
const pc = (v) => Math.round(v * 100) + '%';
// things with a name of their own, only from far down. each one bends a rule
const NAMED = [
  [0, 'Last Word', 'Holding eight cuts, the sheathe cuts everyone near', 'word'],
  [0, 'Morning Mist', 'Every leap cuts again, a moment later', 'mist'],
  [1, 'Far Shore', 'The longest thrusts cut twice', 'far'],
  [1, 'Heron', 'Three people on one thrust fill the moon', 'heron'],
  [2, 'Millstone', 'The circle is half as wide again', 'mill'],
  [2, 'Whirlpool', 'The circle pulls everyone in', 'pull'],
  [3, 'Three Swallows', 'A third leap follows the second', 'third'],
  [3, 'Rain', 'Held cuts weigh nothing', 'rain'],
  [4, 'Nine Rivers', 'Three arrows instead of one', 'nine'],
  [4, 'Homing Goose', 'The arrow comes back the way it went', 'goose'],
  [5, 'Evening Bell', 'It rings twice', 'twice'],
  [5, 'Hush', 'The ring stops every blow being raised', 'hush'],
  [6, 'Wide Brim', 'The first blow of every wave slides off', 'brim'],
  [6, 'Moonrise', 'The moon is full when you enter a valley', 'rise'],
  [7, "Ferryman's Coat", 'Once a valley, the blow that would drown you does not', 'coat'],
  [7, 'Wet Silk', 'Winning back a life takes half as many', 'silk'],
  [8, 'Old Key', 'Whoever keeps the valley leaves two things', 'key'],
  [8, 'Glass Moon', 'Cuts made in stopped time are doubled', 'glass'],
];
/* whoever keeps a valley. moves: 0 lunge, 1 arrow, 2 slam, 3 ring, 4 spears, 5 chorus, 6 wake, 7 volley, 8 quake
   near, far: what they choose from. low: added once they are past half. gives: what they tend to leave */
const LORDS = [
  { name: 'Ferryman', kind: 'ferry', hp: 9, dive: 0.2, near: [0, 2, 2, 6], far: [6, 6, 0], low: [6], gives: [1, 7] },
  { name: 'Tide Caller', kind: 'tide', hp: 11, twin: 1, near: [3, 2, 0], far: [3, 5], low: [5], gives: [5, 6] },
  { name: 'Captain', kind: 'ronin', s: 1.7, hp: 12, chain: 0.62, near: [0, 0, 2], far: [0, 6], low: [7], gives: [3, 8] },
  { name: 'Long Eye', kind: 'archer', s: 1.6, hp: 11, keep: 400, near: [7, 0, 2], far: [7, 7, 1], low: [7], gives: [4, 6] },
  { name: 'Millstone', kind: 'oni', s: 1.6, hp: 16, near: [8, 2], far: [8, 0], low: [6], gives: [2, 7] },
  { name: 'Emperor', kind: 'emperor', hp: 15, chain: 0.62, near: [0, 0, 2, 4], far: [0, 4], low: [4], gives: [0, 8] },
  { name: 'Gatekeeper', kind: 'warden', s: 1.65, hp: 12, guard: 1, near: [0, 2, 0], far: [0, 7], low: [8], gives: [3, 7] },
  { name: 'Bell Father', kind: 'monk', s: 1.65, hp: 14, twin: 1, near: [3, 8], far: [5, 3], low: [5, 8], gives: [5, 8] },
  { name: 'Harbour Master', kind: 'ferry', s: 1.7, hp: 16, dive: 0.3, chain: 0.4, near: [0, 8, 6], far: [6, 7], low: [6], gives: [1, 2] },
  { name: 'Regent', kind: 'emperor', s: 1.6, hp: 17, chain: 0.7, near: [0, 4, 8], far: [4, 7, 0], low: [4, 6], gives: [0, 4] },
  { name: 'Winter Bride', kind: 'tide', s: 1.6, hp: 17, twin: 1, near: [3, 4, 2], far: [5, 4], low: [5, 4], gives: [5, 6] },
  { name: 'One Below', kind: 'emperor', s: 1.75, hp: 20, dive: 0.16, chain: 0.6, near: [0, 8, 4, 2], far: [4, 7, 6], low: [5, 4], gives: [0, 1, 2, 3, 4, 5] },
];
const lordOf = (v) => LORDS[v <= SEA ? v - 1 : (v * 7) % LORDS.length];
// who you meet, by valley. weights for swordsman, archer, brute, bell monk, warden
const WHO = [0, 1, 2, 3, 5],
  CROWD = [
    [1],
    [3, 2],
    [3, 1, 2],
    [3, 0, 1, 2],
    [2, 1, 0, 0, 2],
    [2, 4, 1],
    [6, 0, 0, 1],
    [2, 0, 0, 4, 1],
    [2, 1, 4],
    [1, 2, 0, 0, 4],
    [3, 2, 2, 2, 2],
  ];
const COST = [1, 1.5, 3, 2.5, 0, 2];
const MEET = { 2: [1, 'Archers', 'They shoot in straight lines'], 3: [2, 'Brutes', 'They take three cuts'], 4: [3, 'Bell monks', 'Leap as their ring reaches you'], 5: [5, 'Wardens', 'Closed in front. The first blow opens the door'] };

/* ── what is kept ── */
const BAG = 40;
const plain = (k, l) => ({ k, d: 0, l, a: [], u: -1, n: 0 });
const NEWWAY = () => ({ across: 0, xp: [0, 0, 0, 0, 0], far: 1, at: 1, worn: [plain(0, 1), null, null, null], bag: [], finds: [], tide: 0, beat: [], drawn: 0 });
let way = NEWWAY();
function mend(it) {
  // one saved thing, or null if it makes no sense
  if (!it || typeof it !== 'object') return null;
  const n = (v, a, b, d) => (Number.isFinite(v) ? clamp(Math.floor(v), a, b) : d),
    k = n(it.k, 0, KINDS.length - 1, -1);
  if (k < 0) return null;
  const u = n(it.u, -1, NAMED.length - 1, -1);
  return {
    k,
    d: n(it.d, 0, 5, 0),
    l: n(it.l, 1, 999, 1),
    a: (Array.isArray(it.a) ? it.a : []).filter((g) => Array.isArray(g) && GIFTS[g[0]] && Number.isFinite(g[1])).slice(0, 4).map((g) => [g[0], clamp(g[1], 0, 1)]),
    u: u >= 0 && NAMED[u][0] === k ? u : -1,
    n: n(it.n, 0, 1e6, 0),
  };
}
try {
  const p = JSON.parse(localStorage.getItem('stillwater.wander') || 'null');
  if (p && typeof p === 'object') {
    const n = (v, a, b, d) => (Number.isFinite(v) ? clamp(v, a, b) : d),
      list = (v) => (Array.isArray(v) ? v : []);
    way.across = Math.floor(n(p.across, 0, 1e7, 0));
    way.xp = way.xp.map((_, i) => n(list(p.xp)[i], 0, 1e6, 0));
    way.far = Math.floor(n(p.far, 1, 999, 1));
    way.at = Math.floor(n(p.at, 1, way.far, way.far));
    way.worn = way.worn.map((w, i) => {
      const it = mend(list(p.worn)[i]);
      return it && slotOf(it.k) === i ? it : w;
    });
    way.bag = list(p.bag).map(mend).filter(Boolean).slice(0, BAG);
    way.finds = list(p.finds).filter((f) => Array.isArray(f) && Number.isFinite(f[0])).slice(0, 12).map((f) => [clamp(Math.floor(f[0]), 1, 999), f[1] ? 1 : 0]);
    way.tide = n(p.tide, 0, 1, 0);
    way.beat = list(p.beat).slice(0, LORDS.length).map((v) => n(v, 0, 1e6, 0));
    way.drawn = Math.floor(n(p.drawn, 0, 1e6, 0));
  }
} catch (e) {
  way = NEWWAY();
}
function keepWay() {
  try {
    localStorage.setItem('stillwater.wander', JSON.stringify(way));
  } catch (e) {}
}
addEventListener('pagehide', () => way.across && keepWay());

/* ── what it all adds up to ── */
const found = (i) => way.far >= SKILLS[i].from;
const WAKE = [30, 120, 400]; // people a thing must carry before it wakes, and wakes again
const wakes = (it) => WAKE.filter((n) => it.n >= n).length;
const hard = (v) => Math.pow(1.12, v - 1); // how much edge a valley asks for
const lift = (it) => 1 + 0.08 * wakes(it);
const gift = (it, g) => {
  const [, lo, hi] = GIFTS[g[0]];
  return lerp(lo, hi, g[1]) * (g[0] >= 9 ? 1 : lift(it));
};
const edgeOf = (it) => hard(it.l) * (1 + 0.11 * it.d) * lift(it);
const mainOf = (it) =>
  [edgeOf(it), Math.min(0.3, (0.03 + 0.025 * it.d + 0.004 * it.l) * lift(it)), 1 + (it.d > 2) + (it.l > 7) + (wakes(it) > 2), (0.08 + 0.04 * it.d + 0.008 * it.l) * lift(it)][
    slotOf(it.k)
  ];
// every number a thing can carry, named the same way everywhere
const STATS = {
  main: ['Edge', (v) => String(Math.round(v * 10))],
  life: ['Lives', (v) => '+' + v],
  draw: ['Sheathing speed', (v) => '+' + pc(v)],
  learn: ['Skill growth', (v) => '+' + pc(v)],
  reach: ['Reach', (v) => '+' + pc(v)],
  edge: ['Edge bonus', (v) => '+' + pc(v)],
  turn: ['Turning blows', (v) => '+' + v.toFixed(2) + ' s'],
  moon: ['Moon filling', (v) => '+' + pc(v)],
  lotus: ['Lotus regrowth', (v) => '+' + pc(v)],
  still: ['Stopped time', (v) => '+' + v.toFixed(1) + ' s'],
  luck: ['Depth of finds', (v) => '+' + pc(v)],
};
SKILLS.forEach((s, i) => (STATS['sk' + i] = [s.name + ' skill', (v) => '+' + v]));
const MAINS = ['main', 'draw', 'life', 'learn'];
const mainWords = (it) => {
  const [name, say] = STATS[MAINS[slotOf(it.k)]];
  return name + ' ' + say(mainOf(it));
};
function sums(it) {
  const o = { [MAINS[slotOf(it.k)]]: mainOf(it) };
  for (const g of it.a) {
    const k = GIFTS[g[0]][0],
      v = gift(it, g);
    o[k] = (o[k] || 0) + (g[0] >= 9 ? Math.floor(v) : v);
  }
  return o;
}
// name, value, how much more or less than the other thing, and which way that goes
function compare(it, old) {
  const a = sums(it),
    b = old ? sums(old) : {};
  return Object.keys(STATS)
    .filter((k) => a[k] || b[k])
    .map((k) => {
      const [name, say] = STATS[k],
        d = (a[k] || 0) - (b[k] || 0),
        less = say(Math.abs(d)).replace('+', '');
      return [name, a[k] ? say(a[k]) : '–', old && /[1-9]/.test(less) ? (d < 0 ? '−' : '+') + less : '', Math.sign(d)];
    });
}
const itemName = (it) => (it.u >= 0 ? NAMED[it.u][1] : DEPTH[it.d][0] + ' ' + KINDS[it.k].name.toLowerCase()) + ['', ' II', ' III', ' IV'][wakes(it)];
// one number to sort by
const might = (it) => mainOf(it) * [10, 60, 4, 40][slotOf(it.k)] * (1 + 0.1 * it.a.length) + (it.u >= 0 ? 6 : 0) + it.d;
const grow = {}; // numbers the fight multiplies by. all neutral in the story
const lv = [1, 1, 1, 1, 1];
let ps = {}, // named powers and passives that are on
  arms = ARMS[0];
function learn() {
  Object.assign(grow, { reach: 1, draw: 1, turn: 0, moon: 1, lotus: 1, still: 0, edge: 1, luck: 1, learn: 1, wide: 1 });
  ps = {};
  arms = ARMS[0];
  if (!roam) return;
  bn.fill(0);
  const sum = {};
  for (const it of way.worn) {
    if (!it) continue;
    for (const g of it.a) sum[GIFTS[g[0]][0]] = (sum[GIFTS[g[0]][0]] || 0) + (g[0] >= 9 ? Math.floor(gift(it, g)) : gift(it, g));
    if (it.u >= 0) ps[NAMED[it.u][3]] = 1;
  }
  const s = (k) => sum[k] || 0,
    [w, hat, , charm] = way.worn;
  arms = ARMS[w.k];
  SKILLS.forEach((q, i) => {
    lv[i] = levelOf(i, way.xp[i])[0] + (found(i) ? s('sk' + i) : 0);
    if (found(i)) for (const [at, , , key] of q.pass) if (lv[i] >= at) typeof key === 'number' ? (bn[key] = 1) : (ps[key] = 1);
  });
  if (ps.mist) bn[3]++;
  if (ps.brim) bn[7] = 1;
  grow.reach = (1 + 0.008 * (lv[0] - 1) + s('reach')) * (arms.reach || 1);
  grow.wide = arms.wide || 1;
  grow.draw = 1 / (1 + 0.012 * (lv[1] - 1) + s('draw') + (hat ? mainOf(hat) : 0));
  grow.edge = edgeOf(w) * (1 + s('edge') + 0.008 * (lv[1] - 1));
  grow.lotus = 1 + 0.03 * (lv[2] - 1) + s('lotus');
  grow.turn = 0.004 * (lv[3] - 1) + s('turn');
  grow.moon = 1 + 0.03 * (lv[4] - 1) + s('moon');
  grow.still = s('still');
  grow.luck = 1 + s('luck');
  grow.learn = 1 + s('learn') + (charm ? mainOf(charm) : 0);
}
learn();
const level = () => 1 + SKILLS.reduce((n, _, i) => n + levelOf(i, way.xp[i])[0] - 1, 0);
const MORE = [90]; // levels that bring another life
const lives = () => 4 + (way.worn[2] ? mainOf(way.worn[2]) : 0) + MORE.filter((n) => level() >= n).length;

/* ── carrying people ── */
const trip = { step: 0, across: 0, ups: 0, coat: false, given: false, deep: 0 };
const bars = SKILLS.map(() => ({ t: -99, u: 0 })); // skills that have just grown, shown for a moment
let news = []; // said one at a time, in the quiet between waves
function teach(i) {
  if (!found(i)) i = SK.blade;
  way.across++;
  trip.across++;
  const was = levelOf(i, way.xp[i])[0],
    lvWas = lv[i],
    all = level();
  way.xp[i] += grow.learn;
  const [now, u] = levelOf(i, way.xp[i]);
  bars[i].t = time;
  bars[i].to = u;
  if (now > was) {
    trip.ups++;
    bars[i].u = 0;
    bars[i].up = 1;
    S.full();
    learn();
    for (const [at, name, words] of SKILLS[i].pass) if (lvWas < at && lv[i] >= at) news.push([name, words]);
    if (MORE.some((n) => all < n && level() >= n)) {
      P.max++;
      P.hp++;
      news.push(['One more life', 'Level ' + level()]);
    }
  }
  for (const it of way.worn) {
    if (!it) continue;
    it.n++;
    if (WAKE.includes(it.n)) {
      news.push([itemName(it), 'It has carried ' + it.n + ' people, and wakes']);
      learn();
    }
  }
}
/* ── finding things ── */
const PASS = [0.6, 0.44, 0.32, 0.22, 0.13]; // the chance that it goes one depth further down
function rollDepth(luck) {
  let d = 0;
  while (d < 5 && Math.random() < 1 - Math.pow(1 - PASS[d], luck)) d++;
  return d;
}
const any = (a) => a[Math.floor(Math.random() * a.length)];
function makeItem(v, k, d) {
  const it = { k, d, l: v, a: [], u: -1, n: 0 },
    left = GIFTS.map((_, i) => i).filter((i) => i < 9 || found(i - 9));
  for (let i = 0; i < [0, 1, 2, 3, 3, 4][d]; i++) it.a.push([left.splice(Math.floor(Math.random() * left.length), 1)[0], d === 5 ? 1 : Math.min(1, +(Math.random() * 0.45 + d * 0.13).toFixed(2))]);
  if (d > 3) it.u = NAMED.indexOf(any(NAMED.filter((n) => n[0] === k)));
  return it;
}
function rollFind([v, boss]) {
  const g = lordOf(v).gives,
    first = !way.drawn++; // the very first thing you find always changes the button
  let k = Math.random() < (boss ? 0.6 : 0.2) ? any(g) : Math.random() < 0.45 ? Math.floor(Math.random() * ARMS.length) : ARMS.length + Math.floor(Math.random() * 3),
    d = rollDepth(grow.luck * (boss ? 1.25 : 0.8) * (1 + 0.02 * Math.min(20, v)));
  if (first) {
    k = 1 + Math.floor(Math.random() * 5);
    d = Math.max(1, d);
  }
  if (way.tide >= 1) {
    d = Math.max(3, d);
    way.tide = 0;
  } else if (d < 2) way.tide = Math.min(1, way.tide + 0.04);
  return makeItem(v, k, d);
}
// giving something back brings the tide in. when it is in, the next find comes from far down
const BACK = [0.03, 0.05, 0.1, 0.22, 0.5, 1];
function giveUp(it) {
  const i = way.bag.indexOf(it);
  if (i < 0) return;
  way.bag.splice(i, 1);
  way.tide = Math.min(1, way.tide + BACK[it.d]);
}
function stow(it) {
  way.bag.push(it);
  way.bag.sort((a, b) => slotOf(a.k) - slotOf(b.k) || might(b) - might(a));
  // a full bag lets go of the weakest
  while (way.bag.length > BAG) giveUp(way.bag.reduce((a, b) => (might(b) + b.d * 9 < might(a) + a.d * 9 ? b : a)));
}
function wear(it) {
  const s = slotOf(it.k),
    old = way.worn[s],
    i = way.bag.indexOf(it);
  if (i >= 0) way.bag.splice(i, 1);
  way.worn[s] = it;
  if (old && !(old.d === 0 && old.l === 1 && !old.a.length && old.n < WAKE[0])) stow(old); // the sword you began with is not worth the room
  const was = P.max;
  learn();
  if (roam && state === 'play') {
    P.max = lives();
    P.hp = clamp(P.hp + Math.max(0, P.max - was), 1, P.max);
  }
}
