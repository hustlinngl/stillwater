/* ───────────── HUD: a few numbers at the edge of the picture ───────────── */
const HC = (c, a = 1) => {
  if (c === 'hud') return hudC(a);
  g.globalAlpha *= a;
  return c;
};
function label(s, x, y, c, size, weight = 500, a = 1) {
  g.save();
  g.font = weight + ' ' + size + 'px ' + SANS;
  g.fillStyle = HC(c, a);
  g.fillText(s, x, y);
  g.restore();
}
function rule(x, y, w, h, c, a) {
  g.save();
  g.fillStyle = HC(c, a);
  g.fillRect(x, y, w, h);
  g.restore();
}
// the charge is a moon waxing from new to full
let usedHeft = false,
  hintA = 0,
  hintS = '';
function hint(s, y) {
  if (s) hintS = s;
  hintA += ((s ? 1 : 0) - hintA) * 0.09;
  if (hintA < 0.01) return;
  g.save();
  g.textAlign = 'center';
  g.globalAlpha *= hintA;
  const z = UW < 900 ? 18 : 21;
  g.font = '500 ' + z + 'px ' + SANS;
  g.fillStyle = hudC();
  wrapText(hintS, UW - 48).forEach((r, i) => g.fillText(r, UW / 2, y + i * z * 1.35));
  g.restore();
}
function moonDial(x, y) {
  const R = 19,
    u = P.still > 0 ? P.still / P.stillMax : P.moon,
    full = P.moon >= 1 || P.still > 0;
  g.save();
  g.strokeStyle = hudC(full ? 1 : 0.35);
  g.lineWidth = 1.4;
  g.beginPath();
  g.arc(x, y, R + 5 + (full ? Math.sin(time * 3) * 1.2 : 0), 0, TAU);
  g.stroke();
  if (u > 0.01) {
    g.fillStyle = hudC(full ? 1 : 0.8);
    g.beginPath();
    g.arc(x, y, R, -Math.PI / 2, Math.PI / 2);
    const k = 1 - 2 * u;
    g.ellipse(x, y, Math.abs(k) * R, R, 0, Math.PI / 2, -Math.PI / 2, k > 0);
    g.fill();
  }
  g.restore();
}
const WX = pool(64, (i) => ({ a: fr(i * 0.618034), b: fr(i * 0.754877), c: fr(i * 0.56984) }));
function weather() {
  const near = (k) => Math.max(0, 1 - Math.abs(wx - k) * 1.6) * (1 - hush * 0.9),
    rain = near(1),
    ash = near(2),
    petal = near(3);
  if (rain > 0.02) {
    g.strokeStyle = 'rgba(255,255,255,' + 0.34 * rain + ')';
    g.lineWidth = 1;
    g.beginPath();
    for (const w of WX) {
      const t = time * (1.1 + w.c * 0.6) + w.a,
        x = fr(w.b + Math.floor(t) * 0.37 - (cam.x * SC) / UI / UW) * UW,
        y = fr(t) * (UH + 120) - 60;
      g.moveTo(x, y);
      g.lineTo(x - 3, y + 30 + w.c * 16);
    }
    g.stroke();
  }
  const k = Math.max(ash, petal);
  if (k > 0.02)
    for (let i = 0; i < 26; i++) {
      const w = WX[i],
        t = fr(time * (0.03 + w.c * 0.03) + w.a),
        x = fr(w.b + t * 0.3 - (cam.x * SC) / UI / UW) * UW,
        y = UH * (ash > petal ? 1.05 - t * 1.1 : t * 1.1 - 0.05);
      g.globalAlpha = k * Math.sin(t * Math.PI) * 0.8;
      g.fillStyle = ash > petal ? '#3a333b' : '#ffffff';
      g.beginPath();
      g.ellipse(x, y, 1.4 + w.c * 1.8, (1.4 + w.c * 1.8) * (ash > petal ? 1 : 0.55), time * (0.5 + w.c) + w.a * 9, 0, TAU);
      g.fill();
    }
  g.globalAlpha = 1;
}
const sinkY = () => Math.min(120, overT * 12 + Math.pow(Math.max(0, overT - 0.5), 1.6) * 62);
const Q = { x: 0, y: 0 };
function hud() {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W, H);
  g.textBaseline = 'alphabetic';
  if (veil > 0) fogOver(ease(veil));
  g.setTransform(UI, 0, 0, UI, 0, 0);
  g.globalAlpha = 1;
  if (state === 'title' || state === 'extras') return;
  weather();
  if (state === 'dawn') return;
  const narrow = UW < 900,
    m = narrow ? 22 : 36,
    top = m + safe.t,
    left = m + safe.l,
    right = UW - m - safe.r,
    low = UH - safe.b;
  // words pinned to the world, with a little mist behind them so they read over dark figures
  g.textAlign = 'center';
  const mist = (act === 1 ? GU.c_w : GU.c_f).value;
  g.shadowColor = `rgb(${Math.round(mist.r * 255)},${Math.round(mist.g * 255)},${Math.round(mist.b * 255)})`;
  for (const t of TX) {
    if (!t.on) continue;
    const u = t.t / t.m,
      z = t.f * (narrow ? 0.78 : 1);
    project(t.x, 64, t.y, Q);
    g.globalAlpha = Math.min(1, (1 - u) * 3) * clamp(t.t * 7, 0, 1);
    g.shadowBlur = 9 * UI;
    if (t.f < 30) label(t.s, clamp(Q.x, 60, UW - 60), clamp(Q.y - u * 16, 60, UH - 40), ink > 0.5 && t.c === 'hud' ? INK : t.c, z, 600);
    label(t.s, clamp(Q.x, 60, UW - 60), clamp(Q.y - u * 16, 60, UH - 40), ink > 0.5 && t.c === 'hud' ? INK : t.c, z, t.f > 30 ? 600 : 500);
  }
  g.shadowBlur = 0;
  g.globalAlpha = 1;
  if (banT > 0 && banT < 2.1 && state === 'play') {
    const a = ease(banT * 2.2) * ease((2.1 - banT) * 2),
      z = narrow ? 38 : 60;
    g.globalAlpha = a;
    g.textAlign = 'center';
    label(boss ? banner.toUpperCase() : banner, UW / 2, UH * 0.76, 'hud', boss ? z * 0.9 : z, 600);
    if (sub) label(sub, UW / 2, UH * 0.76 + (narrow ? 28 : 36), 'hud', narrow ? 17 : 21, 400, 0.85);
    g.globalAlpha = 1;
  }
  // lanterns name themselves
  if (phase === 'boon' || phase === 'go')
    for (const L of LAN) {
      if (!L.on || L.taken || L.t < 0.1) continue;
      project(L.x, 66, L.y, Q);
      const z = narrow ? 17 : 23;
      g.globalAlpha = clamp(L.t * 2, 0, 1);
      g.textAlign = 'center';
      label(BOONS[L.b][0] + (bn[L.b] ? ' ' + ROMAN[bn[L.b] + 1] : ''), Q.x, Q.y - z * 1.5, 'hud', z, 600);
      label(BOONS[L.b][1], Q.x, Q.y - z * 0.4, 'hud', z * 0.74, 400, 0.85);
      g.globalAlpha = 1;
    }
  if (det.on && det.frame) return; // no numbers inside a held breath
  if (state === 'over' || omen > 0) return;
  g.globalAlpha = hudA;
  if (hudA < 0.02) return;
  // lives
  for (let i = 0; i < P.max; i++) {
    g.beginPath();
    g.arc(left + 7 + i * 23, top + 8, 6.4 + (healN && i === P.hp - 1 ? healN * 4 : 0), 0, TAU);
    if (i < P.hp) {
      g.fillStyle = P.hp === 1 ? RED : hudC();
      g.fill();
    } else {
      g.strokeStyle = hudC(0.45);
      g.lineWidth = 1.4;
      g.stroke();
    }
  }
  if (P.ward > 0) {
    g.textAlign = 'left';
    label('Steady hand', left, top + 40, 'hud', 15, 500, 0.8);
  }
  g.textAlign = 'right';
  label(Math.round(shown).toLocaleString('en'), right, top + (narrow ? 20 : 24), 'hud', narrow ? 28 : 36, 600);
  label(waveS, right, top + (narrow ? 42 : 51), 'hud', narrow ? 14 : 16, 500, 0.75);
  if (boss) {
    const w = Math.min(520, UW * (narrow ? 0.84 : 0.36)),
      x = UW / 2 - w / 2,
      y = top + (narrow ? 104 : 28),
      mx = bossMax(),
      bc = Math.min(boss.cuts, boss.hp);
    rule(x, y, w, 3, 'hud', 0.25);
    rule(x, y, (w * (boss.hp - bc)) / mx, 3, 'hud', 1);
    rule(x + (w * (boss.hp - bc)) / mx, y, (w * bc) / mx, 3, RED, 1);
    g.textAlign = 'center';
    label(BOSS[bossV()], UW / 2, y - 12, 'hud', narrow ? 16 : 18, 600);
  }
  moonDial(right - 24, low - m - 24);
  if (!M.touch && P.still <= 0) {
    g.textAlign = 'right';
    if (P.moon >= 1) label('Q', right - 62, low - m - 17, 'hud', 20, 600);
  }
  if (pend > 0 && state === 'play' && !det.on) {
    const y = low - (narrow ? 92 : 70),
      n = Math.min(pend, 40),
      gp = 8,
      w = (n - 1) * gp + Math.floor((n - 1) / 5) * 7;
    for (let i = 0; i < n; i++) rule(UW / 2 - w / 2 + i * gp + Math.floor(i / 5) * 7, y - 20, 2, 20, 'hud', 1);
    g.textAlign = 'center';
    label(pend + (pend === 1 ? ' cut held' : ' cuts held') + (narrow ? '' : ', worth ' + stake.toLocaleString('en')) + (inMoon ? ', doubled' : ''), UW / 2, y + 26, 'hud', narrow ? 16 : 18, 500);
    if (P.hp < P.max) {
      const q = relit();
      label(ready >= q ? 'Sheathe now to win back a life' : ready + ' of ' + q + ' kills to win back a life', UW / 2, y + 50, 'hud', 15, 400, ready >= q ? 1 : 0.7);
    }
  }
  // one lesson at a time
  let tip = '';
  if (state === 'play' && phase === 'fight' && banT > 2.1) {
    if (wave <= 2 && !tCut) tip = spI > 0 ? (M.touch ? 'Tap an enemy to leap through it' : 'Click an enemy to leap through it') : '';
    else if (wave <= 2 && !tSh && pend > 0) tip = M.touch ? 'Press and hold to put the sword away' : 'Hold E or right click to put the sword away';
    else if (airHits > 0 && !usedGraze && pend === 0 && !det.on) tip = 'Red hits you in the air too. Leap just as it lands';
    else if (pend >= 4 && !usedHeft) tip = 'Every cut you hold slows your landing. Sheathe to be light again';
    else if (P.moon >= 1 && !usedStill && !det.on) tip = M.touch ? 'The moon is full. Tap it to stop time' : 'The moon is full. Press Q to stop time';
    else if (tSh && pend === 0 && !det.on && wave <= 6) tip = wave >= 3 && !usedTurn ? 'Finish a sheathe just as a blow lands to turn it back' : wave > 4 ? '' : !usedFlow ? 'Leap again just as you land to go farther' : !usedPad ? 'Leap through a lotus to charge the next one' : '';
  }
  if (phase === 'boon' && state === 'play') tip = 'Cut one lantern and keep what it holds';
  if (det.on && det.cuts >= 4) usedHeft = true;
  hint(tip, UH * (narrow ? 0.7 : 0.77));
  // whoever is out of frame
  for (const e of E) {
    if (!e.on || e.st === RISE || e.st === UNDER) continue;
    project(e.x, 40, e.y, Q);
    if (Q.x > -10 && Q.x < UW + 10 && Q.y > -10 && Q.y < UH + 10) continue;
    const a = Math.atan2(Q.y - UH / 2, Q.x - UW / 2);
    g.save();
    g.translate(clamp(Q.x, 20, UW - 20), clamp(Q.y, 20, UH - 20));
    g.rotate(a);
    g.fillStyle = e.st === WIND ? RED : hudC(0.8);
    g.beginPath();
    g.moveTo(8, 0);
    g.lineTo(-5, -5.5);
    g.lineTo(-5, 5.5);
    g.fill();
    g.restore();
  }
  if (muted) {
    g.textAlign = 'left';
    label('Sound off', left, low - m, 'hud', 15, 500, 0.7);
  }
  g.globalAlpha = 1;
}
