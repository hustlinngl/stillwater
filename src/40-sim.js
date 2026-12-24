/* ───────────── effects ───────────── */
function ripple(x, y, w, r) {
  const o = RP[(rpI = (rpI + 1) % NR)];
  o.x = x;
  o.y = y;
  o.w = w;
  o.r = r || 4;
}
function goldRing(x, y, r) {
  const o = GR[(grI = (grI + 1) % GR.length)];
  o.x = x;
  o.y = y;
  o.r = r;
  o.t = 0;
}
function part(k, x, y, z, vx, vy, vz, m, s) {
  const o = PT[(ptI = (ptI + 1) % PT.length)];
  o.on = true;
  o.k = k;
  o.x = x;
  o.y = y;
  o.z = z;
  o.vx = vx;
  o.vy = vy;
  o.vz = vz;
  o.t = 0;
  o.m = m;
  o.s = s;
}
function splash(x, y, n, f) {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, TAU),
      v = rnd(0.2, 1) * f;
    part(0, x, y, 2, Math.cos(a) * v, Math.sin(a) * v * 0.6, rnd(0.5, 1.2) * f, rnd(0.35, 0.8), rnd(1.4, 3.2));
  }
}
function petals(x, y, n, ang) {
  for (let i = 0; i < n; i++) {
    const s = i & 1 ? 1 : -1,
      a = ang + (s > 0 ? 0 : Math.PI) + rnd(-0.7, 0.7),
      v = rnd(70, 380);
    part(1, x, y, rnd(20, 55), Math.cos(a) * v, Math.sin(a) * v * 0.7, rnd(20, 230), rnd(0.7, 1.6), rnd(3, 6.5));
  }
}
function sparks(x, y, z, n, ang) {
  for (let i = 0; i < n; i++) {
    const a = ang + rnd(-0.5, 0.5),
      v = rnd(200, 680);
    part(2, x, y, z, Math.cos(a) * v, Math.sin(a) * v, rnd(-60, 160), rnd(0.12, 0.3), rnd(1.4, 2.8));
  }
}
// dy: a fixed step on screen, so stacked lines never collide at any size
function text(x, y, s, f, c, m, dy = 0) {
  const o = TX[(txI = (txI + 1) % TX.length)];
  o.on = true;
  o.x = x;
  o.y = y;
  o.s = s;
  o.f = f;
  o.c = c;
  o.t = 0;
  o.m = m;
  o.dy = dy;
}
function kick(dx, dy, p) {
  cam.vx += dx * p * calmMotion;
  cam.vy += dy * p * calmMotion;
}
const shake = (a) => {
  cam.tr = Math.min(1, cam.tr + a * calmMotion);
};
const hitstop = (t) => {
  if (t > stop) stop = t;
};

/* ───────────── flow ───────────── */
function clearPools() {
  for (const a of [E, AR, RG, PT, CO, LN, TX, EC, LAN, HZ, BR]) for (let i = 0; i < a.length; i++) a[i].on = false;
  for (let i = 0; i < NR; i++) RP[i].w = 0;
  for (const o of GR) o.t = 9;
  for (const p of LOTUS) p.cd = p.dip = 0;
}
function reset(from) {
  // from: a checkpoint taken at the start of an act
  won = false;
  act = 0;
  hudA = 0;
  clearPools();
  bn.fill(0);
  dropKeys();
  P.x = 0;
  P.y = 0;
  P.vx = P.vy = 0;
  P.ax = 1;
  P.ay = 0;
  startRun(from);
  waveS = '';
  learn();
  P.max = P.hp = roam ? lives() : run.night >= 3 ? 3 : 4;
  P.first = P.safe = false;
  P.inv = 1;
  P.cool = 0;
  P.dash = -1;
  P.sheath = 0;
  P.drawn = false;
  P.ward = 0;
  P.moon = P.still = P.z = P.sq = P.flow = P.spin = 0;
  P.land = 9;
  P.lotus = P.gold = 0;
  P.bloom = false;
  P.after = 0;
  P.dead = false;
  P.recoil = 0;
  P.flash = 0;
  P.blink = 0;
  P.hits = 0;
  P.p0 = 0;
  P.graze = P.calm = false;
  cam.sx = cam.sy = cam.vx = cam.vy = cam.tr = 0;
  det.on = false;
  det.n = 0;
  score = shown = most = pend = ready = stake = 0;
  stop = 0;
  slow = 1;
  hurtFx = 0;
  overT = 0;
  tCut = tSh = false;
  boss = null;
  healN = 0;
  hush = ink = omen = 0;
  slice = -1;
  snapReq = false;
  hatT = 0;
  wave = 0;
  bossDone = false;
  if (from) {
    wave = from.wave - 1;
    bn.set(from.bn);
    P.max = P.hp = P.max + bn[6];
  }
  state = 'play';
  show('');
  roam ? enterValley() : toWave();
  ripple(P.x, P.y, 1.6);
}
// checkpoints: the first wave of each act, with the lanterns you had cut by then
let check = null,
  bossDone = false;
// every way into a wave comes through here, so scenes always play before the fight starts
let told = false; // a scene has just named what is coming, so the banner need not
function toWave() {
  if (roam) return wayWave();
  told = false;
  const next = wave + 1;
  if (!won && next <= LAST && next % 5 === 1 && next > 1) {
    check = { wave: next, bn: Array.from(bn), night: run.night };
    try {
      localStorage.setItem('stillwater.check', JSON.stringify(check));
    } catch (e) {}
  }
  const go = () => {
    if (run.ring) {
      // the Emperor's ring: one lantern before anything has happened
      run.ring = false;
      return offerBoons();
    }
    nextWave();
    S.wave();
  };
  const id = won ? null : { 1: 'ronin', 2: 'archer', 3: 'oni', 4: 'monk', 5: 'ferryIn', 6: 'warden', 10: 'tideIn', 15: 'emperorIn' }[next];
  if (!id) go();
  else if (next === 1) playScene('opening', () => (skipped ? go() : playScene('ronin', go)));
  else playScene(id, go);
}
function nextWave() {
  wave++;
  phase = 'fight';
  phT = 0;
  spN = spI = 0;
  spT = wave === 1 ? 0.9 : 0.6;
  bossDone = false;
  P.ward = bn[7];
  if (run.carry === BELL && wave % 5 === 1) {
    P.moon = 1;
    S.full();
  }
  waveS = won ? 'Wave ' + wave : 'Wave ' + wave + ' of ' + LAST;
  act = won ? 3 : Math.min(2, Math.floor((wave - 1) / 5));
  for (let i = 0; i < EC.length; i++) EC[i].on = false;
  let b = (2.4 + wave * 2.5) * (run.night >= 4 ? 1.25 : 1);
  const put = (t) => {
    if (spN < spawn.length) spawn[spN++] = t;
  };
  if (wave % 5 === 0) {
    put(4);
    b *= 0.55;
  }
  if (wave === 2) {
    put(0);
    put(1);
    b -= 2.5;
  }
  if (wave === 3) {
    put(0);
    put(2);
    b -= 4;
  }
  if (wave === 4) {
    put(0);
    put(3);
    b -= 3.5;
  }
  if (wave === 6) {
    put(5);
    put(0);
    b -= 3;
  }
  while (b >= 1) {
    const r = Math.random();
    if (wave >= 6 && r > 0.86 && b >= 2) {
      put(5);
      b -= 2;
    } else if (wave >= 4 && r < 0.13 && b >= 2.5) {
      put(3);
      b -= 2.5;
    } else if (wave >= 3 && r < 0.3 && b >= 3) {
      put(2);
      b -= 3;
    } else if (wave >= 2 && r < 0.52 && b >= 1.5) {
      put(1);
      b -= 1.5;
    } else {
      put(0);
      b -= 1;
    }
  }
  const bossWave = wave % 5 === 0,
    lesson = { 2: 'Archers shoot in straight lines', 3: 'Brutes take three cuts', 4: 'Leap over the ringing water' }[wave];
  banner = bossWave ? BOSS[bossV()] : 'Wave ' + wave;
  sub = bossWave ? 'Wave ' + wave : !won && wave % 5 === 1 ? 'Act ' + ROMAN[act + 1] + '. ' + ACTS[act].name : (!told && lesson) || '';
  banT = !bossWave ? 0 : told ? 9 : -0.6;
  banL = 2.1;
}
let uidN = 0;
function spawnOne(ty) {
  const big = ty >= BIG; // someone who carries something
  ty %= BIG;
  let e = null;
  for (let i = 0; i < E.length; i++)
    if (!E[i].on) {
      e = E[i];
      break;
    }
  if (!e) return false;
  let x = 0,
    y = 0;
  for (let k = 0; k < 14; k++) {
    x = rnd(-AW + 60, AW - 60);
    y = rnd(-AH + 60, AH - 40);
    const d = Math.hypot(x - P.x, y - P.y);
    if (d > 290 && d < 800) break;
  }
  if (ty === 4 && Math.hypot(moon.x - P.x, moon.y - P.y) > 240) {
    x = moon.x;
    y = moon.y;
  } // he comes up through the moon
  const T = TY[ty];
  e.on = true;
  e.uid = ++uidN;
  e.ty = ty;
  e.x = x;
  e.y = y;
  e.vx = e.vy = 0;
  e.hp = ty === 4 ? bossMax() : T.hp + (wave > 7 ? Math.floor(((wave - 4) / 4) * rnd(0.4, 1)) : 0);
  if (roam && ty !== 4) e.hp = cutsFor(e.hp * (big ? 2 : 1) + (big ? 2 : 0));
  e.big = big;
  e.open = 0;
  e.by = SK.blade;
  e.cuts = 0;
  e.st = RISE;
  e.t = 0;
  e.cd = rnd(0.3, 1);
  e.ax = 1;
  e.ay = 0;
  e.ph = rnd(0, TAU);
  e.ang = 0;
  e.id = -1;
  e.atk = T.atk;
  e.wind = T.wind;
  e.hit = 0;
  e.orb = Math.random() < 0.5 ? -1 : 1;
  e.sink = 1;
  e.trail = 0;
  e.heat = 0;
  e.struck = false;
  e.g = Math.atan2(P.y - y, P.x - x);
  if (ty === 4) {
    boss = e;
    omen = 1.9;
    P.sheath = 0;
    S.bell();
  }
  ripple(x, y, 0.9);
  splash(x, y, ty === 4 ? 26 : 8, ty === 4 ? 260 : 130);
  return true;
}
function saveBest() {
  const sc = Math.round(score),
    rec = sc > best;
  if (rec) {
    best = sc;
    try {
      localStorage.setItem('stillwater.best', best);
    } catch (e) {}
  }
  return rec;
}
function dawn() {
  won = true;
  act = 3;
  state = 'dawn';
  overT = 0;
  saveBest();
  nightWon();
  $('dTale').innerHTML = taleHTML();
  S.boon();
  S.bell();
  P.hp = P.max;
  petals(P.x, P.y - 20, 50, 0);
  ripple(P.x, P.y, 3);
  $('dScore').textContent = Math.round(score).toLocaleString('en');
  $('dCuts').textContent = most;
  show('dawn');
  dropKeys();
}
function offerBoons() {
  keep();
  phase = 'boon';
  phT = 0;
  const narrow = VW < 1000,
    lift = narrow ? 170 : 0,
    edge = narrow ? 230 : 400, // keep all three on screen, even at the side of the lake
    cx = clamp(P.x, -AW + edge, AW - edge),
    above = P.y - 210 > -AH + 70 + lift,
    cy = above ? P.y - 210 : P.y + 225;
  // one of the three may be a later lantern, never more: finding new ones must not crowd out the old.
  // one you have only just found is always there
  const late = BOONS.map((_, k) => k).filter((k) => k >= FIRST_LATE && lampOpen(k) && bn[k] < BMAX[k]),
    slot = Math.floor(Math.random() * 3),
    found = prog.fresh.length
      ? prog.fresh.shift()
      : late.length && Math.random() < 0.7
        ? late[Math.floor(Math.random() * late.length)]
        : -1,
    offer = [];
  for (let i = 0; i < 3; i++) {
    let k = i === slot ? found : -1,
      tries = 0;
    while (k < 0 || offer.includes(k) || (k < FIRST_LATE && bn[k] >= BMAX[k] && tries++ < 90)) k = Math.floor(Math.random() * FIRST_LATE);
    offer.push(k);
    const L = LAN[i];
    L.on = true;
    L.x = cx + (i - 1) * (narrow ? 186 : 330);
    L.y = cy + (i === 1 ? (above ? -lift : lift) : 0); // on a narrow screen the middle one steps away from you
    L.b = k;
    L.t = -i * 0.12;
    L.taken = false;
    ripple(L.x, L.y, 0.7);
  }
}
function takeBoon(L) {
  bn[L.b]++;
  L.taken = true;
  if (L.b === 6) {
    P.max++;
    P.hp = P.max;
  }
  S.boon();
  hitstop(0.09);
  petals(L.x, L.y - 20, 34, rnd(0, TAU));
  ripple(L.x, L.y, 2);
  text(L.x, L.y - 96, BOONS[L.b][0], F34, TXT, 1.4);
  for (let i = 0; i < 3; i++) if (LAN[i] !== L) LAN[i].taken = true;
  for (let i = 0; i < 3; i++) LAN[i].t = 0;
  phase = 'go';
  phT = 0;
}

/* ───────────── combat ───────────── */
// a stroke that is not a leap: drawn from one point to another and held with the rest
function strokeTo(x0, y0, x1, y1) {
  const l = LN[(lnI = (lnI + 1) % LN.length)];
  l.on = true;
  l.x0 = x0;
  l.y0 = y0;
  l.x1 = x1;
  l.y1 = y1;
  l.t = 0;
  l.rel = -1;
  l.bad = l.gold = false;
  return l;
}
function returnArrow(a) {
  let to = null,
    d = 1e9;
  for (const e of E) {
    if (!e.on || e.ty !== 1 || e.st === DOOM || e.st === RISE || e.cuts >= e.hp) continue;
    const q = Math.hypot(e.x - a.x, e.y - a.y);
    if (q < d) {
      d = q;
      to = e;
    }
  }
  if (!to) return;
  to.cuts++;
  to.hit = 1;
  to.heat = 0;
  to.ang = Math.atan2(to.y - a.y, to.x - a.x);
  P.drawn = true;
  strokeTo(a.x, a.y, to.x, to.y);
}
function sweep(x0, y0, x1, y1, ang, id, gold, by) {
  let hits = 0;
  const wd = 26 * (1 + 0.4 * bn[2]) * (gold ? 1.35 : 1) * grow.wide,
    dull = arms.ring; // a bell cuts with its ring, not on the way there
  for (let i = 0; i < E.length; i++) {
    const e = E[i];
    if (dull || !e.on || e.id === id || e.st === DOOM || e.st === UNDER || (e.st === RISE && e.t < 0.3)) continue;
    const r = TY[e.ty].r + wd;
    if (segD2(e.x, e.y, x0, y0, x1, y1) > r * r) continue;
    e.id = id;
    if (wound(e, ang, gold, by)) hits++;
  }
  for (let i = 0; i < AR.length; i++) {
    const a = AR[i];
    if (a.on && segD2(a.x, a.y, x0, y0, x1, y1) < 1700) {
      a.on = false;
      hits++;
      score += 25;
      sAt(a.x, 'clang');
      sparks(a.x, a.y, CH, 9, ang);
      hitstop(0.03);
      if (bn[15]) returnArrow(a);
    }
  }
  return hits;
}
// a warden's shield faces you and turns slowly. it drops while he strikes and recovers
const guarding = (e) => (e.ty === 5 || (e.ty === 4 && lord().guard)) && !(e.open > time) && (e.st === MOVE || e.st === WIND) && P.still <= 0;
function wound(e, ang, gold, by = SK.blade) {
  if (!gold && guarding(e) && Math.cos(ang - e.g) < -0.25) {
    sAt(e.x, 'guard');
    sparks(e.x + Math.cos(e.g) * 24, e.y + Math.sin(e.g) * 24, 44, 14, e.g);
    hitstop(0.05);
    shake(0.2);
    text(e.x, e.y - 112, 'Guarded', F28, TXT, 0.7);
    if (roam) e.open = time + 1.1; // with one button you cannot walk around him: the first blow opens the door
    return false;
  }
  const k = TY[e.ty].s,
    fresh = e.cuts < e.hp;
  e.hit = 1;
  e.ang = ang;
  if (fresh) {
    const twin = gold && P.gold === 2; // a Lotus Leap cuts its first foe twice
    if (twin) P.gold = 1;
    let n = twin || (bn[10] && e.cuts === 0) ? 2 : 1;
    if (roam) {
      if ((ps.slip && by === SK.leap) || (ps.full && gold)) n = 2;
      if (ps.far && P.dash >= 0 && P.len > 380) n++;
      if (ps.glass && P.still > 0) n *= 2;
      if (by !== SK.blade || !e.cuts) e.by = by;
    }
    e.cuts += n;
    tCut = true;
    e.heat = 0;
    pend++;
    det.lx = P.x;
    det.ly = P.y;
    det.la = ang;
    sAt(e.x, 'cut', pend);
    hitstop(0.034 + Math.min(0.03, pend * 0.002));
  } else sAt(e.x, 'clang');
  const c = Math.cos(ang),
    s = Math.sin(ang);
  sparks(e.x, e.y, 44 * k, 11, ang);
  petals(e.x, e.y - 10, 3, ang);
  ripple(e.x, e.y, 0.95);
  if (e.ty !== 4) {
    e.vx += c * 150;
    e.vy += s * 150;
  }
  // a cut stops an attack that is still being raised. once it glows red, it is coming
  if (e.st === WIND && e.ty !== 4 && e.ty !== 2 && e.t < e.wind * 0.6) {
    e.st = REST;
    e.t = 0;
    e.wind = 0.3;
  }
  kick(c, s, 75);
  return fresh;
}
// red reaches you in the air too, unless you left the water just as it was landing.
// rings pass under a leap, and a leaping blade cuts arrows down, so those never call with air
function hurt(dx, dy, air) {
  if (
    P.still > 0 ||
    P.inv > 0 ||
    P.dead ||
    det.on ||
    omen > 0 ||
    (P.dash >= 0 && (P.safe || !air)) ||
    state !== 'play' ||
    phase !== 'fight'
  )
    return;
  const l = Math.hypot(dx, dy) || 1;
  dx /= l;
  dy /= l;
  if (P.ward > 0) {
    P.ward--;
    P.inv = 0.9;
    S.clang();
    S.slam();
    ripple(P.x, P.y, 2.2);
    text(P.x, P.y - 96, 'Steady', F28, TXT, 0.9);
    hitstop(0.07);
    shake(0.3);
    pushBack(260);
    return;
  }
  const midair = P.dash >= 0;
  P.hp--;
  const spent = P.hp <= 0 && run.coin;
  if (spent) {
    run.coin = false;
    P.hp = 1;
    text(P.x, P.y - 100, roam ? 'The coat held' : 'The coin is spent', F34, TXT, 1.8, 24);
  }
  P.inv = spent ? 2.4 : 1.5;
  P.blink = 1.4;
  P.recoil = 0.24;
  P.vx = dx * 620;
  P.vy = dy * 620;
  P.sheath = 0;
  P.dash = -1;
  P.z = 0;
  P.flow = 0;
  P.lotus = 0;
  P.flash = 1;
  hurtFx = 1;
  buzz(120);
  S.hurt();
  hitstop(0.15);
  shake(0.85);
  kick(dx, dy, 520);
  ripple(P.x, P.y, 3);
  splash(P.x, P.y, 22, 300);
  const had = pend;
  if (midair) {
    airHits++;
    text(P.x, P.y - 100, 'Hit in the air', F34, RED, 1.5, -24);
  }
  // Firm Grip: every other wounded enemy keeps its cuts
  let grip = 0;
  for (const e of E) if (e.on && e.cuts && !(bn[14] && grip++ % 2 === 0)) e.cuts = 0;
  for (let i = 0; i < LN.length; i++)
    if (LN[i].on && LN[i].rel < 0) {
      LN[i].rel = 0;
      LN[i].bad = true;
    }
  for (let i = 0; i < EC.length; i++) EC[i].on = false;
  pend = 0;
  for (const e of E) if (e.on) pend += e.cuts;
  if (had > pend) text(P.x, P.y - 100, had - pend + (had - pend === 1 ? ' cut lost' : ' cuts lost'), F34, RED, 1.3);
  P.drawn = pend > 0;
  pushBack(420);
  if (P.hp <= 0) {
    P.dead = true;
    slow = 0.22;
    overT = 0;
    state = 'over';
    $('pauseBtn').hidden = $('moonBtn').hidden = true;
    S.boom();
    petals(P.x, P.y - 10, 60, Math.atan2(dy, dx));
    if (roam) return fell();
    const sc = Math.round(score),
      rec = saveBest();
    keep();
    $('oTale').innerHTML = taleHTML();
    $('oTitle').textContent = rec && sc > 0 ? 'New best' : 'Drowned';
    $('oScore').textContent = sc.toLocaleString('en');
    $('oBest').textContent = best.toLocaleString('en');
    $('oCuts').textContent = most;
    $('oWave').textContent = wave;
    $('fromAct').hidden = !check;
    if (check) $('fromAct').textContent = 'Retry from Act ' + ROMAN[Math.ceil(check.wave / 5)];
  }
}
function pushBack(f) {
  for (let i = 0; i < E.length; i++) {
    const e = E[i];
    if (!e.on) continue;
    const dx = e.x - P.x,
      dy = e.y - P.y,
      d = Math.hypot(dx, dy) || 1;
    if (d < 230) {
      e.vx += (dx / d) * f;
      e.vy += (dy / d) * f;
      if (e.st === WIND && e.ty !== 4) {
        e.st = REST;
        e.t = 0;
        e.wind = 0.4;
      }
    }
  }
}
// is this enemy's blow already committed, and about to land on this exact spot?
function aimedAt(e) {
  const T = TY[e.ty],
    w = e.st === WIND;
  if (w) {
    if (e.t < e.wind * 0.6 || e.wind - e.t > 0.3) return false;
  } else if (e.st !== STRIKE || e.atk !== 0 || e.struck || e.t >= 0.16) return false;
  if (e.atk === 0) {
    const L = (e.ty === 4 ? 370 : T.len) * (w ? 1 : 1 - e.t / 0.16),
      r = T.r + 15;
    return segD2(P.x, P.y, e.x, e.y, e.x + e.ax * L, e.y + e.ay * L) < r * r;
  }
  if (e.atk === 1)
    return (
      e.wind - e.t + Math.hypot(e.x - P.x, e.y - P.y) / 730 < 0.5 && segD2(P.x, P.y, e.x, e.y, e.x + e.ax * 900, e.y + e.ay * 900) < 400
    );
  return (e.atk === 2 || e.atk === 8) && Math.hypot(e.x - P.x, e.y - P.y) < (e.ty === 4 ? 200 : T.len) + 8;
}
// true only if something already committed would land here within ~.3s.
// this is the whole timing rule: leave the water now and the leap cannot be touched,
// sheathe now and the blow is turned back on whoever threw it
function threatened(win) {
  if (P.still > 0) return false; // nothing threatens you while time is stopped
  for (const e of E) if (e.on && aimedAt(e) && !(win && e.st === WIND && e.wind - e.t > win)) return true;
  for (let i = 0; i < AR.length; i++) {
    const a = AR[i];
    if (!a.on) continue;
    const k = 0.3;
    if (segD2(P.x, P.y, a.x, a.y, a.x + a.vx * k, a.y + a.vy * k) < 400) return true;
  }
  for (const h of HZ) if (h.on && !h.hit && h.t > 0 && h.wind - h.t < 0.3 && laneHit(h)) return true;
  for (let i = 0; i < RG.length; i++) {
    const r = RG[i];
    if (!r.on || r.hit) continue;
    const d = Math.hypot(r.x - P.x, r.y - P.y),
      q = d - r.r;
    if (d < r.max && q > 0 && q < 85) return true;
  }
  return false;
}
// clappers quicken; the last body waits
function gapAt(i) {
  const n = det.n;
  return i >= n ? 0.16 : n < 4 ? 0.1 : i === n - 1 ? 0.36 : lerp(0.16, 0.048, Math.sqrt(i / (n - 1)));
}
const PERFECT = 0.2; // seconds before a blow lands in which a sheathe turns it back
const turning = () => (!roam || found(SK.turn)) && threatened(PERFECT + grow.turn + (ps.wait && pend >= 5 ? 0.08 : 0));
function finishSheathe() {
  const calm = turning(),
    big = pend >= 3;
  if (P.lotus > 0 && P.sheath > 0) {
    // a sheathe hurried along by the lotus spends it
    P.lotus = 0;
    goldRing(P.x, P.y, 300);
    ripple(P.x, P.y, 2, -90);
  }
  det.turned = 0;
  if (calm)
    for (const e of E) {
      if (!e.on || !aimedAt(e)) continue;
      // the blow comes back: a full set of cuts, or three on a boss
      const n = Math.min(e.hp - e.cuts, e.ty === 4 ? 3 : 99);
      det.turned++;
      usedTurn = true;
      e.hit = 1;
      e.ang = Math.atan2(e.y - P.y, e.x - P.x);
      if (n > 0) {
        e.cuts += n;
        pend += n;
      }
      e.by = SK.turn;
      strokeTo(P.x, P.y, e.x, e.y);
      if (bn[13])
        for (const q of E) {
          if (!q.on || q === e || q.st === DOOM || q.st === RISE || q.st === UNDER || q.cuts >= q.hp) continue;
          if (Math.hypot(q.x - e.x, q.y - e.y) > 90 + 70 * bn[13]) continue;
          q.cuts++;
          q.by = SK.turn;
          q.hit = 1;
          q.ang = Math.atan2(q.y - e.y, q.x - e.x);
          pend++;
          strokeTo(e.x, e.y, q.x, q.y);
        }
    }
  if (calm) for (const a of AR) a.on = false;
  if (roam) sentHome();
  det.free = P.still > 0;
  P.still = 0;
  buzz(pend > 5 ? 60 : 25);
  P.sheath = 0;
  P.drawn = false;
  P.calm = false;
  tSh = true;
  det.n = 0;
  det.cuts = pend;
  det.moon = inMoon;
  det.calm = calm;
  det.kills = 0;
  det.base = 0;
  let x0 = P.x,
    x1 = P.x,
    y0 = P.y,
    y1 = P.y;
  for (let i = 0; i < E.length; i++) {
    const e = E[i];
    if (e.on && e.cuts > 0) {
      e.st = DOOM;
      e.t = 0;
      e.vx = e.vy = 0;
      e.sink = 0;
      dl[det.n++] = e;
      x0 = Math.min(x0, e.x);
      x1 = Math.max(x1, e.x);
      y0 = Math.min(y0, e.y);
      y1 = Math.max(y1, e.y);
    }
  }
  for (let i = 1; i < det.n; i++) {
    const e = dl[i],
      k = fallKey(e);
    let j = i - 1;
    while (j >= 0 && fallKey(dl[j]) > k) {
      dl[j + 1] = dl[j];
      j--;
    }
    dl[j + 1] = e;
  }
  det.on = true;
  det.i = 0;
  det.gap = 0;
  det.t = -(0.1 + Math.min(0.75, pend * 0.06) + (calm ? 0.22 : 0) + (pend >= 6 ? 0.2 : 0));
  det.mult = pend * (inMoon ? 2 : 1) * (calm ? 2 : 1) * nightWorth();
  det.px = P.x;
  det.py = P.y;
  det.frame = big;
  det.cut = pend >= 6;
  det.fx = (x0 + x1) / 2;
  det.fy = (y0 + y1) / 2 - 36;
  det.fz = clamp(Math.min((VW * 0.86) / (x1 - x0 + 260), (VH * 0.72) / (y1 - y0 + 240)), 0.74, 1.34);
  if (big) {
    // hard cut: black water, the whole wound in one frame
    ink = hush = 1;
    cam.tr = cam.sx = cam.sy = cam.vx = cam.vy = 0;
    if (calmMotion === 1) {
      cam.x = det.fx;
      cam.y = det.fy;
      cam.z = det.fz;
    } else {
      det.fx = P.x;
      det.fy = P.y - 24;
      det.fz = 1;
    }
    if (det.cut) snapReq = true;
  }
  if (pend > most) most = pend;
  S.clack(pend, calm);
  hitstop(0.05);
  ripple(P.x, P.y, 2.4);
  ripple(P.x, P.y, 1.2, -40);
  for (let i = 0; i < LN.length; i++) if (LN[i].on && LN[i].rel < 0) LN[i].rel = 0;
  for (let i = 0; i < EC.length; i++) EC[i].on = false;
}
const fallKey = (e) => (e.ty === 4 ? 1e9 : Math.hypot(e.x - P.x, e.y - P.y));
function pop(e, i) {
  const T = TY[e.ty],
    c = e.cuts;
  det.base += 30 * c;
  e.cuts = 0;
  const last = det.n >= 4 && i === det.n - 1;
  sAt(e.x, last ? 'last' : 'pop', i);
  const k = T.s;
  ripple(e.x, e.y, 1.7 * k);
  shake(0.13 + 0.05 * k);
  kick(Math.cos(e.ang), Math.sin(e.ang), last ? 220 : 70);
  hitstop(last ? 0.1 : 0.016);
  if (c >= e.hp) {
    det.kills++;
    if (roam) wayFall(e);
    else {
      carryAcross();
      if (e.ty === 4) keepsake(bossV());
    }
    if (!det.free || ps.again) charge(0.04 * (det.free ? 0.6 : ps.light && det.moon ? 2 : 1));
    det.base += T.val;
    e.on = false;
    if (e === boss) boss = null;
    const o = CO[(coI = (coI + 1) % CO.length)];
    o.on = true;
    o.ty = e.ty;
    o.x = e.x;
    o.y = e.y;
    o.ang = e.ang;
    o.t = 0;
    o.ph = e.ph;
    o.yaw = e.yaw || 0;
    o.kind = e.m ? e.m.kind : 'ronin';
    o.s = e.s || 0;
    petals(e.x, e.y - 14, Math.round(20 * k), e.ang);
    splash(e.x, e.y, 10, 220 * k);
    if (e.ty === 4) {
      S.boom();
      hitstop(0.2);
      shake(1);
      petals(e.x, e.y - 30, 60, e.ang + 1.5);
    }
    if (bn[4])
      for (let j = 0; j < E.length; j++) {
        const q = E[j];
        if (
          q.on &&
          q.st !== DOOM &&
          q.st !== RISE &&
          q.st !== UNDER &&
          q.cuts < q.hp &&
          Math.hypot(q.x - e.x, q.y - e.y) < 90 + 55 * bn[4]
        ) {
          q.cuts++;
          q.hit = 1;
          q.ang = rnd(0, TAU);
          q.heat = 0;
          P.drawn = true;
          sparks(q.x, q.y, 30, 8, q.ang);
        }
      }
  } else {
    e.hp -= c;
    e.st = REST;
    e.t = 0;
    e.wind = e.ty === 4 ? 1.1 : 0.9;
    e.hit = 1;
    petals(e.x, e.y - 20, 18, e.ang);
  }
}
const TIDES = [
  [22, 'Stillwater'],
  [15, 'Flood'],
  [10, 'Tide'],
];
const tide = (c) => {
  for (const t of TIDES) if (c >= t[0]) return t[1];
  return '';
};
const relit = () => Math.ceil(Math.min(14, 6 + Math.floor(wave / 3)) * (ps.silk ? 0.5 : 1)); // kills in one sheathe that restore a life
function endDet() {
  det.on = false;
  P.first = true;
  if (bn[18]) P.inv = Math.max(P.inv, 0.8);
  const gain = Math.round(det.base * det.mult);
  score += gain;
  P.inv = Math.max(P.inv, 0.3);
  const up = det.py - 108,
    y = up > cam.y - VH / 2 + 230 ? up : det.py + (det.cuts >= 6 ? 170 : 130);
  if (roam) text(det.px, y, det.kills || det.cuts, det.cuts >= 6 ? F84 : F48, TXT, 1.7);
  else text(det.px, y, gain.toLocaleString('en'), det.cuts >= 6 ? F84 : F48, TXT, 1.7);
  const extra = roam
      ? [det.kills ? 'carried across' : det.cuts === 1 ? 'cut' : 'cuts']
      : [det.cuts + (det.cuts === 1 ? ' cut' : ' cuts'), det.moon && 'moonlight', det.calm && 'perfect'].filter(Boolean),
    name = det.turned ? 'Turned back' : tide(det.cuts);
  text(det.px, y, extra.join(', '), F28, TXT, 1.7, 26);
  if (det.cuts >= 3) slow = 0.45;
  if (name) text(det.px, y, name, F34, TXT, 1.7, det.cuts >= 6 ? -62 : -42);
  if (det.cuts >= 6) ripple(P.x, P.y, 3);
  if (det.kills >= relit() && P.hp < P.max) {
    P.hp++;
    S.heal();
    healN = 1;
    text(det.px, y, 'Life restored', F28, TXT, 1.7, 48);
  }
}

/* ───────────── update ───────────── */
// the moon, once full, stops the world and comes to stand over you
function stillness() {
  if (state !== 'play' || phase !== 'fight' || P.moon < 1 || P.still > 0 || det.on || omen > 0 || P.dead) return;
  if (roam && !E.some(standing)) return; // nobody left to stop
  P.moon = 0;
  P.still = P.stillMax = 3.4 + bn[9] + grow.still;
  if (ps.garden) for (const p of LOTUS) p.cd = 0;
  P.recoil = 0;
  P.sheath = 0;
  usedStill = true;
  slow = 1;
  S.still();
  buzz(40);
  hitstop(0.12);
  shake(0.35);
  ripple(P.x, P.y, 3.4);
  ripple(P.x, P.y, 2, -60);
  ripple(P.x, P.y, 1.4, -130);
  text(P.x, P.y - 120, 'Stillness', F48, INK, 1.3);
}
function charge(v) {
  if (P.moon >= 1 || (roam && (!found(SK.moon) || (P.still > 0 && !ps.again)))) return;
  P.moon = Math.min(1, P.moon + v * (1 + 0.35 * bn[8]) * grow.moon);
  if (P.moon >= 1) {
    S.full();
  }
}
const buzz = (ms) => {
  try {
    if (M.touch && navigator.vibrate) navigator.vibrate(ms);
  } catch (e) {}
};
let usedStill = false,
  usedGraze = false,
  usedTurn = false,
  airHits = 0;
let wasSheathing = false;
function updPlayer(dt) {
  if (P.still > 0) {
    P.still -= dt;
    P.cool = Math.min(P.cool, 0.02);
    if (P.still <= 0) {
      if (P.dash >= 0) P.still = 0.001;
      else {
        P.still = 0;
        if (pend > 0) {
          finishSheathe();
          return;
        }
      }
    }
  }
  P.inv = Math.max(0, P.inv - dt);
  P.blink = Math.max(0, P.blink - dt);
  P.cool = Math.max(0, P.cool - dt);
  P.recoil = Math.max(0, P.recoil - dt);
  P.after = Math.max(0, P.after - dt);
  if (P.sheath <= 0 && !det.on) P.lotus = Math.max(0, P.lotus - dt);
  P.flash = Math.max(0, P.flash - dt * 3);
  // a leap pressed too early waits for you to settle; it is never thrown away
  buf = (det.on || P.cool > 0) && buf > 0 ? Math.max(buf - dt, 0.08) : Math.max(0, buf - dt);
  if (M.down) M.tt += dt;
  let mx = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0),
    my = (K.KeyS || K.ArrowDown ? 1 : 0) - (K.KeyW || K.ArrowUp ? 1 : 0);
  if (PAD.x || PAD.y) {
    mx = PAD.x;
    my = PAD.y;
  }
  if (roam) {
    mx = my = 0;
    aimWay();
  }
  if (omen > 0) mx = my = buf = 0;
  const ml = Math.hypot(mx, my);
  if (ml > 1) {
    mx /= ml;
    my /= ml;
  }
  const wx = M.wx - P.x,
    wy = M.wy - P.y,
    wl = Math.hypot(wx, wy);
  P.land += dt;
  P.sq = Math.max(0, P.sq - dt * 5.5);
  if (P.land > 0.8 && P.dash < 0) P.flow = 0;
  const held = M.down && M.tt >= 0.19,
    sheathing = (held || (!roam && (K.KeyE || M.r || PAD.hold))) && pend > 0;
  if (roam && held && !pend && !M.used && P.dash < 0 && P.moon >= 1) {
    M.used = true;
    stillness();
  }
  if (sheathing && !wasSheathing) buf = 0; // the last thing you asked for wins
  wasSheathing = sheathing;
  if (dirT > 0) {
    dirT -= dt;
    if (dirT <= 0) wantDash(false);
  } else if (!roam && !sheathing && omen <= 0 && buf <= 0 && P.dash < 0 && P.cool <= 0) {
    // held keys and a held button keep leaping
    if (ml > 0 && !PAD.x && !PAD.y) wantDash(false, true);
    else if (M.l && (M.lt += dt) > 0.12 && wl > 70) wantDash(true, true);
  }
  // leap
  if (buf > 0 && P.dash < 0 && P.cool <= 0 && P.recoil <= 0 && !det.on) {
    const L = planLeap(bufMouse, wx, wy, ml > 0 ? mx / ml : 0, ml > 0 ? my / ml : 0),
      dx = L.dx,
      dy = L.dy;
    buf = 0;
    P.p0 = pend;
    P.graze = phase === 'fight' && threatened();
    P.safe = P.graze || (P.first && bn[18] > 0) || (P.lotus > 0 && !!ps.dry);
    P.first = false;
    if (P.graze) {
      usedGraze = true;
      charge(0.03 + 0.1 * bn[11]);
      slow = 0.3;
      S.slip();
    }
    if (bufTimed) P.flow = Math.min(5, P.flow + 1);
    P.gold = P.lotus > 0 ? 2 : 0;
    P.by = P.still > 0 ? SK.moon : P.gold ? SK.lotus : P.graze ? SK.leap : SK.blade;
    P.lotus = 0;
    P.bloom = false;
    P.spin = P.gold || P.flow >= 3 ? 1 : 0;
    if (P.gold) {
      goldRing(P.x, P.y, 90);
    }
    P.dash = 0;
    P.calm = false;
    P.hits = 0;
    P.sx = P.x;
    P.sy = P.y;
    P.dx = P.ax = dx;
    P.dy = P.ay = dy;
    P.len = L.len;
    P.dur = 0.12 + (0.075 * L.len) / 300;
    P.arc = 16 + 26 * Math.min(1.4, L.len / 300);
    P.sheath = 0;
    P.drawn = true;
    dashId++;
    S.dash();
    if (P.flow) S.skip(P.flow);
    ripple(P.x, P.y, 1.2);
    splash(P.x, P.y, 8, 170);
    kick(dx, dy, 95);
    const l = LN[(lnI = (lnI + 1) % LN.length)];
    l.on = true;
    l.x0 = l.x1 = P.x;
    l.y0 = l.y1 = P.y;
    l.t = 0;
    l.rel = -1;
    l.bad = false;
    l.gold = P.gold > 0;
    P.line = l;
    if (arms.shot) loose(L.sx, L.sy);
  }
  if (P.dash >= 0) {
    P.dash += dt / P.dur;
    const u = Math.min(1, P.dash),
      e = 1 - (1 - u) * (1 - u),
      ox = P.x,
      oy = P.y;
    P.x = clamp(P.sx + P.dx * P.len * e, -AW, AW);
    P.y = clamp(P.sy + P.dy * P.len * e, -AH, AH);
    P.z = Math.sin(u * Math.PI) * P.arc;
    P.line.x1 = P.x;
    P.line.y1 = P.y;
    const ang = Math.atan2(P.dy, P.dx);
    P.hits += sweep(ox, oy, P.x, P.y, ang, dashId, P.gold > 0, P.by);
    for (const p of LOTUS) if (p.cd <= 0 && segD2(p.x, p.y, ox, oy, P.x, P.y) < (p.r + 14) * (p.r + 14)) bloom(p, ang);
    if (P.gold && Math.random() < dt * 80)
      part(
        1,
        P.x + rnd(-10, 10),
        P.y + rnd(-8, 8),
        P.z + rnd(10, 50),
        P.dx * 60 + rnd(-40, 40),
        P.dy * 60 + rnd(-30, 30),
        rnd(-10, 60),
        rnd(0.5, 1),
        rnd(3, 5.5),
      );
    if (phase === 'boon')
      for (let i = 0; i < 3; i++) {
        const L = LAN[i];
        if (L.on && !L.taken && L.t > 0.25 && (segD2(L.x, L.y, ox, oy, P.x, P.y) < 2300 || segD2(L.x, L.y - 40, ox, oy, P.x, P.y) < 2300)) {
          takeBoon(L);
          P.hits++;
          break;
        }
      }
    if (Math.random() < dt * 70) part(0, P.x, P.y, P.z, rnd(-50, 50), rnd(-30, 30), rnd(20, 90), 0.5, 2);
    if (u >= 1) touchDown(ang);
  } else {
    const hold = sheathing && P.recoil <= 0 && !det.on && omen <= 0;
    if (hold) {
      const was = P.sheath;
      P.sheath += dt / (0.6 * Math.pow(0.82, bn[1]) * (P.lotus > 0 ? 0.8 : 1) * grow.draw);
      if (was === 0) ripple(P.x, P.y, 0.6);
      P.calm = turning();
      if (P.sheath >= 1) finishSheathe();
    } else if (P.sheath > 0.84 && pend > 0 && !det.on && P.recoil <= 0)
      finishSheathe(); // release grace
    else {
      P.sheath = Math.max(0, P.sheath - dt * 5);
      P.calm = false;
    }
    // no walking: only the skid out of a landing
    const k = damp(P.recoil > 0 ? 5 : P.sheath > 0 || det.on ? 22 : 7, dt);
    P.vx -= P.vx * k;
    P.vy -= P.vy * k;
    P.x = clamp(P.x + P.vx * dt, -AW, AW);
    P.y = clamp(P.y + P.vy * dt, -AH, AH);
    P.step -= dt;
    if (P.step <= 0 && Math.hypot(P.vx, P.vy) > 70) {
      P.step = 0.045;
      ripple(P.x, P.y, 0.3);
      part(0, P.x, P.y, 2, -P.vx * 0.3 + rnd(-30, 30), -P.vy * 0.3 + rnd(-20, 20), rnd(50, 110), 0.4, 1.8);
    }
  }
}
// where the leap being aimed would be struck on the way, or null if it gets through
function leapRisk(L) {
  if (phase !== 'fight' || P.still > 0 || threatened() || (P.first && bn[18]) || (P.lotus > 0 && ps.dry)) return null;
  const dur = 0.12 + (0.075 * L.len) / 300,
    at = (t) => {
      const u = clamp(t / dur, 0, 1),
        q = L.len * (1 - (1 - u) * (1 - u));
      return [clamp(P.x + L.dx * q, -AW, AW), clamp(P.y + L.dy * q, -AH, AH)];
    };
  for (const e of E) {
    if (!e.on || e.atk === 1 || (e.atk > 2 && e.atk !== 8)) continue;
    const w = e.st === WIND,
      t = w ? e.wind - e.t : 0;
    if (w ? e.t < e.wind * 0.6 || t > dur : e.st !== STRIKE || e.atk !== 0 || e.struck) continue;
    const T = TY[e.ty],
      R = e.ty === 4 ? 200 : T.len,
      n = e.ty === 4 ? 370 : T.len,
      r = T.r + 15;
    for (let s = t; s <= Math.min(dur, t + (e.atk ? 0.01 : 0.16)); s += 0.03) {
      const [x, y] = at(s);
      if (e.atk ? Math.hypot(x - e.x, y - e.y) < R + 8 : segD2(x, y, e.x, e.y, e.x + e.ax * n, e.y + e.ay * n) < r * r) return [x, y];
    }
  }
  for (const h of HZ) {
    if (!h.on || h.hit || h.wind - h.t > dur) continue;
    const [x, y] = at(h.wind - h.t);
    if (segD2(x, y, h.x, h.y, h.x + Math.cos(h.a) * h.L, h.y + Math.sin(h.a) * h.L) < (h.w + 11) ** 2) return [x, y];
  }
  return null;
}
const SKID = 230 / 7; // how far a landing slides
const leapRange = () =>
  300 * grow.reach * (1 + 0.18 * bn[0] + 0.1 * bn[16]) * (1 + 0.06 * P.flow) * (P.lotus > 0 ? 1.45 : 1) * (pend >= 6 ? 1 + 0.33 * bn[19] : 1);
const LOTUS_TIME = 1.1, // how long a lotus keeps your next leap charged
  LOTUS_CD = 3.5; // how long a cut lotus takes to bloom again
// leaping through or onto an open lotus: no stop, no pull on your aim
function bloom(p, ang) {
  p.cd = LOTUS_CD / (1 + 0.7 * bn[17]) / grow.lotus;
  p.dip = 1;
  usedPad = true;
  P.bloom = true; // touchDown() waives the cooldown
  P.lotus = LOTUS_TIME;
  P.inv = Math.max(P.inv, 0.22);
  P.flow = Math.min(5, P.flow + 1);
  P.land = 0;
  charge(0.05 + 0.08 * bn[17]);
  S.spring();
  petals(p.x, p.y - 8, 18, ang);
  goldRing(p.x, p.y, 120);
  ripple(p.x, p.y, 1.5);
}
// where a leap would go. pointing at a foe carries you through them
const PLAN = { dx: 1, dy: 0, len: 0, foe: null, sx: 1, sy: 0 };
function planLeap(mouse, wx, wy, mx, my) {
  const R = arms.shot || leapRange(),
    o = PLAN;
  o.foe = null;
  let d = R * 0.85,
    dx = mx,
    dy = my;
  if (mouse) {
    d = Math.hypot(wx, wy);
    if (d > 8) {
      dx = wx / d;
      dy = wy / d;
    } else {
      dx = dy = 0;
      d = 90;
    }
  }
  if (!dx && !dy) {
    dx = P.ax;
    dy = P.ay;
  }
  d = clamp(d, 90, R);
  if (mouse) {
    const tx = P.x + dx * d,
      ty = P.y + dy * d;
    let best = 1e9;
    for (let i = 0; i < E.length; i++) {
      const e = E[i];
      if (!e.on || e.st === DOOM || e.st === UNDER) continue;
      const T = TY[e.ty],
        q = segD2(tx, ty, e.x, e.y, e.x, e.y - 60 * T.s),
        m = T.r + 22;
      if (q < m * m && q < best) {
        best = q;
        o.foe = e;
      }
    }
    if (o.foe) {
      const e = o.foe,
        ex = e.x - P.x,
        ey = e.y - P.y,
        q = Math.hypot(ex, ey);
      if (q > 12) {
        dx = ex / q;
        dy = ey / q;
      }
      d = Math.min(R + 70, q + TY[e.ty].r + 72);
    }
  }
  o.dx = o.sx = dx;
  o.dy = o.sy = dy;
  o.len = Math.max(60, d - SKID);
  if (arms.shot) stepBack(o);
  return o;
}
// every cut you hold weighs on the next landing. sheathing makes you light again
const heft = () => (ps.rain ? 0.04 : Math.min(0.5, 0.04 + pend * 0.05 * Math.pow(0.67, bn[12]) * (arms.light || 1)));
function touchDown(ang) {
  P.dash = -1;
  P.z = 0;
  P.land = 0;
  P.sq = 1;
  P.after = 0.14;
  if (P.graze) P.inv = Math.max(P.inv, 0.09);
  const f = P.flow;
  P.heft = P.cool = P.bloom ? 0 : P.graze ? 0.04 : Math.max(P.hits || bn[16] ? 0.04 : 0.2, heft());
  if (P.bloom) P.inv = Math.max(P.inv, 0.22);
  P.vx = P.dx * 230;
  P.vy = P.dy * 230;
  ripple(P.x, P.y, 1.5 + f * 0.12);
  splash(P.x, P.y, 9 + f * 2, 190 + f * 22);
  S.land(f);
  cam.vy += (26 + f * 7) * calmMotion;
  if (f === 5 && !flowTop) {
    flowTop = true;
    text(P.x, P.y - 104, 'Skipping', F28, TXT, 1);
  }
  if (f < 5) flowTop = false;
  if (f >= 2) usedFlow = true;
  if (pend <= P.p0 && P.line.rel < 0) {
    P.line.rel = 0.12;
    P.line.bad = !P.hits;
  }
  if (roam) landWay(ang);
  for (let n = 0; n < (arms.ring ? 0 : bn[3]); n++) {
    const o = EC[(ecI = (ecI + 1) % EC.length)];
    o.on = true;
    o.x0 = P.sx;
    o.y0 = P.sy;
    o.x1 = arms.shot ? P.ex : P.x;
    o.y1 = arms.shot ? P.ey : P.y;
    o.t = 0.42 * (n + 1);
    o.ang = ang;
  }
  if (pend === 0) P.drawn = false;
}
let usedPad = false,
  usedFlow = false,
  flowTop = false;
function updEcho(dt) {
  for (let i = 0; i < EC.length; i++) {
    const o = EC[i];
    if (!o.on) continue;
    o.t -= dt;
    if (o.t <= 0) {
      o.on = false;
      const p0 = pend,
        n = sweep(o.x0, o.y0, o.x1, o.y1, o.ang, ++dashId);
      S.dash();
      const l = LN[(lnI = (lnI + 1) % LN.length)];
      l.on = true;
      l.x0 = o.x0;
      l.y0 = o.y0;
      l.x1 = o.x1;
      l.y1 = o.y1;
      l.t = 0;
      l.rel = pend > p0 ? -1 : 0;
      l.bad = !n;
      l.gold = false;
      if (pend > p0) P.drawn = true;
    }
  }
}
const bossMax = () => roam ? chiefHp : TY[4].hp + (wave / 5 - 1) * 5 + (run.night >= 5 ? 5 : 0);
// a boss past the halfway mark, or any boss on the fifth night
const raging = (e) => (!roam && run.night >= 5) || e.hp < bossMax() * 0.55;
// below the surface: the drowned going home, or the Ferryman coming for you
function under(e, dt) {
  e.sink = Math.min(1, e.sink + dt * 2.8);
  if (state === 'over') {
    if (e.sink >= 1) {
      e.on = false;
      if (e === boss) boss = null;
    }
    return;
  }
  if (e.sink < 1) return;
  const dx = P.x - e.x,
    dy = P.y - e.y,
    d = Math.hypot(dx, dy) || 1,
    v = Math.min(d * 6, 210 + e.t * 170);
  e.x = clamp(e.x + (dx / d) * v * dt, -AW, AW);
  e.y = clamp(e.y + (dy / d) * v * dt, -AH, AH);
  e.trail -= dt;
  if (e.trail <= 0) {
    e.trail = 0.13;
    ripple(e.x, e.y, 0.6);
  }
  if (e.t > 1.9 || (d < 36 && e.t > 0.9)) {
    e.st = WIND;
    e.atk = 2;
    e.t = 0;
    e.wind = 0.8;
    e.struck = false;
    ripple(e.x, e.y, 2.2);
    splash(e.x, e.y, 18, 240);
    sAt(e.x, 'wind', 2);
  }
}
// the three of the story, in the same terms as the keepers of other valleys
const TRIO = [{ dive: 0.2 }, { twin: 1 }, { chain: 0.62 }],
  lord = () => (roam ? chief : TRIO[bossV()] || TRIO[0]);
// each boss has a move nobody else has: 4 spears (Emperor), 5 chorus (Tide Caller), 6 wake (Ferryman)
function bossMove(v, r, d, low) {
  if (roam) return lordMove(r, d, low);
  if (v === 1) return r < (low ? 0.5 : 0.36) ? 5 : r < 0.7 ? 3 : r < 0.86 ? 2 : 0;
  if (v === 2) return r < (low ? 0.4 : 0.26) ? 4 : r < 0.82 ? 0 : 2;
  return d > 330 ? (r < 0.6 ? 6 : 0) : r < 0.4 ? 0 : r < 0.68 ? 2 : 6;
}
function lane(x, y, a, L, w, wind, delay, spear) {
  const h = HZ.find((h) => !h.on);
  if (!h) return;
  h.on = true;
  h.x = x;
  h.y = y;
  h.a = a;
  h.L = L;
  h.w = w;
  h.t = -delay;
  h.wind = wind;
  h.hit = false;
  h.spear = spear;
}
const laneHit = (h) => {
  const x = h.x + Math.cos(h.a) * h.L,
    y = h.y + Math.sin(h.a) * h.L,
    r = h.w + 11;
  return segD2(P.x, P.y, h.x, h.y, x, y) < r * r;
};
// the three lotuses nearest you: where a chorus rings from
const chorus = () =>
  LOTUS.slice()
    .sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))
    .slice(0, 3);
function ringFrom(x, y, max, r0) {
  const r = RG.find((r) => !r.on);
  if (!r) return;
  r.on = true;
  r.x = x;
  r.y = y;
  r.r = r0;
  r.max = max;
  r.hit = false;
}
function bossCast(e) {
  if (e.atk === 4) {
    sAt(e.x, 'slam');
    const n = 5 + (raging(e) ? 3 : 0);
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU),
        o = i === 0 ? 0 : rnd(-230, 230),
        cx = P.x - Math.sin(a) * o,
        cy = P.y + Math.cos(a) * o;
      lane(cx - Math.cos(a) * 760, cy - Math.sin(a) * 760, a, 1520, 24, 0.85, i * 0.13, true);
    }
  } else if (e.atk === 7) volley(e);
  else if (e.atk === 5) {
    sAt(e.x, 'bell');
    ringFrom(e.x, e.y, 620, 20);
    chorus().forEach((p, i) => {
      ringFrom(p.x, p.y, 420, -90 * (i + 1));
      ripple(p.x, p.y, 2);
    });
  } else {
    sAt(e.x, 'slam');
    splash(e.x, e.y, 20, 260);
    const a = Math.atan2(e.ay, e.ax),
      n = raging(e) ? 5 : 3;
    for (let i = 0; i < n; i++) lane(e.x, e.y, a + (i - (n - 1) / 2) * 0.42, 900, 34, 0.5, 0.05 * Math.abs(i - (n - 1) / 2), false);
  }
}
function updLanes(dt) {
  for (const h of HZ) {
    if (!h.on) continue;
    const was = h.t;
    h.t += dt;
    if (was < h.wind && h.t >= h.wind) {
      sAt(clamp(P.x, h.x - 400, h.x + 400), h.spear ? 'arrow' : 'lunge');
      shake(0.12);
      for (let k = 0; k < 7; k++) {
        const q = rnd(0, h.L),
          x = h.x + Math.cos(h.a) * q,
          y = h.y + Math.sin(h.a) * q;
        ripple(x, y, 0.7);
        splash(x, y, 2, 220);
      }
      if (laneHit(h) && P.inv <= 0) hurt(Math.cos(h.a), Math.sin(h.a), 1);
      h.hit = true;
    }
    if (h.t > h.wind + 0.3) h.on = false;
  }
}
function updEnemies(dt) {
  updLanes(dt);
  let winding = 0,
    alive = 0;
  for (let i = 0; i < E.length; i++) {
    const e = E[i];
    if (e.on) {
      alive++;
      if (e.st === WIND && e.cuts === 0) winding++;
    }
  }
  const tokens = 2 + Math.floor(wave / 3) + ((roam ? way.at > 2 : run.night >= 2) ? 1 : 0),
    haste = 1 + Math.min(roam ? 0.9 : 0.5, Math.max(0, wave - 3) * 0.035);
  for (let i = 0; i < E.length; i++) {
    const e = E[i];
    if (!e.on) continue;
    const T = TY[e.ty];
    e.t += dt;
    e.hit = Math.max(0, e.hit - dt * 6);
    e.ph += dt * (e.st === MOVE ? 7 : 2);
    if (e.st === DOOM) continue;
    if (state === 'over' && e.st !== UNDER && overT > 0.9 + (i % 9) * 0.13) {
      e.st = UNDER;
      e.t = 0;
      ripple(e.x, e.y, 1);
    }
    if (e.st === UNDER) {
      under(e, dt);
      continue;
    }
    if (e.st === RISE) e.sink = 1 - clamp(e.t / (e.ty === 4 ? 2.3 : 0.7), 0, 1);
    else e.sink = Math.max(0, e.sink - dt * 2.6);
    const marked = e.cuts > 0;
    if (marked) e.heat += dt;
    if (guarding(e)) {
      const w = Math.atan2(P.y - e.y, P.x - e.x) - e.g,
        q = Math.atan2(Math.sin(w), Math.cos(w));
      e.g += clamp(q, -1.8 * dt, 1.8 * dt);
    }
    const fv = marked ? Math.min(1.95, 1.3 + e.heat * 0.07) : 1;
    const dx = P.x - e.x,
      dy = P.y - e.y,
      d = Math.hypot(dx, dy) || 1;
    let tx = 0,
      ty = 0;
    if (e.st === RISE) {
      if (e.ty === 4 ? omen <= 0 : e.t > 0.75) {
        e.st = MOVE;
        e.t = 0;
      }
    } else if (e.st === MOVE) {
      e.cd -= dt * fv * haste;
      const ux = dx / d,
        uy = dy / d,
        near = (e.ty === 4 && lord().keep) || T.keep,
        a = d > near + 25 ? 1 : d < near - 45 ? -0.8 : 0,
        sp = T.sp * fv * (1 + Math.min(0.55, wave * 0.024));
      tx = (ux * a - uy * e.orb * 0.42) * sp;
      ty = (uy * a + ux * e.orb * 0.42) * sp;
      if (
        e.cd <= 0 &&
        d < T.range &&
        (winding < tokens || marked) &&
        state === 'play' &&
        !det.on &&
        P.inv < 0.6 &&
        Math.abs(e.x - cam.x) < VW * 0.43 &&
        Math.abs(e.y - cam.y) < VH * 0.54
      ) {
        if (e.ty === 4 && lord().dive && Math.random() < lord().dive * (e.hp < bossMax() * 0.6 ? 1.8 : 1)) {
          e.st = UNDER;
          e.t = 0;
          e.trail = 0;
          sAt(e.x, 'sink');
          ripple(e.x, e.y, 2.4);
          splash(e.x, e.y, 16, 200);
          continue;
        }
        e.st = WIND;
        e.t = 0;
        if (!marked) winding++;
        e.ax = ux;
        e.ay = uy;
        e.struck = false;
        if (e.ty === 4) {
          const r = Math.random(),
            v = bossV();
          e.atk = bossMove(v, r, d, raging(e));
          e.wind = [0.72, 1, 0.95, 0.85, 1.05, 1.15, 0.9, 1.05, 1.1][e.atk];
        } else e.wind = T.wind;
        e.wind /= (marked ? 1.12 : 1) * (1 + (haste - 1) * 0.7);
        sAt(e.x, 'wind', e.atk);
      }
    } else if (e.st === WIND) {
      if (e.t < e.wind * 0.6) {
        const k = damp(9, dt);
        e.ax += (dx / d - e.ax) * k;
        e.ay += (dy / d - e.ay) * k;
        const q = Math.hypot(e.ax, e.ay) || 1;
        e.ax /= q;
        e.ay /= q;
      }
      if (e.t >= e.wind) {
        e.st = STRIKE;
        e.t = 0;
        if (e.atk === 0) sAt(e.x, 'lunge');
        else if (e.atk === 1) {
          for (let j = 0; j < AR.length; j++) {
            const a = AR[j];
            if (!a.on) {
              a.on = true;
              a.x = e.x + e.ax * 22;
              a.y = e.y + e.ay * 22;
              a.vx = e.ax * 730;
              a.vy = e.ay * 730;
              a.t = 0;
              break;
            }
          }
          sAt(e.x, 'arrow');
        } else if (e.atk === 2 || e.atk === 8) {
          const R = e.ty === 4 ? 200 : T.len;
          sAt(e.x, 'slam');
          shake(0.4);
          ripple(e.x, e.y, 3.2);
          ripple(e.x, e.y, 2, R * 0.6);
          splash(e.x, e.y, 28, 330);
          if (d < R + 8) hurt(dx, dy, 1);
          if (e.atk === 8) ringFrom(e.x, e.y, 560, 60);
        } else if (e.atk >= 4) bossCast(e);
        else {
          sAt(e.x, 'bell');
          ripple(e.x, e.y, 1.8);
          let twin = false;
          for (let j = 0; j < RG.length; j++) {
            const r = RG[j];
            if (!r.on) {
              r.on = true;
              r.x = e.x;
              r.y = e.y;
              r.r = 20;
              r.max = e.ty === 4 ? 680 : 500;
              r.hit = false;
              if (e.ty === 4 && lord().twin && !twin) {
                twin = true;
                r.r = -120;
                continue;
              }
              break;
            }
          }
        }
      }
    } else if (e.st === STRIKE) {
      if (e.atk === 0) {
        const L = e.ty === 4 ? 370 : T.len,
          v = L / 0.16,
          ox = e.x,
          oy = e.y;
        e.x += e.ax * v * dt;
        e.y += e.ay * v * dt;
        if (!e.struck && segD2(P.x, P.y, ox, oy, e.x, e.y) < Math.pow(T.r + 15, 2)) {
          e.struck = true;
          hurt(e.ax, e.ay, 1);
        }
      }
      if (e.t > 0.16) {
        e.st = REST;
        e.t = 0;
        const chain = e.ty === 4 && (lord().chain || e.hp < (roam ? bossMax() * 0.4 : 9)) && Math.random() < (lord().chain || 0.5);
        e.wind = chain ? 0.12 : e.ty === 2 ? 1.05 : 0.6;
        e.cd = chain ? 0 : T.cd * rnd(0.75, 1.3);
        ripple(e.x, e.y, 0.8);
      }
    } else if (e.st === REST && e.t > e.wind) {
      e.st = MOVE;
      e.t = 0;
    }
    if (e.st !== RISE)
      for (let j = 0; j < E.length; j++) {
        const o = E[j];
        if (j === i || !o.on) continue;
        const sx = e.x - o.x,
          sy = e.y - o.y,
          s = sx * sx + sy * sy,
          m = TY[o.ty].r + T.r + 18;
        if (s < m * m && s > 0.01) {
          const q = Math.sqrt(s),
            f = (m - q) * 6;
          tx += (sx / q) * f;
          ty += (sy / q) * f;
        }
      }
    const k = damp(7, dt);
    e.vx += (tx - e.vx) * k;
    e.vy += (ty - e.vy) * k;
    e.x = clamp(e.x + e.vx * dt, -AW, AW);
    e.y = clamp(e.y + e.vy * dt, -AH, AH);
  }
  for (let i = 0; i < AR.length; i++) {
    const a = AR[i];
    if (!a.on) continue;
    a.t += dt;
    const ox = a.x,
      oy = a.y;
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    if (segD2(P.x, P.y, ox, oy, a.x, a.y) < 400 && P.inv <= 0 && P.dash < 0 && !det.on) {
      a.on = false;
      hurt(a.vx, a.vy);
    } else if (a.t > 1.7 || Math.abs(a.x) > AW + 260 || Math.abs(a.y) > AH + 260) {
      a.on = false;
      ripple(a.x, a.y, 0.6);
    }
  }
  for (let i = 0; i < RG.length; i++) {
    const r = RG[i];
    if (!r.on) continue;
    r.r += 290 * dt;
    const q = Math.hypot(P.x - r.x, P.y - r.y);
    if (!r.hit && Math.abs(q - r.r) < 13) {
      if (P.dash >= 0 || P.inv > 0) r.hit = P.dash >= 0;
      else {
        r.hit = true;
        hurt(P.x - r.x, P.y - r.y);
      }
    }
    if (r.r > r.max) r.on = false;
  }
  // spawns & wave flow
  if (phase === 'fight' && state === 'play') {
    if (spI < spN) {
      if (omen <= 0) spT -= dt;
      const cap = Math.min(17, 4 + Math.floor(wave * 1.3));
      if (spT <= 0 && alive < cap && spawnOne(spawn[spI])) {
        spI++;
        spT = rnd(0.3, 0.95) * Math.max(0.5, 1 - wave * 0.03);
      }
    } else if (alive === 0 && !det.on) {
      phT += dt;
      if (phT > 0.9) {
        for (let i = 0; i < AR.length; i++) AR[i].on = false;
        for (let i = 0; i < RG.length; i++) RG[i].on = false;
        for (const h of HZ) h.on = false;
        for (let i = 0; i < EC.length; i++) EC[i].on = false;
        P.drawn = false;
        const out = !roam && !won && wave % 5 === 0 && !bossDone && ['ferryOut', 'tideOut', 'emperorOut'][bossV()],
          then = roam ? stepDone : wave === LAST && !won ? () => playScene(finale(), dawn) : offerBoons;
        bossDone = true;
        if (out) playScene(out, then);
        else then();
      }
    } else phT = 0;
  } else if (phase === 'go' && roam) restWay(dt);
  else if (phase === 'go') {
    phT += dt;
    if (phT > 1.15 && state === 'play') {
      for (let i = 0; i < 3; i++) LAN[i].on = false;
      toWave();
    }
  }
  intensity += ((phase === 'fight' ? clamp(0.3 + alive * 0.045 + (boss ? 0.35 : 0) + pend * 0.02, 0, 1) : 0) - intensity) * damp(1.5, dt);
}
function tally() {
  let c = 0,
    r = 0,
    b = 0;
  for (let i = 0; i < E.length; i++) {
    const e = E[i];
    if (e.on && e.cuts > 0) {
      c += e.cuts;
      b += 30 * e.cuts;
      if (e.cuts >= e.hp) {
        r++;
        b += TY[e.ty].val;
      }
    }
  }
  if (!det.on) {
    pend = c;
    ready = r;
  }
  inMoon = Math.hypot(P.x - moon.x, P.y - moon.y) < moon.r;
  stake = Math.round(b * c * (inMoon ? 2 : 1) * nightWorth());
}
function updFx(dt, raw) {
  for (let i = 0; i < PT.length; i++) {
    const p = PT[i];
    if (!p.on) continue;
    p.t += dt;
    if (p.t > p.m) {
      p.on = false;
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    if (p.k === 0) {
      p.vz -= 620 * dt;
      if (p.z < 0) p.on = false;
    } else if (p.k === 1) {
      p.vz -= 150 * dt;
      const q = damp(2.6, dt);
      p.vx -= p.vx * q;
      p.vy -= p.vy * q;
      p.vx += Math.sin(p.t * 7 + i) * 50 * dt;
      if (p.z < 0) {
        p.z = 0;
        p.vz = 0;
      }
    } else {
      const q = damp(7, dt);
      p.vx -= p.vx * q;
      p.vy -= p.vy * q;
    }
  }
  for (let i = 0; i < NR; i++) {
    const r = RP[i];
    if (r.w > 0.004) {
      r.r += 195 * dt;
      r.w -= r.w * damp(2.3, dt);
    } else r.w = 0;
  }
  for (const o of GR) o.t += dt;
  for (let i = 0; i < CO.length; i++) {
    const c = CO[i];
    if (c.on) {
      c.t += dt;
      if (c.t > 1.1) c.on = false;
    }
  }
  for (let i = 0; i < LN.length; i++) {
    const l = LN[i];
    if (!l.on) continue;
    l.t += dt;
    if (l.rel >= 0) {
      l.rel += dt;
      if (l.rel > 0.42) l.on = false;
    }
  }
  for (let i = 0; i < TX.length; i++) {
    const t = TX[i];
    if (t.on) {
      t.t += dt;
      if (t.t > t.m) t.on = false;
    }
  }
  for (let i = 0; i < 3; i++) LAN[i].t += dt;
  banT += dt;
  hurtFx = Math.max(0, hurtFx - raw * 1.8);
  healN = Math.max(0, healN - dt);
  shown += (score - shown) * damp(9, raw);
  if (Math.abs(score - shown) < 1) shown = score;
  moon.a += dt * 0.075;
  {
    const T = state === 'title',
      S = P.still > 0,
      q = damp(T ? 30 : S ? 7 : 1.6, dt),
      mx = T ? 0 : S ? P.x : Math.sin(moon.a * 1.3) * 520,
      my = T ? -560 : S ? P.y : Math.sin(moon.a * 1.9 + 0.6) * 230;
    moon.x += (mx - moon.x) * q;
    moon.y += (my - moon.y) * q;
  }
  moon.r += ((roam && !found(SK.moon) ? 0 : 205) * (1 + 0.25 * bn[5]) - moon.r) * damp(3, dt);
  updScarf(dt);
}
function updCam(dt) {
  let tx = P.x,
    ty = P.y - 24,
    z = 1;
  let q = hudA < 0.9 ? 2.6 : 6.5;
  if (state === 'title') {
    z = 1;
    tx = 0;
    ty = 0;
    q = 30;
  } else if (state === 'dawn') {
    tx = P.x;
    ty = P.y + VH * 0.14;
    z = 1.12;
    q = 1.4;
  } else {
    const a = (M.x * DPR) / W - 0.5,
      b = (M.y * DPR) / H - 0.5;
    if (roam) {
      tx += clamp(M.wx - P.x, -500, 500) * 0.16;
      ty += clamp(M.wy - P.y, -400, 400) * 0.16;
    } else if (!M.touch && phase !== 'boon') {
      tx += a * 150;
      ty += b * 110;
    }
    if (P.dash >= 0) {
      tx += P.dx * 50;
      ty += P.dy * 50;
    }
    z = 1 + 0.13 * P.sheath - (boss ? 0.05 : 0) - Math.min(0.05, pend * 0.004);
    if (det.on && det.frame) {
      tx = det.fx;
      ty = det.fy;
      z = det.fz;
    } else if (omen > 0 && boss) {
      tx = lerp(P.x, boss.x, 0.8);
      ty = lerp(P.y, boss.y, 0.8) - 50;
      z = 1.16;
      q = 2.4;
    }
    if (P.dead) {
      tx = P.x;
      ty = P.y + VH * 0.1;
      z = 1.3;
      q = 1.6;
    }
    const lx = Math.max(0, AW + 230 - VW / 2),
      ly = Math.max(VW < 1000 ? 340 : 0, AH + 210 - VH / 2);
    if (!P.dead && !det.on) {
      tx = clamp(tx, -lx, lx);
      ty = clamp(ty, -ly, ly);
    }
  }
  const k = damp(q, dt);
  cam.x += (tx - cam.x) * k;
  cam.y += (ty - cam.y) * k;
  cam.z += (z - cam.z) * damp(P.dead ? 1.4 : P.sheath > 0 ? 5 : omen > 0 ? 2 : 8, dt);
  const ax = -260 * cam.sx - 20 * cam.vx,
    ay = -260 * cam.sy - 20 * cam.vy;
  cam.vx += ax * dt;
  cam.vy += ay * dt;
  cam.sx += cam.vx * dt;
  cam.sy += cam.vy * dt;
  cam.tr = Math.max(0, cam.tr - dt * 2.2);
}
function mood(dt) {
  const big = det.on && det.frame,
    over = state === 'over';
  const h =
    state === 'title' || state === 'dawn'
      ? 0
      : P.still > 0
        ? 1
        : over || big
          ? 1
          : omen > 0
            ? 0.95
            : Math.max(Math.min(0.94, pend * 0.105), P.sheath > 0 ? 0.5 + 0.5 * P.sheath : 0);
  hush += (h - hush) * damp(h > hush ? 4.5 : 0.9, dt);
  const k = over ? 0.6 : P.still > 0 ? 0.72 : det.on ? (big ? (det.t < 0 ? 1 : 0.8) : 0.35) : omen > 0 ? 0.72 : P.sheath * 0.5;
  ink += (k - ink) * damp(over ? 1.2 : k > ink ? 7 : 2.6, dt);
  if (slice >= 0) {
    slice += dt;
    if (slice > 0.95) slice = -1;
  }
}
let hatT = 0;
function update(raw) {
  time += raw;
  if (state === 'dawn') overT += raw;
  {
    const q = damp(0.9, raw);
    palTo(act, q);
    wx += (act - wx) * q;
  }
  hudA += ((state === 'play' && time > 0 ? 1 : 0) - hudA) * damp(2.2, raw);
  if (state === 'over') {
    overT += raw;
    slow = lerp(0.22, 0.6, clamp(overT / 2, 0, 1));
    if (overT > 1.7 && !$('over').classList.contains('on')) show('over');
    hatT -= raw;
    if (overT > 1.2 && hatT <= 0) {
      hatT = 1.7;
      ripple(P.x - 20, P.y, 0.55);
    }
  } else slow += (1 - slow) * damp(5, raw);
  if (omen > 0) {
    omen -= raw;
    if (buf > 0 && omen < 1.2) omen = 0;
    buf = 0;
    if (omen <= 0) {
      omen = 0;
      banT = Math.max(banT, 1.5);
      S.wave();
    }
  }
  let dt = raw * slow;
  if (stop > 0) {
    stop -= raw;
    dt = 0;
    if (buf > 0) buf = Math.max(buf, 0.05);
  }
  if (dt > 0) {
    // a slipped blade slows the world more than it slows you
    if (state === 'play' && phase === 'draw') updDraw(raw);
    else if (state === 'play') {
      updPlayer(raw * lerp(slow, 1, 0.65));
      updEcho(dt);
      if (arms.ring) updTolls(dt);
      tally();
    }
    if (det.on) {
      det.t += dt;
      if (det.cut && det.t > -0.24) {
        det.cut = false;
        slice = 0;
        S.part();
      }
      while (det.on && det.t >= det.gap) {
        det.t -= det.gap;
        if (det.i < det.n) {
          pop(dl[det.i], det.i);
          det.gap = gapAt(++det.i);
          if (stop > 0) break;
        } else endDet();
      }
    }
    if (P.still > 0) {
      for (let i = 0; i < E.length; i++) E[i].hit = Math.max(0, E[i].hit - dt * 6);
    } else if (state !== 'title') updEnemies(det.on ? (det.t < 0 ? 0 : dt * 0.15) : dt);
    if (state === 'play') tally();
    if (P.recoil > 0 && state === 'over') {
      P.recoil -= dt;
      P.x = clamp(P.x + P.vx * dt, -AW, AW);
      P.y = clamp(P.y + P.vy * dt, -AH, AH);
      P.vx *= 1 - damp(5, dt);
      P.vy *= 1 - damp(5, dt);
    }
  }
  mood(raw);
  if (P.still <= 0 && dt > 0) updPads(dt);
  updFx(det.on && det.t < 0 ? dt * 0.06 : dt, raw);
  updCam(raw);
  if (state === 'title' && Math.random() < raw * 0.7) ripple(rnd(-700, 700), rnd(-400, 400), rnd(0.3, 0.8));
}
