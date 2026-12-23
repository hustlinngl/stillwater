/* ───────────── what is kept between nights ─────────────
   One number: how many of the four hundred you have carried across.
   Everything you cut down counts. The rest follows from it. */
const SOULS = 400;
// how many must be across before each later lantern turns up (BOONS from FIRST_LATE on)
const FIRST_LATE = 12,
  LATE = [20, 50, 85, 125, 170, 220, 275, 335];
// left behind by the bosses, in order. you can take one with you
const KEPT = [
  ['Coin', 'Once a night, the blow that would drown you does not'],
  ['Bell', 'Every act begins with a full moon'],
  ['Ring', 'Choose a lantern before the first wave'],
];
const COIN = 0,
  BELL = 1,
  RING = 2;
// each night keeps the rules of the ones before it
const NIGHTS = [
  'The valley as it is',
  'One more enemy attacks at once',
  'You have one life less',
  'Waves are a quarter larger',
  'Bosses never hold back',
];

const FRESH = () => ({ across: 0, kept: [0, 0, 0], carry: -1, open: 1, night: 1, done: 0, fresh: [] });
let prog = FRESH();
try {
  const p = JSON.parse(localStorage.getItem('stillwater.progress') || 'null');
  if (p) {
    const n = (v, a, b, d) => (Number.isFinite(v) ? clamp(Math.floor(v), a, b) : d);
    prog.done = p.done ? 1 : 0;
    prog.across = prog.done ? SOULS : n(p.across, 0, SOULS - 1, 0);
    prog.kept = KEPT.map((_, i) => (p.kept && p.kept[i] ? 1 : 0));
    prog.carry = n(p.carry, -1, 2, -1);
    if (prog.carry >= 0 && !prog.kept[prog.carry]) prog.carry = -1;
    prog.open = n(p.open, 1, NIGHTS.length, 1);
    prog.night = n(p.night, 1, prog.open, 1);
    prog.fresh = (Array.isArray(p.fresh) ? p.fresh : []).filter((k) => k >= FIRST_LATE && k < FIRST_LATE + LATE.length);
  }
} catch (e) {}
function keep() {
  try {
    localStorage.setItem('stillwater.progress', JSON.stringify(prog));
  } catch (e) {}
}
addEventListener('pagehide', keep);

// this night: which rules it runs under, what you took with you, and what it has given you so far
const run = { night: 1, carry: -1, coin: false, ring: false, across: 0, news: [] };
function startRun(from) {
  run.night = from ? from.night || 1 : prog.night;
  run.carry = prog.carry;
  run.coin = run.carry === COIN;
  run.ring = run.carry === RING && !from;
  run.across = 0;
  run.news = [];
}
const nightWorth = () => 1 + 0.25 * (run.night - 1); // harder nights score more
const lampOpen = (k) => k < FIRST_LATE || prog.across >= LATE[k - FIRST_LATE];
function carryAcross() {
  const was = prog.across;
  // the last of them is not something you can cut down
  if (prog.across < SOULS - 1) prog.across++;
  run.across++;
  LATE.forEach((n, i) => {
    if (was < n && prog.across >= n) {
      prog.fresh.push(FIRST_LATE + i);
      run.news.push('New lantern: ' + BOONS[FIRST_LATE + i][0]);
    }
  });
}
function keepsake(v) {
  if (prog.kept[v]) return;
  prog.kept[v] = 1;
  if (prog.carry < 0) prog.carry = v; // the first one goes in your sleeve by itself
  run.news.push('Kept: the ' + KEPT[v][0]);
  keep();
}
function nightWon() {
  if (run.night === prog.open && prog.open < NIGHTS.length) {
    prog.open++;
    run.news.push('Night ' + ROMAN[prog.open] + ' is open');
  }
  keep();
}
const lastOne = () => prog.across === SOULS - 1 && !prog.done;
const MISSING = 'One is missing. Win night III or later to find them.';
// how a won night ends
const finale = () => (lastOne() && run.night >= 3 ? 'last' : 'ending');
// the closing lines of a night
function tale() {
  const L = [];
  if (prog.done) L.push('All four hundred are across.');
  else if (lastOne()) L.push('399 of 400 are across. ' + MISSING);
  else {
    const next = LATE.find((n) => n > prog.across);
    L.push(
      run.across +
        ' carried across tonight. ' +
        prog.across +
        ' of ' +
        SOULS +
        (next ? ', ' + (next - prog.across) + ' more to the next lantern.' : '.'),
    );
  }
  return L.concat(run.news);
}
// two or three plain lines. every word is ours, so it is safe as markup
const taleHTML = () =>
  tale()
    .map((l) => '<p>' + l + '</p>')
    .join('');
