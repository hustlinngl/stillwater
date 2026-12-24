/* ───────────── the fight, staged ───────────── */
const scene3 = new THREE.Scene();
const actorsG = new THREE.Group();
let village = null,
  gate = null,
  roofs = null,
  lights = null,
  setLights = () => {},
  scarf3 = null;
function envMesh(ge) {
  const u = ownU();
  u.uB = { value: BN.map(() => new THREE.Matrix4()) };
  const m = figSet(u),
    G = new THREE.Group();
  for (const k of ['fill', 'refl']) {
    const o = new THREE.Mesh(ge, m[k]);
    o.frustumCulled = false;
    if (k === 'refl') o.renderOrder = -4;
    G.add(o);
  }
  G.gone = u.uGone;
  return G;
}
function buildWorld() {
  village = new THREE.Group();
  const lg = lightsGeo();
  village.add((gate = envMesh(gateGeo())), (roofs = envMesh(roofGeo())), (lights = envMesh(lg)));
  setLights = (n) => lg.setDrawRange(0, Math.round(n) * lg.each);
  scarf3 = new Ribbon(SF.length, RED);
  scene3.add(skyMesh(), waterMesh(), village, actorsG, scarf3.mesh, strokes.mesh, decals.mesh, scraps.mesh);
}
// actors are borrowed by kind and handed back when their owner leaves the stage
const FREE = Object.create(null);
function borrow(kind) {
  const a = (FREE[kind] || (FREE[kind] = [])).pop() || new Actor(kind);
  a.fresh = true;
  a.b.wep.scale.setScalar(1);
  a.root.rotation.set(0, 0, 0);
  a.u.uFl.value.w = a.u.uGl.value.w = 0;
  a.u.uWl.value = 1;
  a.u.uGone.value = 0;
  a.u.uOff.value.set(0, 0, 0);
  a.clip(false);
  a.fill.visible = a.refl.visible = a.shade.visible = a.group.visible = true;
  return a;
}
function giveBack(a) {
  if (a.group.parent) a.group.parent.remove(a.group);
  FREE[a.kind].push(a);
}
let hero3 = null,
  hat3 = null,
  heroYaw = 0;
const lotus3 = [],
  lan3 = [];
const VS = [1.06, 1.06, 1.12, 1.08, 1.5, 1.1],
  TALL = [98, 116, 112, 100, 150, 104];
const KIND = ['ronin', 'archer', 'oni', 'monk', '', 'warden'],
  BKIND = ['ferry', 'tide', 'emperor'],
  KTALL = { ronin: 98, archer: 116, oni: 112, monk: 100, warden: 104, ferry: 150, tide: 150, emperor: 150 };
const angTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
const fr = (v) => v - Math.floor(v);
const neck = V3(0, 82, 0);
// the scarf: a chain that remembers where you were
function chain(C, nx, ny, nz, yaw, dt, wind, breeze = 34) {
  for (let i = 0; i < C.length; i++) {
    const s = C[i];
    if (i === 0) {
      s.x = nx;
      s.y = nz;
      s.z = ny;
      continue;
    }
    s.x += (-Math.sin(yaw) * 70 * wind + Math.sin(time * 2.6 + i * 0.7) * 22 + breeze) * dt;
    s.y += (-Math.cos(yaw) * 70 * wind + Math.cos(time * 2.1 + i * 0.6) * 20) * dt;
    s.z += (-40 + Math.sin(time * 3.6 - i * 0.7) * 44) * dt;
    const q = C[i - 1],
      dx = s.x - q.x,
      dy = s.y - q.y,
      dz = s.z - q.z,
      d = Math.hypot(dx, dy, dz) || 1,
      m = 7.6;
    if (d > m || d < m * 0.6) {
      s.x = q.x + (dx / d) * m;
      s.y = q.y + (dy / d) * m;
      s.z = q.z + (dz / d) * m;
    }
    if (s.z < 4) s.z = 4;
  }
}
const updScarf = (dt) => chain(SF, neck.x, neck.y, neck.z, heroYaw, dt, 1, state === 'title' || state === 'extras' ? 130 : 34); // the title stands in the wind
const layScarf = (R, C, w, cam) =>
  R.lay(
    C.map((s) => ({ x: s.x, y: s.z, z: s.y })),
    w,
    cam,
  );
function drawHero3(dt) {
  if (!hat3) {
    hat3 = borrow('hat');
    hat3.group.visible = false;
    actorsG.add(hat3.group);
  }
  const as = heroKind(); // what you wear is what you see
  if (!hero3 || hero3.kind !== as) {
    if (hero3) giveBack(hero3);
    hero3 = borrow(as);
    actorsG.add(hero3.group);
  }
  const a = hero3,
    dash = P.dash >= 0,
    HP = POSE.hero,
    low = state === 'title' || state === 'extras',
    dressed = low && page === 'way'; // turned towards you, weapon in hand
  let want = heroYaw;
  if (low) want = dressed ? 0.42 + Math.sin(time * 0.4) * 0.3 : 2.7;
  else if (dash || P.after > 0) want = Math.atan2(P.dx, P.dy);
  else if ((roam || !M.touch) && Math.hypot(M.wx - P.x, M.wy - P.y) > 20 && !P.dead) want = Math.atan2(M.wx - P.x, M.wy - P.y);
  heroYaw = angTo(heroYaw, want, damp(dash ? 40 : low ? 3.4 : 8, dt));
  let p = HP.idle,
    k = 11;
  if (dressed) k = 6;
  else if (P.dead || P.recoil > 0) {
    p = HP.hurt;
    k = 26;
  } else if (dash) {
    p = HP.leap;
    k = 32;
  } else if (det.on) {
    p = HP.calm;
    k = 20;
  } else if (P.sheath > 0) {
    p = HP.sheathe;
    k = 16;
  } else if (P.land < 0.24 || (P.cool > 0 && pend > 0)) {
    // held cuts keep you low until they settle
    p = HP.land;
    k = 28;
  } else if (!P.drawn) p = HP.calm;
  a.pose(p, damp(k, dt));
  // the blade shortens into its scabbard
  const out = P.drawn || dash || dressed ? 1 - clamp(P.sheath, 0, 1) * 0.9 : 0;
  a.b.wep.scale.set(out > 0.05 ? 1 : 0.001, out > 0.05 ? 1 : 0.001, Math.max(0.001, out));
  a.b.x2.scale.copy(a.b.wep.scale);
  a.b.x2.rotation.copy(a.b.wep.rotation); // twin blades: the other hand does the same
  a.b.chest.rotation.x += Math.sin(time * 1.6) * 0.014;
  if (P.spin && dash) {
    const u = clamp(P.dash, 0, 1);
    a.b.hip.rotation.x += TAU * u * u * (3 - 2 * u);
  }
  const v = dash ? Math.sin(clamp(P.dash, 0, 1) * Math.PI) : 0,
    sk = P.dead ? sinkY() : 0;
  a.place(P.x, P.z * 1.4 - sk, P.y, heroYaw, 1.06, 1 - 0.1 * P.sq + 0.06 * v, dt);
  a.root.rotation.x = P.dead ? -0.8 * (1 - Math.exp(-overT * 1.5)) : 0;
  a.done();
  // hurt: fade in and out softly instead of strobing
  a.u.uGone.value = P.blink > 0 && P.flash <= 0 && !dash && state === 'play' ? 0.35 + 0.35 * Math.sin(time * 22) : 0;
  a.group.visible = sk < 118;
  a.u.uFl.value.set(0.88, 0.165, 0.184, P.flash * 0.7);
  // untouchable: the whole figure lights up
  view.shine = Math.max(0, view.shine - dt * 1.4);
  a.u.uGl.value.set(1, 1, 1, dash && P.safe ? 1 : view.shine);
  a.b.chest.getWorldPosition(neck);
  neck.y += 30;
  neck.x -= Math.sin(heroYaw) * 4;
  neck.z -= Math.cos(heroYaw) * 4;
  scarf3.mesh.visible = !P.dead || overT < 1.6;
  layScarf(scarf3, SF, 3.6, cam3);
  hat3.group.visible = P.dead && overT > 0.9;
  if (hat3.group.visible) {
    hat3.pose({}, 1);
    hat3.place(P.x - 14, 4 + Math.sin(time * 1.3) * 1.2 - 14 * clamp(1.6 - overT, 0, 1), P.y + 8, Math.sin(time * 0.4) * 0.2, 1.06);
    hat3.root.rotation.z = Math.sin(time * 0.9) * 0.05;
    hat3.done();
  }
}
function drawEnemy3(e, i, dt) {
  const kind = e.ty === 4 ? (roam ? chief.kind : BKIND[Math.max(0, bossV())]) : KIND[e.ty];
  if (!e.m || e.m.kind !== kind) {
    if (e.m) giveBack(e.m);
    e.m = borrow(kind);
    actorsG.add(e.m.group);
    e.seen = 0;
  }
  const a = e.m;
  if (e.seen !== e.uid) {
    e.seen = e.uid;
    a.fresh = true;
    e.yaw = Math.atan2(P.x - e.x, P.y - e.y);
  }
  const T = TY[e.ty],
    s = (e.s = (e.ty === 4 && roam && chief.s ? chief.s : VS[e.ty]) * (e.big ? 1.3 : 1)),
    tall = e.ty === 4 && roam ? KTALL[kind] : TALL[e.ty],
    mk = e.cuts > 0,
    PS = POSE[kind],
    u = clamp(e.t / e.wind, 0, 1),
    danger = e.st === WIND && u > 0.6;
  let want = Math.atan2(P.x - e.x, P.y - e.y);
  if (e.st === WIND || e.st === STRIKE) want = Math.atan2(e.ax, e.ay);
  if (e.ty === 5 && e.st !== STRIKE && e.st !== REST) want = Math.atan2(Math.cos(e.g), Math.sin(e.g));
  e.yaw = angTo(e.yaw, want, damp(e.st === STRIKE ? 40 : 7, dt));
  let p = PS.idle,
    k = 7;
  if (e.st === WIND) {
    p = mix(PS.idle, e.atk === 4 && PS.decree ? PS.decree : PS.wind, Math.min(1, u * 1.7));
    k = 16;
  } else if (e.st === STRIKE || (e.st === REST && e.t < 0.28)) {
    p = PS.hit;
    k = 34;
  }
  a.pose(p, damp(k, dt));
  const w = Math.sin(e.ph);
  a.b.chest.rotation.z += w * 0.025;
  a.b.head.rotation.z -= w * 0.03;
  if (kind === 'tide') sway(a);
  if (kind === 'emperor') spears(a);
  // the Ferryman swims with only his hat showing
  const deep = e.st === UNDER && kind === 'ferry' && state !== 'over' ? 0.79 : 1,
    sk = Math.min(e.sink, deep) ** 2,
    jx = e.st === DOOM ? Math.sin(time * 70 + e.ph) * 1.4 : 0;
  a.group.visible = e.sink < 1 || deep < 1;
  a.place(e.x + jx, -sk * tall * s * 1.04, e.y, e.yaw, s, 1, dt);
  a.done();
  a.u.uFl.value.set(1, 1, 1, clamp(e.hit * 1.2 - 0.3, 0, 0.9));
  const gl = a.u.uGl.value;
  gl.w += ((danger ? 1 : 0) - gl.w) * damp(danger ? 26 : 9, dt);
  if (e.st === UNDER && state !== 'over') decal(2, e.x, e.y, 54, 54, 0, RED, 0, 0.8, 2.4);
  if (guarding(e)) decal(5, e.x, e.y, 50 * s, 50 * s, e.g, WHITE, 0, 0.8, 0.95);
  if (e.big && e.sink < 0.5) scrap(e.x, tall * s + 34 + Math.sin(time * 2.2) * 3, e.y, 5, 5, Math.PI / 4, '#ffe6b4', 1); // a small light: this one carries something
  if (mk && e.sink < 0.5) {
    // a held cut is a line of light that has not finished happening
    const n = Math.min(e.cuts, 12),
      L = e.ty === 4 ? 62 : 38 * s,
      y = tall * s * 0.52,
      c = det.on || ink > 0.4 ? RED : WHITE,
      z = e.y + T.r * 0.8;
    for (let j = 0; j < n; j++) {
      const q = e.ang + j * 0.83 + 0.5,
        cs = Math.cos(q) * L,
        sn = Math.sin(q) * L,
        yy = y + (j - (n - 1) / 2) * 9;
      stroke(e.x - cs, yy - sn, z, e.x + cs, yy + sn, z, 9, c, 1, 0.7);
      stroke(e.x - cs, yy - sn, z, e.x + cs, yy + sn, z, 1.5, c);
    }
  }
  // how many cuts are left, only when it matters
  if (e.hp > 1 && e.hp < 13 && e.sink <= 0 && e.ty !== 4 && state === 'play' && (mk || Math.hypot(e.x - P.x, e.y - P.y) < 190))
    for (let j = 0; j < e.hp; j++)
      scrap(e.x + (j - (e.hp - 1) / 2) * 12, tall * s + 16, e.y, 3, 3, 0, j < e.cuts ? RED : 'hud', j < e.cuts ? 1 : 0.55);
}
function sway(a) {
  a.b.x1.rotation.z = Math.sin(time * 1.1) * 0.12;
  a.b.x2.rotation.z = -0.3 + Math.sin(time * 0.9) * 0.14;
  a.b.x3.rotation.z = 0.3 + Math.sin(time * 1.0 + 1) * 0.14;
  a.b.x4.rotation.z += Math.sin(time * 1.4) * 0.05;
}
function spears(a) {
  a.b.x3.position.y = Math.sin(time * 1.1) * 3;
  a.b.x4.position.y = Math.sin(time * 1.1 + 1.6) * 3;
  a.b.x1.rotation.z = time * 0.1;
}
// a body that has been told it is dead: two halves, parting along the cut, given back to the mist
const corpse3 = new Map();
function drawCorpses3() {
  for (const c of CO) {
    let q = corpse3.get(c);
    if (q && (!c.on || q[0].kind !== c.kind || c.t < q.t)) {
      q.forEach(giveBack);
      corpse3.delete(c);
      q = null;
    }
    if (!c.on) continue;
    const s = c.s || VS[c.ty];
    if (!q) {
      q = [borrow(c.kind), borrow(c.kind)];
      for (const a of q) {
        actorsG.add(a.group);
        a.pose(POSE[c.kind].idle, 1);
        a.place(c.x, 0, c.y, c.yaw, s);
        a.done();
      }
      corpse3.set(c, q);
    }
    q.t = c.t;
    const u = c.t / 1.1,
      sl = (1 - Math.pow(1 - u, 3)) * 26 * s,
      dx = Math.cos(c.ang),
      dz = Math.sin(c.ang),
      lean = 0.85 + (c.ph % 1) * 0.3,
      nx = -dz * Math.cos(lean),
      ny = Math.sin(lean),
      nz = dx * Math.cos(lean),
      d = nx * c.x + ny * TALL[c.ty] * s * 0.52 + nz * c.y;
    q.forEach((a, i) => {
      const k = i ? -1 : 1;
      a.clip(true, nx * k, ny * k, nz * k, d * k);
      a.u.uGone.value = clamp(u * 1.5 - 0.5, 0, 1);
      a.u.uOff.value.set(dx * sl * k, -(i ? u * u * 110 * s : u * u * 40 * s), dz * sl * k);
    });
  }
}
function drawPads3() {
  LOTUS.forEach((p, i) => {
    let a = lotus3[i];
    if (!a) {
      a = lotus3[i] = borrow('lotus');
      a.pose({}, 1);
      a.shade.visible = false;
      actorsG.add(a.group);
    }
    const o = clamp(p.open, 0, 1);
    a.place(p.x, 0.4 - p.dip * 2 - (1 - view.pads) * 30, p.y, p.a + Math.sin(time * 0.3 + p.a) * 0.06, 1.06 + p.dip * 0.1);
    a.b.x1.scale.set(0.15 + 0.85 * o, 0.3 + 0.7 * o, 0.15 + 0.85 * o);
    a.b.x2.scale.set(0.15 + 0.85 * o, 0.3 + 0.7 * o, 0.15 + 0.85 * o);
    a.b.x3.scale.setScalar(Math.max(0.01, 1 - o * 1.5));
    a.done();
    a.group.visible = view.title < 0.98 && view.pads > 0.02;
    a.u.uGone.value = clamp(view.title * 1.6, 0, 1);
    if (p.cd <= 0 && view.title < 0.3) {
      const u = 0.5 + 0.5 * Math.sin(time * 1.6 + p.a);
      decal(2, p.x, p.y, 34 + u * 5, 34 + u * 5, 0, WHITE, 0, 0.42 - u * 0.22, 1.5);
    }
  });
  for (let i = 0; i < 3; i++) {
    const L = LAN[i];
    let a = lan3[i];
    if (!a) {
      a = lan3[i] = borrow('lantern');
      a.pose({}, 1);
      actorsG.add(a.group);
    }
    const k = !L.on ? 0 : L.taken ? clamp(1 - L.t * 2.5, 0, 1) : clamp(L.t * 1.6, 0, 1);
    a.group.visible = k > 0.02;
    if (!a.group.visible) continue;
    a.u.uGone.value = 1 - k;
    a.place(L.x, 1 + Math.sin(time * 1.4 + L.x) * 1.4 - (1 - k) * 26, L.y, 0, 1.25);
    a.done();
  }
}
function telegraphs3() {
  for (const e of E) {
    if (!e.on || e.st !== WIND) continue;
    const u = clamp(e.t / e.wind, 0, 1),
      T = TY[e.ty],
      L = e.ty === 4 ? 370 : T.len,
      a = Math.atan2(e.ay, e.ax),
      al = clamp(e.t * 7, 0, 1);
    if (e.atk === 0) decal(0, e.x + (e.ax * L) / 2, e.y + (e.ay * L) / 2, L / 2, T.r * 0.95 + 3, a, RED, u, al, 0);
    else if (e.atk === 1) decal(0, e.x + e.ax * 460, e.y + e.ay * 460, 450, u > 0.6 ? 6 : 3.5, a, RED, u, al, 1);
    else if (e.atk === 2 || e.atk === 8) {
      const R = e.ty === 4 ? 200 : T.len;
      decal(1, e.x, e.y, R, R, 0, RED, u, al);
      if (e.atk === 8) decal(2, e.x, e.y, R + 26 * u, R + 26 * u, 0, RED, 0, al, 2.4); // and a ring will follow
    } else if (e.atk === 4) decal(2, P.x, P.y, 60 + 200 * (1 - u), 60 + 200 * (1 - u), 0, RED, 0, al, 2.4);
    else if (e.atk === 6 || e.atk === 7) {
      const v = e.atk === 7,
        n = (raging(e) ? 5 : 3) + (v ? 2 : 0);
      for (let i = 0; i < n; i++) {
        const q = a + (i - (n - 1) / 2) * (v ? 0.2 : 0.42);
        decal(0, e.x + Math.cos(q) * 450, e.y + Math.sin(q) * 450, 450, 4, q, RED, u, al, 1);
      }
    } else {
      decal(2, e.x, e.y, 24 + 90 * (1 - u), 24 + 90 * (1 - u), 0, RED, 0, al, 2.4);
      if (e.atk === 5) for (const p of chorus()) decal(2, p.x, p.y, 36 + 120 * (1 - u), 36 + 120 * (1 - u), 0, RED, 0, al, 2.4);
    }
  }
  for (const h of HZ) {
    if (!h.on || h.t < 0) continue;
    const c = Math.cos(h.a),
      s = Math.sin(h.a),
      cx = h.x + (c * h.L) / 2,
      cy = h.y + (s * h.L) / 2,
      u = clamp(h.t / h.wind, 0, 1);
    if (h.t < h.wind) decal(0, cx, cy, h.L / 2, h.w, h.a, RED, u, clamp(h.t * 7, 0, 1), 1);
    else {
      const v = (h.t - h.wind) / 0.3,
        q = lerp(-100, h.L + 420, v);
      stroke(h.x + c * (q - 420), 30, h.y + s * (q - 420), h.x + c * q, 30, h.y + s * q, h.spear ? 14 : 26, RED, 1, 0.8);
      stroke(h.x + c * (q - 420), 30, h.y + s * (q - 420), h.x + c * q, 30, h.y + s * q, h.spear ? 3 : 2, h.spear ? INK : WHITE);
    }
  }
  for (const r of RG)
    if (r.on && r.r > 6) {
      const al = clamp((r.max - r.r) / 110, 0, 1);
      decal(2, r.x, r.y, r.r + 10, r.r + 10, 0, RED, 0, al * 0.2, 20);
      decal(2, r.x, r.y, r.r + 1.5, r.r + 1.5, 0, RED, 0, al, 3);
    }
}
// your marks are white, except on the white pool
const mine = (x, y) => (Math.hypot(x - moon.x, y - moon.y) < moon.r ? INK : WHITE);
function drawAim3() {
  if (state !== 'play' || P.dead) return;
  const me = mine(P.x, P.y);
  if (inMoon && pend > 0) decal(2, moon.x, moon.y, moon.r + 9, moon.r + 9, 0, WHITE, 0, 0.9, 2);
  if ((roam || !M.touch) && P.dash < 0 && P.recoil <= 0 && P.sheath <= 0 && !det.on && omen <= 0) {
    const pad = !roam && (PAD.x || PAD.y),
      L = planLeap(true, pad ? PAD.x * 999 : M.wx - P.x, pad ? PAD.y * 999 : M.wy - P.y, 0, 0),
      full = L.len + SKID,
      x = clamp(P.x + L.dx * full, -AW, AW),
      y = clamp(P.y + L.dy * full, -AH, AH),
      al = P.cool > 0 ? 0.35 : 0.9,
      bad = leapRisk(L);
    for (let i = 2; i < 10; i++)
      decal(7, lerp(P.x, x, i / 10), lerp(P.y, y, i / 10), 1.5, 1.5, 0, mine(lerp(P.x, x, i / 10), lerp(P.y, y, i / 10)), 0, al * (i / 10));
    decal(2, x, y, 13, 13, 0, mine(x, y), 0, al, 1.7);
    if (bad) {
      // this leap ends here: a line, and a cross where the blow would find you
      const [bx, by] = bad,
        k = 9;
      for (const [w, c, t] of [
        [9, WHITE, 1],
        [1.7, RED, 2],
      ]) {
        stroke(P.x, 6, P.y, bx, 6, by, w, c, t);
        stroke(bx - k, 6, by - k, bx + k, 6, by + k, w, c, t);
        stroke(bx - k, 6, by + k, bx + k, 6, by - k, w, c, t);
      }
    }
    if (arms.shot && L.foe) for (let i = 2; i < 14; i++) decal(7, lerp(P.x, L.foe.x, i / 14), lerp(P.y, L.foe.y, i / 14), 1.8, 1.8, 0, WHITE, 0, al);
    if (L.foe) decal(2, L.foe.x, L.foe.y, TY[L.foe.ty].r * 1.5 + 12, TY[L.foe.ty].r * 1.5 + 12, 0, WHITE, 0, 0.9, 1.7);
  }
  if (P.lotus > 0) decal(6, P.x, P.y, 44, 44, 0, WHITE, P.lotus / LOTUS_TIME, 1, 2.6);
  for (let i = 0; i < P.flow; i++) {
    const a = Math.PI / 2 + (i - (P.flow - 1) / 2) * 0.32;
    decal(7, P.x + Math.cos(a) * 40, P.y + Math.sin(a) * 38, 2.2, 2.2, 0, WHITE, 0, P.dash >= 0 ? 1 : clamp(1.1 - P.land / 0.8, 0, 1));
  }
  // the weight of what you hold, settling
  if (pend > 0 && P.cool > 0.02 && P.dash < 0) decal(6, P.x, P.y, 34, 34, 0, me, 1 - P.cool / Math.max(0.05, P.heft), 0.9, 2.2);
  // now: a blow is landing here. leap and it cannot touch you, finish the sheathe and it is turned back
  if (P.dash < 0 && P.recoil <= 0 && !det.on && !P.calm && threatened())
    decal(2, P.x, P.y, 50 - Math.sin(time * 30) * 2, 50 - Math.sin(time * 30) * 2, 0, me, 0, 1, 2.6);
  if (P.sheath > 0) {
    decal(6, P.x, P.y, 62, 62, 0, me, Math.min(1, P.sheath), 1, 3);
    if (P.calm) decal(2, P.x, P.y, 72, 72, 0, me, 0, 0.9, 1.6);
  }
  if (P.still > 0) decal(6, P.x, P.y, 84, 84, 0, INK, P.still / P.stillMax, 1, 2);
}
function drawAir3() {
  for (const a of AR) {
    if (!a.on) continue;
    const ux = a.vx / 730,
      uy = a.vy / 730;
    stroke(a.x - ux * 150, CH, a.y - uy * 150, a.x + ux * 10, CH, a.y + uy * 10, 5, RED, 1, 0.9);
    stroke(a.x - ux * 34, CH, a.y - uy * 34, a.x + ux * 14, CH, a.y + uy * 14, 1.1, INK, 2);
  }
  const dark = det.on || ink > 0.4;
  for (const l of LN) {
    if (!l.on) continue;
    const k = l.rel < 0 ? 1 : clamp(1 - l.rel / 0.42, 0, 1),
      fresh = Math.max(0, 1 - l.t * 5);
    if (l.bad) {
      stroke(l.x0, CH, l.y0, l.x1, CH, l.y1, 1.1, WHITE, 0, k * 0.45);
      continue;
    }
    const c = dark ? RED : WHITE;
    stroke(l.x0, CH, l.y0, l.x1, CH, l.y1, 12 + fresh * 26, c, 1, (0.3 + fresh * 0.5) * k);
    stroke(l.x0, CH, l.y0, l.x1, CH, l.y1, 1.3 + fresh * 3.4 + (l.gold ? 1.4 : 0), c, 0, k);
  }
  for (const b of BR) if (b.on && b.r > 20) decal(2, b.x, b.y, b.r + 2, b.r + 2, 0, WHITE, 0, clamp((b.max - b.r) / 70, 0, 1), 3.4);
  for (const o of GR) {
    if (o.t > 0.7) continue;
    const u = o.t / 0.7,
      q = o.r * (1 - (1 - u) ** 3);
    decal(2, o.x, o.y, q + 2, q + 2, 0, WHITE, 0, (1 - u) ** 2, 1.6 + 4 * (1 - u));
  }
  for (let i = 0; i < PT.length; i++) {
    const p = PT[i];
    if (!p.on) continue;
    const u = 1 - p.t / p.m,
      y = p.z * 1.2 + 3;
    if (p.k === 0) scrap(p.x, y, p.y, p.s * 0.8, p.s * 0.8, 0, WHITE, Math.min(0.9, u * 2));
    else if (p.k === 1) {
      if (i % 2) continue; // half the scraps, twice the air
      const a = p.t * 3 + i;
      scrap(p.x, y, p.y, p.s * 0.85, p.s * (0.2 + 0.4 * Math.abs(Math.sin(a))), a, i % 4 ? RED : INK, Math.min(1, u * 2.4));
    } else stroke(p.x, y, p.y, p.x - p.vx * 0.045, y - p.vz * 0.045, p.y - p.vy * 0.045, p.s * 0.45, WHITE, 0, u);
  }
}
function camGame(dt) {
  const low = state === 'title' || state === 'extras';
  let pt = 42,
    zm = 1.24;
  if (det.on && det.frame) pt = 27;
  else if (omen > 0) pt = 17;
  else if (P.dead) pt = 16;
  else if (state === 'dawn') pt = 10;
  else if (phase === 'boon' && state === 'play') pt = 30;
  else if (P.sheath > 0) pt = 42 - 6 * P.sheath;
  if (VW < 1000) zm = 1.08;
  view.pitch += (pt - view.pitch) * damp(det.on ? 12 : 2.6, dt);
  view.title += ((low ? 1 : 0) - view.title) * (low ? 1 : damp(2, dt));
  const D = VH / 2 / Math.tan(15 * D2R) / (cam.z * zm),
    p = view.pitch * D2R,
    j = cam.tr * cam.tr * 7,
    cx = cam.x + cam.sx + (Math.sin(time * 71) + Math.sin(time * 47)) * j,
    cy = cam.y + cam.sy + (Math.sin(time * 63 + 2) + Math.sin(time * 53)) * j,
    q = view.title * view.title * (3 - 2 * view.title),
    // the menus: one figure, one great sun, and a lot of nothing. the camera glides from page to page
    to = posed(),
    glide = view.at && low && calmMotion === 1 ? damp(2.8, dt) : 1;
  if (low) view.at = to.map((v, i) => (view.at ? lerp(view.at[i], v, glide) : v));
  else if (view.title < 0.02) view.at = null;
  const at = view.at || to,
    X = [0, at[1], at[0]],
    Y = [0, at[3], 0];
  cam3.fov = 30;
  cam3.aspect = W / H;
  cam3.position.set(
    lerp(cx, X[0] + Math.sin(time * 0.1) * 16, q),
    lerp(30 + Math.sin(p) * D, X[1], q),
    lerp(cy + Math.cos(p) * D, X[2], q),
  );
  cam3.up.set(0, 1, 0);
  cam3.lookAt(lerp(cx, Y[0], q), lerp(30, Y[1], q), lerp(cy, Y[2], q));
  cam3.updateProjectionMatrix();
  // the whole picture slides aside for the words, so the gate stays square
  cam3.projectionMatrix.elements[8] -= at[2] * q;
  cam3.projectionMatrixInverse.copy(cam3.projectionMatrix).invert();
  cam3.updateMatrixWorld();
  GU.uFog.value.set(lerp(D * 1.04, 420, q), lerp(D * 2.3, 2300, q));
  // roofs belong to the horizon: gone from above, and everything steps back when the world goes white
  const down = view.pitch * (1 - q);
  roofs.gone.value = clamp((down - 11) / 9, ink * 0.9, 1);
  roofs.visible = roofs.gone.value < 0.99;
  // the floating lights belong to the title and the morning
  const lit = state === 'dawn' ? 1 : view.title;
  lights.visible = lit > 0.03;
  lights.gone.value = 1 - clamp(lit * 1.5, 0, 1);
  setLights(Math.ceil(prog.across / 10));
  gate.gone.value = ink * 0.72;
}
function drawWorld(dt) {
  GU.uT.value = time;
  GU.uCalm.value = clamp(Math.max(hush, P.sheath * 1.1), 0, 1);
  GU.uInk.value = clamp(ink, 0, 1);
  GU.uArena.value = 1;
  const low = state === 'title' || state === 'extras' || state === 'dawn';
  // the pool opens as the camera comes up from the title, rather than appearing
  view.pool += ((low ? 0 : 1) - view.pool) * damp(low ? 5 : 1.8, dt);
  view.pads += ((roam && !found(SK.lotus) ? 0 : 1) - view.pads) * damp(1.6, dt);
  GU.uMoon.value.set(moon.x, moon.y, view.pool < 0.02 ? 0 : moon.r * view.pool);
  GU.uSun.value.set(0, low ? 0.2 : 0.17, low ? 0.115 : 0.1, 1);
  for (let i = 0; i < 24; i++) GU.uR.value[i].set(RP[i].x, RP[i].y, RP[i].r, Math.min(1.3, RP[i].w));
  camGame(dt);
  if (!roam) aimPointer();
  decalY = 0;
  drawHero3(dt);
  drawPads3();
  E.forEach((e, i) => {
    if (e.on) drawEnemy3(e, i, dt);
    else if (e.m) {
      giveBack(e.m);
      e.m = null;
    }
  });
  drawCorpses3();
  telegraphs3();
  drawAim3();
  drawAir3();
  for (const b of [strokes, decals, scraps]) b.flush();
  if (!R3) return;
  R3.info.reset();
  if (snapReq) {
    snapReq = false;
    const v = _p.set(det.lx, CH, det.ly).project(cam3),
      vx = (v.x * 0.5 + 0.5) * GW,
      vy = (v.y * 0.5 + 0.5) * GH,
      w = _p.set(det.lx + Math.cos(det.la) * 60, CH, det.ly + Math.sin(det.la) * 60).project(cam3),
      a = Math.atan2((w.y * 0.5 + 0.5) * GH - vy, (w.x * 0.5 + 0.5) * GW - vx);
    lens3.material.uniforms.uSl.value.set(clamp(vx, GW * 0.2, GW * 0.8), clamp(vy, GH * 0.25, GH * 0.75), Math.cos(a), Math.sin(a));
    R3.setRenderTarget(rtSnap);
    R3.render(scene3, cam3);
  }
  const lu = lens3.material.uniforms;
  lu.uHurt.value = hurtFx * 0.7;
  if (slice >= 0) {
    const a = clamp(slice / 0.2, 0, 1),
      b = clamp((slice - 0.24) / 0.62, 0, 1),
      m = calmMotion < 1 ? 0 : GH / 900;
    lu.uSk.value.set(m * (11 * (1 - (1 - a) * (1 - a)) + b * b * 300), m * (2.5 * a + b * b * 560), m ? 1 - b * b * b : 1 - b, 1);
  } else lu.uSk.value.w = 0;
  present(scene3, cam3);
}
