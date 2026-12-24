/* ───────────── Wander, in the fight: the button aims itself, the weapon decides what it does ───────────── */
const BIG = 16; // added to a kind: this one carries something
let chief = LORDS[0],
  chiefHp = 9,
  mark = null; // whoever the button points at
const cutsFor = (hp) => Math.max(1, Math.ceil((hp * hard(way.at)) / grow.edge - 0.15));
// how deep in the story this would be. everything the enemies do follows from it
const deepAt = (v, s) => 1 + (v - 1) * 1.9 + (s - 1) * 0.8;

/* ── the button ── */
const standing = (e) => e.on && e.st !== DOOM && e.st !== UNDER && !(e.st === RISE && e.t < 0.3) && e.cuts < e.hp;
const away = (e) => Math.hypot(e.x - P.x, e.y - P.y);
function aimWay() {
  const R = arms.shot || leapRange() + 60;
  let q = 1e9;
  if (mark && standing(mark)) q = away(mark) * 0.8;
  else mark = null;
  for (const e of E) {
    if (!standing(e)) continue;
    const d = away(e) + (guarding(e) ? 120 : 0);
    if (d < q) {
      q = d;
      mark = e;
    }
  }
  let x = P.x + P.ax * 200,
    y = P.y + P.ay * 200;
  const d = mark ? away(mark) : 1e9;
  if (mark) {
    x = mark.x;
    y = mark.y;
  } else if (Math.hypot(P.x, P.y) > 200) x = y = 0;
  // nobody in reach: go by way of a lotus, if one is on the way
  if (found(SK.lotus) && !arms.shot && P.lotus <= 0 && phase === 'fight' && d > R) {
    let best = 1e9;
    for (const p of LOTUS) {
      const a = Math.hypot(p.x - P.x, p.y - P.y),
        b = mark ? Math.hypot(p.x - mark.x, p.y - mark.y) : 0;
      if (p.cd > 0 || a < 80 || a > R - 40 || (mark && b > d - 40) || a + b > best) continue;
      best = a + b;
      x = p.x;
      y = p.y;
    }
  }
  M.wx = x;
  M.wy = y;
}
function wayPress() {
  M.down = true;
  M.tt = 0;
  M.used = false;
  // with nothing to put away, a press can only mean one thing: go at once
  if (phase !== 'draw' && !pend && P.dash < 0 && P.moon < 1) {
    M.used = true;
    leapWay();
  }
}
function wayRelease() {
  if (M.down && !M.used && M.tt < (phase === 'draw' ? 0.3 : 0.19)) phase === 'draw' ? (D.tap = true) : leapWay();
  M.down = false;
}
function leapWay() {
  if (phase === 'draw') return;
  P.again = arms.again ? 1 + (ps.third || 0) : 0;
  P.rush = time - lastPress < 0.24 ? Math.min(3, P.rush + 1) : 0;
  wantDash(true);
}

/* ── the weapons ── */
// a bow never goes closer: the leap is a step away, and the arrow does the travelling
function stepBack(o) {
  let dx = -o.sx,
    dy = -o.sy;
  if (Math.abs(P.x + dx * 170) > AW || Math.abs(P.y + dy * 170) > AH) {
    const k = P.x * -o.sy + P.y * o.sx > 0 ? -1 : 1; // back to the wall: step aside, towards the middle
    dx = -o.sy * k;
    dy = o.sx * k;
  }
  o.dx = dx;
  o.dy = dy;
  o.len = 120;
}
function loose(dx, dy) {
  const n = ps.nine ? 3 : 1,
    a0 = Math.atan2(dy, dx),
    id = ++dashId;
  for (let i = 0; i < n; i++) {
    const a = a0 + (i - (n - 1) / 2) * 0.24,
      x = P.x + Math.cos(a) * arms.shot,
      y = P.y + Math.sin(a) * arms.shot,
      hits = sweep(P.x, P.y, x, y, a, id, P.gold > 0, P.by),
      l = strokeTo(P.x, P.y, x, y);
    P.hits += hits;
    if (!hits) l.rel = 0.1;
    if (n === 1 || i === 1) {
      P.ex = x;
      P.ey = y;
    }
    if (ps.goose) {
      const o = EC[(ecI = (ecI + 1) % EC.length)];
      Object.assign(o, { on: true, x0: x, y0: y, x1: P.sx, y1: P.sy, t: 0.45, ang: a + Math.PI });
    }
  }
  S.arrow();
}
function whirl(R, ang) {
  goldRing(P.x, P.y, R * 1.12);
  ripple(P.x, P.y, 2.4, R * 0.4);
  let n = 0;
  for (const e of E) {
    if (!standing(e) || e.id === dashId) continue;
    const dx = e.x - P.x,
      dy = e.y - P.y,
      d = Math.hypot(dx, dy) || 1;
    if (ps.pull && d < R * 2.1 && e.ty !== 4) {
      e.vx -= (dx / d) * 520;
      e.vy -= (dy / d) * 520;
    }
    if (d > R + TY[e.ty].r) continue;
    e.id = dashId;
    if (wound(e, d > 20 ? Math.atan2(dy, dx) : ang, P.gold > 0, P.by)) n++;
  }
  for (const a of AR) if (a.on && Math.hypot(a.x - P.x, a.y - P.y) < R) a.on = false;
  P.hits += n;
  shake(0.15 + Math.min(0.3, n * 0.06));
}
function toll(delay) {
  const b = BR.find((b) => !b.on);
  if (!b) return;
  Object.assign(b, { on: true, x: P.x, y: P.y, r: 20 - delay * 460, max: arms.ring * (P.lotus > 0 || P.gold ? 1.3 : 1), id: ++dashId, by: P.by, gold: P.gold > 0 });
}
function updTolls(dt) {
  for (const b of BR) {
    if (!b.on) continue;
    const was = b.r;
    b.r += 460 * dt;
    if (was < 20 && b.r >= 20) {
      S.bell();
      ripple(b.x, b.y, 1.6);
    }
    if (b.r < 20) continue;
    for (const e of E) {
      if (!standing(e) || e.id === b.id) continue;
      const d = Math.hypot(e.x - b.x, e.y - b.y) - TY[e.ty].r;
      if (d > b.r || d < b.r - 70) continue;
      e.id = b.id;
      if (wound(e, Math.atan2(e.y - b.y, e.x - b.x), b.gold, b.by)) P.drawn = true;
      if (ps.hush && e.ty !== 4 && e.st === WIND) {
        e.st = REST;
        e.t = 0;
        e.wind = 0.5;
      }
    }
    for (const a of AR) if (a.on && Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - b.r) < 30) a.on = false;
    if (b.r > b.max) b.on = false;
  }
}
function landWay(ang) {
  // pressing in a hurry lands you heavily. waiting to see where you came down does not
  const slow = (arms.land || 0) + (P.rush > 2 ? 0.26 : 0);
  if (slow && !P.bloom && !P.graze) P.heft = P.cool = P.cool + slow;
  if (arms.circle) whirl(arms.circle * (ps.mill ? 1.5 : 1), ang);
  if (arms.ring) {
    toll(0);
    if (ps.twice) toll(0.34);
    if (bn[3]) toll(0.68);
  }
  if (ps.heron && P.hits >= 3) charge(0.25);
  // twin blades: the second leap follows by itself, but never into red
  if (P.again > 0) {
    P.again--;
    aimWay();
    if (!mark || away(mark) > leapRange() + 60 || leapRisk(planLeap(true, M.wx - P.x, M.wy - P.y, 0, 0))) return;
    P.cool = 0;
    buf = 0.1;
    bufMouse = true;
    bufTimed = false;
  }
}
// what the passives add as the sword goes home, before anyone falls
function sentHome() {
  if (ps.seeds && pend >= 4) for (const p of LOTUS) if (Math.hypot(p.x - P.x, p.y - P.y) < 620) p.cd = 0;
  if (ps.word && pend >= 8)
    for (const e of E) {
      if (!standing(e) || e.st === RISE || away(e) > 420) continue;
      e.cuts++;
      e.hit = 1;
      e.ang = Math.atan2(e.y - P.y, e.x - P.x);
      pend++;
      strokeTo(P.x, P.y, e.x, e.y);
    }
  if (!det.turned) return;
  if (ps.bright) charge(0.22 * det.turned);
  if (ps.give && !trip.given && P.hp < P.max) {
    trip.given = true;
    P.hp++;
    healN = 1;
    S.heal();
  }
}

/* ── the keepers ── */
function lordMove(r, d, low) {
  return any(low && r < 0.34 ? chief.low : d > 330 ? chief.far : chief.near);
}
function volley(e) {
  const n = raging(e) ? 7 : 5,
    a0 = Math.atan2(e.ay, e.ax);
  for (let i = 0; i < n; i++) {
    const a = AR.find((a) => !a.on),
      q = a0 + (i - (n - 1) / 2) * 0.2;
    if (!a) break;
    Object.assign(a, { on: true, x: e.x + Math.cos(q) * 40, y: e.y + Math.sin(q) * 40, vx: Math.cos(q) * 730, vy: Math.sin(q) * 730, t: 0 });
  }
  sAt(e.x, 'arrow');
}
const lordName = () => chief.name + ' of ' + valleyName(way.at);

/* ── the way itself ── */
function enterValley() {
  Object.assign(trip, { step: 0, across: 0, ups: 0, given: false });
  mark = null;
  view.pads = found(SK.lotus) ? 1 : 0;
  arrive();
  const go = way.finds.length ? nextFind : wayWave;
  if (!way.across && !seen.wander) playScene('wander', go);
  else go();
}
function arrive() {
  learn();
  P.max = P.hp = lives();
  run.coin = !!ps.coat;
  if (ps.rise && found(SK.moon)) P.moon = 1;
}
function wayWave() {
  const v = way.at,
    s = ++trip.step,
    last = s === STEPS,
    fresh = v === way.far && MEET[v];
  wave = deepAt(v, s);
  phase = 'fight';
  phT = 0;
  spN = spI = 0;
  spT = s === 1 ? 1.5 : 0.5;
  trip.given = false;
  P.ward = bn[7];
  act = (v - 1) % 4;
  waveS = valleyName(v) + ', ' + s + ' of ' + STEPS;
  for (const o of EC) o.on = false;
  for (const o of BR) o.on = false;
  const put = (t) => spN < spawn.length && (spawn[spN++] = t),
    crowd = CROWD[Math.min(v, CROWD.length) - 1],
    sum = crowd.reduce((a, b) => a + b);
  let b = 3 + wave * 1.8;
  if (last) {
    chief = lordOf(v);
    chiefHp = cutsFor(chief.hp + Math.max(0, v - SEA) * 1.5);
    put(4);
    b *= 0.45;
  }
  if (fresh && s === 2) {
    put(MEET[v][0]);
    b -= COST[MEET[v][0]];
  }
  if (s === 3) put(0 + BIG);
  while (b >= 1) {
    let r = Math.random() * sum,
      i = 0;
    while (i < crowd.length - 1 && r >= crowd[i]) r -= crowd[i++];
    let t = WHO[i];
    if (COST[t] > b || (fresh && s === 1 && t === MEET[v][0])) t = 0;
    put(t);
    b -= COST[t];
  }
  [banner, sub] = last
    ? [chief.name, 'of ' + valleyName(v)]
    : s === 1
      ? [valleyName(v), v === 1 && !way.across ? 'There are other valleys' : v < SEA ? 'Valley ' + v : 'It does not end']
      : fresh && s === 2
        ? MEET[v].slice(1)
        : ['', ''];
  banL = fresh && s === 2 ? 3 : 2.1;
  banT = banner ? (last ? -0.6 : 0) : 9;
  S.wave();
}
function stepDone() {
  phase = 'go';
  phT = 0;
  trip.said = 0;
  banT = 9;
  if (trip.step === STEPS) {
    const v = way.at,
      i = LORDS.indexOf(chief),
      first = !way.beat[i];
    for (let k = 0; k < LORDS.length; k++) way.beat[k] = way.beat[k] || 0;
    way.beat[i]++;
    way.finds.push([v, 1]);
    if (first || ps.key) way.finds.push([v, 1]);
    if (v === way.far) {
      way.far++;
      SKILLS.forEach((q) => q.from === way.far && news.push([q.name, q.how]));
    }
    way.at = v + 1;
    trip.step = 0;
    P.hp = P.max;
  }
  keepWay();
}
// between waves: a breath, and anything you have learned, one thing at a time
function restWay(dt) {
  phT += dt;
  if (phT < 0.5 || banT < banL + 0.1) return;
  if (news.length && trip.said < (trip.step ? 2 : 6)) {
    [banner, sub] = news.shift();
    banL = 3;
    banT = 0;
    trip.said++;
    S.boon();
    return;
  }
  if (phT < 1) return;
  if (!trip.step && way.finds.length) return nextFind();
  if (!trip.step) arrive();
  wayWave();
}
function wayFall(e) {
  teach(e.by);
  if (e.big || (e.ty !== 4 && Math.random() < 0.006)) {
    way.finds.push([way.at, 0]);
    goldRing(e.x, e.y, 150);
    text(e.x, e.y - 90, 'Something sank here', F28, TXT, 1.6);
    S.heal();
  }
}
function fell() {
  keepWay();
  const L = [trip.across + ' carried across.'];
  if (trip.ups) L.push('Level ' + level());
  if (way.finds.length) L.push(way.finds.length === 1 ? 'One thing is waiting in the water.' : way.finds.length + ' things are waiting in the water.');
  $('oTale').innerHTML = L.map((l) => '<p>' + l + '</p>').join('');
  $('oTitle').textContent = 'Drowned';
}

/* ── drawing a find out of the water ──
   Hold, and you sink towards it. The next depth is always in sight. You never know if you will reach it */
const D = { it: null, z: 0, v: 0, t: 0, stage: 0, hold: 0, armed: false, tap: false, flash: 0, a: 0, worn: false, pass: 0 };
function nextFind() {
  const f = way.finds.shift();
  if (!f) {
    D.it = null;
    phase = 'go';
    phT = 0;
    banT = 9;
    veil = 1;
    $('pauseBtn').hidden = false;
    return;
  }
  const it = rollFind(f);
  way.bag.push(it); // yours already, whatever happens to this page
  keepWay();
  Object.assign(D, { it, z: -0.55, v: 0, t: 0, stage: 0, hold: 0, armed: !M.down, tap: false, flash: 0, worn: false, pass: 0, leave: 0 });
  phase = 'draw';
  $('pauseBtn').hidden = true;
  M.used = true;
  S.sink();
}
function updDraw(raw) {
  D.t += raw;
  D.a = Math.min(1, D.a + raw * 3);
  D.flash = Math.max(0, D.flash - raw * 1.6);
  D.pass = Math.max(0, D.pass - raw * 2.5);
  if (M.down) M.tt += raw;
  else D.armed = true;
  const it = D.it,
    down = M.down && D.armed;
  if (D.stage === 0) {
    const end = it.d === 5 ? 5.45 : it.d + 0.93,
      f = D.z - Math.floor(D.z),
      want = down ? (f > 0.68 ? 0.46 : 2.2) * (1 - 0.06 * Math.max(0, D.z)) : 0;
    D.v += (want - D.v) * damp(9, raw);
    const was = Math.floor(D.z);
    D.z = Math.min(end, D.z + D.v * raw);
    if (Math.floor(D.z) > was && D.z >= 1) {
      D.pass = 1;
      S.skip(Math.floor(D.z) + 1);
      if (D.z >= 3) S.bell();
      buzz(20);
    }
    if (D.z >= end) {
      D.stage = 1;
      D.t = D.v = 0;
    }
  } else if (D.stage === 1) {
    // it could still go on. it does not
    if (D.t < (it.d === 5 ? 0.9 : 0.3)) return;
    D.stage = 2;
    D.t = 0;
    D.flash = 1;
    D.armed = false;
    D.tap = false;
    D.hold = 0;
    [S.heal, S.heal, S.boon, S.boon, S.boon, S.boon][it.d]();
    if (it.d > 2) S.part();
    if (it.d > 3) S.boom();
    if (it.d > 4) S.last();
    buzz(it.d > 2 ? 120 : 40);
    if (!way.worn[slotOf(it.k)]) {
      wear(it);
      D.worn = true;
      keepWay();
    }
  } else {
    D.hold = down && !D.worn ? D.hold + raw : 0;
    if (D.hold > 0.55) {
      wear(it);
      S.clang();
      D.worn = true;
      D.hold = 0;
      D.t = Math.max(D.t, 0.5);
      D.leave = 0.55;
      keepWay();
    }
    if (D.leave > 0) {
      D.leave -= raw;
      if (D.leave > 0) return;
    } else if (!(D.tap && D.t > 0.35)) {
      D.tap = false;
      return;
    }
    D.tap = false;
    D.leave = 0;
    if (!D.worn && way.bag.includes(it)) {
      way.bag.splice(way.bag.indexOf(it), 1);
      stow(it);
    }
    keepWay();
    nextFind();
  }
}
