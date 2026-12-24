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
// a little fog behind words, so they read over anything
function misty() {
  const c = (act === 1 ? GU.c_w : GU.c_f).value;
  g.shadowColor = `rgb(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)})`;
  g.shadowBlur = 9 * UI;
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
  misty();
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
  if (state === 'extras' && page === 'way') weather(); // the weather of the valley you are looking at
  if (state === 'title' || state === 'extras') return;
  weather();
  if (state === 'dawn') return;
  if (phase === 'draw' && state === 'play') return drawFind();
  const narrow = UW < 900,
    m = narrow ? 22 : 36,
    top = m + safe.t,
    left = m + safe.l,
    right = UW - m - safe.r,
    low = UH - safe.b;
  // words pinned to the world, with a little mist behind them so they read over dark figures
  g.textAlign = 'center';
  misty();
  for (const t of TX) {
    if (!t.on || (state === 'over' && overT > 1.2)) continue;
    const u = t.t / t.m,
      z = t.f * (narrow ? 0.78 : 1);
    project(t.x, 64, t.y, Q);
    g.globalAlpha = Math.min(1, (1 - u) * 3) * clamp(t.t * 7, 0, 1);
    g.font = '600 ' + z + 'px ' + SANS;
    const half = g.measureText(t.s).width / 2 + 14;
    label(
      t.s,
      clamp(Q.x, half, UW - half),
      clamp(Q.y - u * 16, 110, UH - 90) + t.dy * (narrow ? 0.78 : 1),
      ink > 0.5 && t.c === 'hud' ? INK : t.c,
      z,
      600,
    );
  }
  g.shadowBlur = 0;
  g.globalAlpha = 1;
  if (banT > 0 && banT < banL && banner && state === 'play') {
    const a = ease(banT * 2.2) * ease((banL - banT) * 2),
      z = narrow ? 38 : 60;
    g.globalAlpha = a;
    g.textAlign = 'center';
    if (roam) misty();
    label(boss ? banner.toUpperCase() : banner, UW / 2, UH * 0.76, 'hud', boss ? z * 0.9 : z, 600);
    if (sub) {
      const q = narrow ? 17 : 21;
      g.font = '400 ' + q + 'px ' + SANS;
      wrapText(sub, UW - 48).forEach((l, i) => label(l, UW / 2, UH * 0.76 + (narrow ? 28 : 36) + i * q * 1.3, 'hud', q, 400, 0.85));
    }
    g.shadowBlur = 0;
    g.globalAlpha = 1;
  }
  // lanterns name themselves
  const loud = TX.some((t) => t.on && t.f >= F48); // a big score has the screen to itself
  if ((phase === 'boon' || phase === 'go') && !loud)
    for (const L of LAN) {
      if (!L.on || L.taken || L.t < 0.1) continue;
      project(L.x, 66, L.y, Q);
      const z = narrow ? 17 : 23;
      g.font = '600 ' + z + 'px ' + SANS;
      const half = Math.max(g.measureText(BOONS[L.b][0] + ' III').width, g.measureText(BOONS[L.b][1]).width * 0.72) / 2 + 12,
        lx = clamp(Q.x, half, UW - half); // never off the edge
      g.globalAlpha = clamp(L.t * 2, 0, 1);
      g.textAlign = 'center';
      label(BOONS[L.b][0] + (bn[L.b] ? ' ' + ROMAN[bn[L.b] + 1] : ''), lx, Q.y - z * 1.5, 'hud', z, 600);
      label(BOONS[L.b][1], lx, Q.y - z * 0.4, 'hud', z * 0.74, 400, 0.85);
      g.globalAlpha = 1;
    }
  if (det.on && det.frame) {
    hintA = 0; // a finished lesson does not come back
    return; // no numbers inside a held breath
  }
  if (state === 'over' || omen > 0) return;
  g.globalAlpha = hudA;
  if (hudA < 0.02) return;
  // lives. the first empty one fills as you hold enough kills to win it back
  const need = relit();
  for (let i = 0; i < P.max; i++) {
    const x = left + 7 + i * 23,
      y = top + 8;
    g.beginPath();
    g.arc(x, y, 6.4 + (healN && i === P.hp - 1 ? healN * 4 : 0), 0, TAU);
    if (i < P.hp) {
      g.fillStyle = P.hp === 1 ? RED : hudC();
      g.fill();
      continue;
    }
    g.strokeStyle = hudC(0.4);
    g.lineWidth = 1.4;
    g.stroke();
    if (i === P.hp && ready > 0 && !det.on) {
      g.beginPath();
      g.moveTo(x, y);
      g.arc(x, y, ready >= need ? 6.4 + Math.sin(time * 8) : 6.4, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, ready / need));
      g.fillStyle = hudC(ready >= need ? 1 : 0.55);
      g.fill();
    }
  }
  if (run.coin) {
    const x = left + 12 + P.max * 23,
      y = top + 8;
    g.strokeStyle = g.fillStyle = hudC(0.8);
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(x, y, 7, 0, TAU);
    g.stroke();
    g.fillRect(x - 2, y - 2, 4, 4);
  }
  if (roam)
    for (let i = 0; i < way.finds.length; i++) {
      // things that sank here, waiting until the valley is quiet
      g.save();
      g.translate(left + 7 + i * 18, top + 34);
      g.rotate(Math.PI / 4);
      g.fillStyle = hudC(0.9);
      g.fillRect(-4, -4, 8, 8);
      g.restore();
    }
  if (P.ward > 0) {
    g.textAlign = 'left';
    label(roam ? 'Wide Brim' : 'Steady hand', left, top + (roam && way.finds.length ? 62 : 40), 'hud', 15, 500, 0.8);
  }
  misty();
  g.textAlign = 'right';
  label(roam ? 'Level ' + level() : Math.round(shown).toLocaleString('en'), right, top + (narrow ? 20 : 24), 'hud', narrow ? 28 : 36, 600);
  label(waveS, right, top + (narrow ? 42 : 51), 'hud', narrow ? 14 : 16, 500, 0.75);
  g.shadowBlur = 0;
  if (boss) {
    const w = Math.min(520, UW * (narrow ? (M.touch ? 0.7 : 0.84) : 0.36)), // on a phone it stops short of the pause button
      x = UW / 2 - w / 2,
      y = top + (narrow ? 104 : 28),
      mx = bossMax(),
      bc = Math.min(boss.cuts, boss.hp);
    rule(x, y, w, 3, 'hud', 0.25);
    rule(x, y, (w * (boss.hp - bc)) / mx, 3, 'hud', 1);
    rule(x + (w * (boss.hp - bc)) / mx, y, (w * bc) / mx, 3, RED, 1);
    g.textAlign = 'center';
    label(roam ? lordName() : BOSS[bossV()], UW / 2, y - 12, 'hud', narrow ? 16 : 18, 600);
  }
  if (roam) growth(left, low - m);
  if (!roam || found(SK.moon)) moonDial(right - 24, low - m - 24);
  if (!M.touch && !roam && P.still <= 0) {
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
    if (!roam) label(stake.toLocaleString('en') + (inMoon ? ', doubled' : ''), UW / 2, y + 24, 'hud', narrow ? 16 : 18, 600);
  }
  // one lesson at a time
  let tip = '';
  if (roam) tip = banT > banL ? wayTip(need) : '';
  else if (state === 'play' && phase === 'fight' && banT > 2.1) {
    if (P.hp < P.max && ready >= need && !det.on) tip = 'Sheathe now to win back a life';
    else if (wave <= 2 && !tCut) tip = spI > 0 ? (M.touch ? 'Tap an enemy to leap through it' : 'Click an enemy to leap through it') : '';
    else if (wave <= 2 && !tSh && pend > 0)
      tip = M.touch ? 'Press and hold to put the sword away' : 'Hold E or right click to put the sword away';
    else if (airHits > 0 && !usedGraze && pend === 0 && !det.on) tip = 'Red hits you in the air too. Leap just as it lands';
    else if (pend >= 4 && !usedHeft) tip = 'Every cut you hold slows your landing. Sheathe to be light again';
    else if (P.moon >= 1 && !usedStill && !det.on)
      tip = M.touch ? 'The moon is full. Tap it to stop time' : 'The moon is full. Press Q to stop time';
    else if (tSh && pend === 0 && !det.on && wave <= 6)
      tip =
        wave >= 3 && !usedTurn
          ? 'Finish a sheathe just as a blow lands to turn it back'
          : wave > 4
            ? ''
            : !usedFlow
              ? 'Leap again just as you land to go farther'
              : !usedPad
                ? 'Leap through a lotus to charge the next one'
                : '';
  }
  if (phase === 'boon' && state === 'play') tip = 'Cut one lantern and keep what it holds';
  if (det.on && det.cuts >= 4) usedHeft = true;
  if (loud) tip = '';
  hint(tip, phase === 'boon' ? low - (narrow ? 96 : 60) : UH * (narrow ? 0.7 : 0.77));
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
