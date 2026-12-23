/* ───────────── cinema: one camera, slow moves, real light ───────────── */
const stage3 = new THREE.Scene(),
  stageG = new THREE.Group(),
  camS = new THREE.PerspectiveCamera(30, 1, 6, 14000);
let villageS = null,
  scarfS = null;
const SFS = pool(11, () => ({ x: 0, y: 0, z: 0 }));
let cut = null,
  cutsOn = true,
  seen = {};
try {
  cutsOn = localStorage.getItem('stillwater.scenes') !== '0';
  seen = JSON.parse(localStorage.getItem('stillwater.seen') || '{}') || {};
  check = JSON.parse(localStorage.getItem('stillwater.check') || 'null');
  if (check && !(check.wave > 1 && Array.isArray(check.bn) && check.bn.length <= BOONS.length)) check = null;
} catch (e) {
  check = null;
}
const FADE = 0.45;
function playScene(id, then, force) {
  const s = SCENES[id];
  if (!R3 || (!force && (!cutsOn || ((s.minor || id === 'opening') && seen[id])))) return then();
  cut = { id, s, then, back: state, i: -1, t: 0, dur: 1, act: [], out: 0, first: 1 };
  state = 'cut';
  skipped = false;
  dropKeys();
  show('');
  cutShot();
}
function strike() {
  for (const q of cut.act) {
    giveBack(q.m);
    if (q.m2) giveBack(q.m2);
  }
  cut.act = [];
}
function cutShot() {
  const c = cut;
  strike();
  c.i++;
  const d = c.s.shots[c.i];
  if (!d) return cutEnd();
  c.t = 0;
  c.out = 0;
  const words = d.say ? d.say[1] : d.name ? d.name[1] : '';
  c.dur = Math.max(d.d || 0, 1.9 + words.length * 0.052);
  for (const a of d.a || []) {
    const q = { d: a, m: borrow(a.k) };
    if (a.split) q.m2 = borrow(a.k);
    c.act.push(q);
    if (a.k === 'hero') SFS.forEach((s, i) => ((s.x = a.p[0] + i * 6), (s.y = a.p[2] + i), (s.z = a.p[1] + 84 - i)));
  }
  if (d.s) S[d.s](1);
}
// a press hurries the shot along; it still leaves the way it would have
function cutNext() {
  if (!cut || cut.t < 0.35) return;
  const n = cut.s.shots[cut.i + 1];
  if (n && n.cut) cutShot();
  else cut.t = Math.max(cut.t, cut.dur - FADE);
}
let skipped = false; // one skip covers back-to-back scenes
function cutSkip() {
  if (!cut || !(cut.i || cut.t > 0.2)) return;
  skipped = true;
  cutEnd();
}
function cutEnd() {
  const c = cut;
  strike();
  cut = null;
  seen[c.id] = 1;
  if (c.id === 'last') {
    prog.done = 1;
    prog.across = SOULS;
    keep();
  }
  told = !skipped && c.s.shots.some((d) => d.name);
  try {
    localStorage.setItem('stillwater.seen', JSON.stringify(seen));
  } catch (e) {}
  palTo(act, 1);
  state = c.back === 'cut' ? 'play' : c.back;
  show(state === 'extras' || state === 'title' ? state : '');
  dropKeys();
  veil = 1;
  c.then();
}
let veil = 0; // a breath of fog when the camera changes hands
function cutUpdate(raw) {
  cut.t += raw;
  if (cut.t >= cut.dur) cutShot();
}
const gash = (x, y, z, c) => {
  const L = 40;
  stroke(x - L * 0.8, y - L * 0.55, z, x + L * 0.8, y + L * 0.55, z, 9, c, 1, 0.7);
  stroke(x - L * 0.8, y - L * 0.55, z, x + L * 0.8, y + L * 0.55, z, 1.5, c);
};
function cutDraw(dt) {
  if (!villageS) {
    villageS = village.clone();
    scarfS = new Ribbon(SFS.length, RED);
    stage3.add(skyMesh(), waterMesh(), villageS, stageG, scarfS.mesh);
  }
  const c = cut,
    d = c.s.shots[c.i],
    t = c.t,
    inkA = d.ink ? d.ink(t) : 0;
  stage3.add(strokes.mesh, decals.mesh, scraps.mesh);
  while (stageG.children.length) stageG.remove(stageG.children[0]);
  palTo(c.s.pal, 1);
  GU.uT.value = time;
  GU.uCalm.value = 0.25;
  GU.uInk.value = inkA;
  GU.uArena.value = 0;
  GU.uMoon.value.set(0, 0, 0);
  GU.uSun.value.set(...(d.sun || [0, 0.2, 0.115, 1]));
  GU.uFog.value.set(420, 2300);
  for (const v of GU.uR.value) v.w = 0;
  decalY = 0;
  let nr = 0;
  const wet = (x, z, r, w) => nr < 24 && GU.uR.value[nr++].set(x, z, r, w);
  let scarfOn = false;
  // camera first: cloth needs to know where it is seen from
  const wide = W / H,
    k = 1 - Math.exp(-t * 0.35),
    v = (i) => lerp(d.c[i], (d.to || d.c)[i], k * 1.6),
    fv = v(6) * D2R;
  camS.aspect = wide;
  // tall screens keep the subject by opening the lens
  camS.fov = Math.min(62, wide < 1.2 ? (2 * Math.atan((Math.tan(fv / 2) * 1.2) / wide)) / D2R : fv / D2R);
  camS.position.set(v(0), v(1), v(2));
  camS.lookAt(v(3), v(4), v(5));
  camS.updateProjectionMatrix();
  camS.updateMatrixWorld();
  for (const q of c.act) {
    const a = q.d,
      m = q.m,
      set = POSE[a.k] || {},
      late = a.t2 !== undefined && t > a.t2;
    if (a.at && t < a.at) continue;
    const pose = set[late && a.q2 ? a.q2 : a.q] || {},
      mv = a.mv || ZERO,
      w = Math.sin(time * 1.3 + a.p[0]),
      up = a.rise ? -(1 - ease(t / a.rise)) * 118 * (a.s || 1) : 0,
      bob = a.bob ? Math.sin(time * 0.9) * 1.6 : 0,
      split = a.split && t > a.split;
    for (const o of q.m2 ? [m, q.m2] : [m]) {
      o.pose(pose, t < 0.02 ? 1 : damp(late ? 7 : 5, dt));
      o.b.chest.rotation.x += w * 0.012;
      o.b.head.rotation.z += w * 0.012;
      if (a.k === 'tide') {
        sway(o);
        o.b.x4.scale.setScalar(a.noBell ? 0.001 : 1);
      }
      if (a.k === 'emperor') spears(o);
      if (a.k === 'hero') {
        const b = a.blade
          ? 1 - ease((t - a.blade[0]) / (a.blade[1] - a.blade[0]))
          : a.q === 'calm' || a.q === 'sit' || a.q === 'offer'
            ? 0
            : 1;
        o.b.wep.scale.set(b > 0.03 ? 1 : 0.001, b > 0.03 ? 1 : 0.001, Math.max(0.001, b));
        o.b.x1.scale.setScalar(a.hide === 'x1' ? 0.001 : 1);
      } else o.b.wep.scale.setScalar(a.hide ? 0.001 : 1);
      o.place(a.p[0] + mv[0] * t, a.p[1] + mv[1] * t + bob + up, a.p[2] + mv[2] * t, (a.r || 0) * D2R, a.s || 1, 1, dt);
      if (a.bob) o.root.rotation.z = Math.sin(time * 0.7) * 0.012;
      // still air, but not dead air
      o.u.uDr.value.x += 3 + w * 2;
      o.done();
    }
    stageG.add(m.group);
    if (q.m2) {
      q.m2.group.visible = !!split;
      if (split) {
        const u = clamp((t - a.split) / 1.6, 0, 1),
          sl = (1 - (1 - u) ** 3) * 22;
        [m, q.m2].forEach((o, i) => {
          const s = i ? -1 : 1;
          o.clip(true, -0.55 * s, 0.83 * s, 0, (-0.55 * a.p[0] + 0.83 * 54) * s);
          o.u.uOff.value.set(sl * s * 0.83, sl * s * 0.55 - (i ? u * u * 100 : u * u * 70), 0);
        });
        stageG.add(q.m2.group);
      } else m.clip(false);
    }
    if (a.k === 'hero') {
      const n = _v.set(0, 0, 0);
      m.b.chest.getWorldPosition(n);
      const yaw = (a.r || 0) * D2R;
      chain(SFS, n.x - Math.sin(yaw) * 4, n.y + 30 * (a.s || 1), n.z - Math.cos(yaw) * 4, yaw, dt, 0.25);
      scarfOn = true;
    }
    if (a.p[1] < 14 && a.k !== 'coin') {
      const ph = (t * 0.55 + a.p[0] * 0.01) % 1;
      if (a.k !== 'boat') wet(a.p[0] + mv[0] * t, a.p[2] + mv[2] * t, 16 + ph * 60, (a.rise && t < a.rise + 0.4 ? 0.9 : 0.3) * (1 - ph));
    }
  }
  scarfS.mesh.visible = scarfOn;
  if (scarfOn) layScarf(scarfS, SFS, 3.4, camS);
  if (d.fx) d.fx(t);
  if (d.ring)
    for (let i = 0; i < 4; i++) {
      const r = (t - d.ring[2] - i * 0.5) * 150;
      if (r > 6) decal(2, d.ring[0], d.ring[1], r, r, 0, d.name ? RED : WHITE, 0, clamp(1 - r / 460, 0, 1) * 0.9, 2.2);
    }
  if (d.rain)
    for (let i = 0; i < 70; i++) {
      const z = camS.position.z - 60 - hash(i * 11) * 420 * Math.sign(camS.position.z),
        x = camS.position.x + (hash(i * 7) - 0.5) * 460,
        y = 260 * (1 - fr(time * (1.5 + hash(i) * 0.7) + hash(i * 3)));
      stroke(x, y, z, x + 1.4, y + 20, z, 0.16, WHITE, 2, 0.4);
    }
  villageS.visible = !!d.env;
  roofs.gone.value = gate.gone.value = lights.gone.value = 0;
  villageS.children[2].visible = !!d.lights;
  setLights(d.lights || 0);
  for (const b of [strokes, decals, scraps]) b.flush();
  R3.info.reset();
  lens3.material.uniforms.uHurt.value = 0;
  lens3.material.uniforms.uSk.value.w = 0;
  present(stage3, camS);
  scene3.add(strokes.mesh, decals.mesh, scraps.mesh);
}
const hudC = (a = 1) => {
  const c = GU.c_hud.value;
  return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`;
};
function fogOver(a) {
  if (a <= 0.004) return;
  const c = GU.c_f.value;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${Math.min(1, a)})`;
  g.fillRect(0, 0, W, H);
}
function wrapText(s, max) {
  const out = [];
  let l = '';
  for (const w of s.split(' ')) {
    const q = l ? l + ' ' + w : w;
    if (l && g.measureText(q).width > max) {
      out.push(l);
      l = w;
    } else l = q;
  }
  out.push(l);
  return out;
}
function cutInk() {
  const c = cut,
    d = c.s.shots[c.i],
    n = c.s.shots[c.i + 1],
    t = c.t;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W, H);
  const fi = d.cut ? 1 : clamp(t / FADE, 0, 1),
    fo = n && n.cut ? 1 : clamp((c.dur - t) / FADE, 0, 1);
  fogOver(1 - ease(Math.min(fi, fo)));
  g.setTransform(UI, 0, 0, UI, 0, 0);
  const nar = UW < 900,
    a = ease((t - 0.45) / 0.5) * ease((c.dur - 0.1 - t) / 0.35);
  g.textBaseline = 'alphabetic';
  if (d.say || d.name) {
    // mist gathers under the words
    const c = (cut.s.pal === 1 ? GU.c_w : GU.c_f).value,
      top = UH * (nar ? 0.62 : 0.66),
      q = g.createLinearGradient(0, top, 0, UH),
      m = (k) => `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${k})`,
      k = d.ink ? 1 - d.ink(t) : 1;
    q.addColorStop(0, m(0));
    q.addColorStop(0.45, m(0.62 * a * k));
    q.addColorStop(1, m(0.94 * a * k));
    g.fillStyle = q;
    g.fillRect(0, top, UW, UH - top);
  }
  if (d.say) {
    const z = nar ? 20 : 25,
      low = UH - safe.b - (nar ? 74 : 72);
    g.textAlign = 'center';
    g.font = '500 ' + z + 'px ' + SANS;
    const rows = wrapText(d.say[1], Math.min(UW * 0.86, 760));
    g.fillStyle = hudC(a);
    rows.forEach((r, i) => g.fillText(r, UW / 2, low - (rows.length - 1 - i) * z * 1.35));
    if (d.say[0]) {
      g.font = '500 ' + z * 0.64 + 'px ' + SANS;
      g.fillStyle = hudC(a * 0.7);
      g.fillText(d.say[0], UW / 2, low - (rows.length - 1) * z * 1.35 - z * 1.5);
    }
  }
  if (d.name) {
    const x = nar ? 26 : UW * 0.07,
      low = UH - safe.b - (nar ? 88 : UH * 0.11),
      u = ease((t - 0.7) / 0.9) * ease((c.dur - 0.1 - t) / 0.35);
    let z = nar ? 40 : 68;
    g.textAlign = 'left';
    g.font = '600 ' + z + 'px ' + SANS;
    const w = g.measureText(d.name[0]).width;
    if (w > UW - x * 2) z *= (UW - x * 2) / w;
    g.font = '600 ' + z + 'px ' + SANS;
    g.fillStyle = hudC(u);
    g.fillText(d.name[0], x - z * 0.05, low);
    const z2 = nar ? 17 : 22;
    g.font = '400 ' + z2 + 'px ' + SANS;
    g.fillStyle = hudC(ease((t - 1.1) / 0.7) * u);
    wrapText(d.name[1], UW - x * 2).forEach((r, i) => g.fillText(r, x, low + z2 * 1.75 + i * z2 * 1.35));
  }
}
