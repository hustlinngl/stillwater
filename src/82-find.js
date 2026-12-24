/* ───────────── Wander, on screen: skills that have just grown, one lesson at a time, and the way down ───────────── */
// a skill shows itself for a moment when it grows, and then the picture is empty again
function growth(x, y) {
  const w = UW < 900 ? 96 : 130;
  let n = 0;
  for (let i = SKILLS.length - 1; i >= 0; i--) {
    const b = bars[i];
    const t = time - b.t;
    if (t > 2.6) {
      b.up = 0;
      continue;
    }
    b.u += ((b.to || 0) - b.u) * 0.12;
    const a = Math.min(1, (2.6 - t) * 2),
      yy = y - n++ * 30;
    g.textAlign = 'left';
    label(SKILLS[i].name + ' ' + lv[i], x, yy - 9, 'hud', 15, b.up && t < 1.4 ? 600 : 500, a);
    rule(x, yy, w, 2, 'hud', 0.22 * a);
    rule(x, yy, w * clamp(b.u, 0, 1), 2, 'hud', a);
  }
}
const usedWay = {};
function wayTip(need) {
  if (state !== 'play' || phase !== 'fight' || det.on) return '';
  const hold = M.touch ? 'Hold' : 'Hold the button',
    tap = M.touch ? 'Tap' : 'Press the button';
  if (P.hp < P.max && ready >= need) return hold + ' now to win back a life';
  if (P.moon >= 1 && !usedStill) return pend ? '' : 'The moon is full. ' + hold + ' with nothing cut to stop time';
  if (way.at === 1 && way.far === 1) {
    if (!tCut) return spI > 0 ? tap + (arms.shot ? ' to shoot the marked one' : ' to leap through the marked one') : '';
    if (!tSh && pend > 0) return hold + ' to put the sword away. Then they fall';
    if (airHits > 0 && !usedGraze && !pend) return 'A red cross means wait, or leap just as the blow lands';
    if (pend >= 4 && !usedHeft) return 'Every cut you hold slows your landing. ' + hold + ' to be light again';
  }
  if (way.far === SKILLS[SK.turn].from && !usedTurn && !pend) return 'Finish a hold just as a blow lands to turn it back';
  return '';
}

/* the way down */
const WATER = ['#d5dee2', '#9dbcc9', '#4b7fa0', '#2c4478', '#2a1f4c', '#0c0b14', '#000000'].map((c) => col(c));
const GLOW = ['#3d4b54', '#c4ecf7', '#bcd8ff', '#d6b6ff', '#ffcf73', '#ffffff'];
const MOTES = pool(54, (i) => ({ x: hash(i * 3.1), y: hash(i * 7.7), s: 0.6 + hash(i * 1.3) * 1.6 }));
const _w = new THREE.Color();
const css = (c, a = 1) => `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`;
const waterAt = (z) => {
  const q = clamp(z + 0.4, 0, WATER.length - 1.001),
    i = Math.floor(q);
  return _w.copy(WATER[i]).lerp(WATER[i + 1], q - i);
};
function icon(k, x, y, size, c, w = 1.5) {
  g.save();
  g.translate(x - size / 2, y - size / 2);
  g.scale(size / 24, size / 24);
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = g.lineJoin = 'round';
  g.stroke(new Path2D(KINDS[k].icon));
  g.restore();
}
function drawFind() {
  const it = D.it;
  if (!it) return;
  const cx = UW / 2,
    small = UW < 700 || UH < 520,
    cy = UH * (D.stage === 2 ? (small ? 0.24 : 0.3) : 0.46),
    z = D.z,
    say = (s, y, size, w = 500, a = 1, c = D.ink) => {
      g.globalAlpha = a * D.a;
      g.font = w + ' ' + size + 'px ' + SANS;
      g.fillStyle = c;
      wrapText(s, Math.min(620, UW - 48)).forEach((l) => {
        g.fillText(l, cx, y);
        y += size * 1.32;
      });
      return y;
    };
  D.y = D.y === undefined || D.stage < 2 ? cy : D.y + (cy - D.y) * 0.12;
  D.ink = z > 1.35 ? '#ffffff' : INK;
  g.globalAlpha = D.a;
  const bg = g.createLinearGradient(0, 0, 0, UH);
  bg.addColorStop(0, css(waterAt(z - 0.45)));
  bg.addColorStop(1, css(waterAt(z + 0.45)));
  g.fillStyle = bg;
  g.fillRect(0, 0, UW, UH);
  g.textAlign = 'center';
  // specks going by: the only thing that says how fast you sink
  g.fillStyle = D.ink;
  for (const m of MOTES) {
    m.y = fr(m.y - (0.0006 + D.v * 0.0075) * (0.5 + m.s * 0.4) + 1);
    g.globalAlpha = 0.28 * D.a * (0.4 + m.s * 0.3);
    g.fillRect(m.x * UW, m.y * UH, m.s, m.s + D.v * 11 * m.s);
  }
  // the depths, passing upwards. the next one is always just below
  if (D.stage < 2)
    for (let i = 1; i < 6; i++) {
      const y = cy + (i - z) * UH * 0.5,
        near = clamp(1 - Math.abs(y - cy) / (UH * 0.5), 0, 1);
      if (y < -20 || y > UH + 20) continue;
      g.globalAlpha = D.a * near * 0.9;
      g.fillStyle = D.ink;
      g.fillRect(cx - UW * 0.5, y, UW, 1);
      g.textAlign = 'left';
      g.font = '600 ' + (small ? 17 : 21) + 'px ' + SANS;
      g.fillText(DEPTH[i][0], small ? 24 : UW * 0.12, y - 10);
      g.textAlign = 'center';
    }
  // your scarf, for a line
  g.globalAlpha = D.a;
  g.strokeStyle = RED;
  g.lineWidth = 2;
  g.beginPath();
  for (let i = 0; i <= 30; i++) {
    const u = i / 30,
      y = u * (D.y - (D.stage === 2 ? (small ? 46 : 64) : 13)),
      x = cx + Math.sin(u * 7 - time * 2) * 9 * Math.sin(u * Math.PI) * (1 + D.v);
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.stroke();
  const glow = GLOW[it.d];
  if (D.stage < 2) {
    // whatever it is, it is wrapped
    const tremble = D.stage === 1 || (D.v > 0 && D.v < 0.9) ? Math.sin(time * 60) * 1.6 : 0,
      s = 13 + Math.sin(time * 2) * 0.8;
    g.save();
    g.translate(cx + tremble, D.y);
    g.rotate(Math.PI / 4 + Math.sin(time * 1.1) * 0.12);
    g.fillStyle = D.ink;
    g.shadowColor = '#fff';
    g.shadowBlur = (12 + 16 * Math.max(0, z)) * UI;
    g.fillRect(-s, -s, s * 2, s * 2);
    g.restore();
    if (D.pass > 0) {
      g.globalAlpha = D.pass * 0.5 * D.a;
      g.fillStyle = '#fff';
      g.fillRect(0, 0, UW, UH);
    }
    if (z < 0.4 && D.v < 0.2) say(M.touch ? 'Hold' : 'Hold the button', UH * 0.76, small ? 19 : 23, 600, 0.6 + 0.4 * Math.sin(time * 4));
    g.globalAlpha = 1;
    return;
  }
  const u = Math.min(1, D.t * 2.4),
    big = (small ? 78 : 112) * (1 + (1 - ease(u)) * 0.5);
  // light, as much as it deserves
  const R = (120 + it.d * 70) * (0.7 + 0.3 * ease(u)) * (1 + Math.sin(time * 1.8) * 0.02),
    halo = g.createRadialGradient(cx, D.y, 0, cx, D.y, R);
  _w.set(glow);
  halo.addColorStop(0, css(_w, Math.min(0.46, 0.14 + it.d * 0.09)));
  halo.addColorStop(1, css(_w, 0));
  g.globalAlpha = D.a;
  g.fillStyle = halo;
  g.fillRect(cx - R, D.y - R, R * 2, R * 2);
  for (let i = 0; i < it.d - 1; i++) {
    const q = fr(D.t * 0.22 + i / 4);
    g.globalAlpha = (1 - q) * 0.5 * D.a;
    g.strokeStyle = glow;
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(cx, D.y, 50 + q * R, 0, TAU);
    g.stroke();
  }
  g.globalAlpha = D.a;
  icon(it.k, cx, D.y, big, D.ink, 1.3);
  const in_ = ease((D.t - 0.18) * 3);
  let y = D.y + (small ? 84 : 116);
  y = say(itemName(it), y, small ? 30 : 50, 600, in_) - (small ? 4 : 8);
  y = say(DEPTH[it.d][0] + (it.u >= 0 ? ' ' + KINDS[it.k].name.toLowerCase() : '') + ', from ' + valleyName(it.l), y, small ? 15 : 20, 600, in_, glow) + (small ? 6 : 12);
  const body = small ? 16 : 22,
    late = ease((D.t - 0.4) * 3);
  if (it.k < ARMS.length) y = say(ARMS[it.k].tap, y, body, 600, late) + 2;
  if (it.u >= 0) y = say(NAMED[it.u][2], y, body, 600, late) + 2;
  const old = way.worn[slotOf(it.k)],
    wide = Math.min(small ? 330 : 400, UW - 60);
  y += small ? 4 : 8;
  for (const [name, v, more, up] of compare(it, D.worn || old === it ? null : old)) {
    // name on the left, number on the right, and what changes beside it
    g.globalAlpha = late * D.a;
    g.fillStyle = D.ink;
    g.textAlign = 'left';
    g.font = '400 ' + body + 'px ' + SANS;
    g.fillText(name, cx - wide / 2, y);
    g.textAlign = 'right';
    g.font = '600 ' + body + 'px ' + SANS;
    g.fillText(v, cx + wide / 2 - (old && !D.worn ? body * 4.3 : 0), y);
    g.fillStyle = up < 0 ? (D.ink === INK ? '#b81f24' : '#ff9d99') : D.ink;
    g.fillText(more, cx + wide / 2, y);
    y += body * 1.36;
  }
  g.textAlign = 'center';
  const by = UH - (small ? 54 : 74) - safe.b;
  if (D.worn) say(D.leave > 0 ? 'Worn' : 'You put it on. ' + (M.touch ? 'Tap' : 'Press') + ' to go on', by, body, 600, late);
  else {
    say('Hold to wear it', by, body, 600, late);
    say((M.touch ? 'Tap' : 'Press') + ' to keep it for later', by + body * 1.4, body - 2, 400, late * 0.8);
    if (D.hold > 0.08) {
      g.globalAlpha = 1;
      g.strokeStyle = D.ink;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(cx, D.y, big * 0.72, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, D.hold / 0.55));
      g.stroke();
    }
  }
  if (D.flash > 0) {
    g.globalAlpha = D.flash * (0.45 + it.d * 0.11);
    g.fillStyle = it.d > 1 ? glow : '#fff';
    g.fillRect(0, 0, UW, UH);
  }
  g.globalAlpha = 1;
}
