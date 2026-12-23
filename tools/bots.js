// Balance test. Three bots play whole nights with the picture switched off.
//   node tools/bots.js [seconds] [path to a src folder] [profile]
// profile: new (default), all (every lantern found), coin, bell, ring (all, plus that keepsake), 2 to 5 (all, on that night)
// spam     leaps at the nearest enemy, sheathes at 6 cuts, never looks at an attack
// careful  same hands, same speed, but reads the red before it leaps or sheathes
// slow     careful, with 0.4 s between leaps instead of 0.16
const { chromium } = require('playwright'),
  path = require('path'),
  build = require('./page');
const secs = +process.argv[2] || 50,
  src = path.resolve(process.argv[3] || path.join(__dirname, '../src')),
  profile = process.argv[4] || 'new';

const BOT = `(kind, rt) => {
  R3.render = () => {}; cutsOn = false;
  const LG = (window.LG = []);
  window.AC = [];
  const setUp = () => {
    if (typeof prog === 'undefined') return;
    keep = () => {};
    prog = FRESH();
    const p = '${profile}';
    if (p === 'new') return;
    Object.assign(prog, { across: 399, done: 0, open: 5, kept: [1, 1, 1], carry: ['coin', 'bell', 'ring'].indexOf(p), night: +p || 1 });
  }; let rc = 0, pick = 0;
  // everything already on its way: when it arrives, and whether it touches a point
  const coming = () => {
    const o = [];
    for (const e of E) {
      if (!e.on) continue;
      const T = TY[e.ty], big = e.ty === 4, L = big ? 370 : T.len, r = T.r + 18;
      const lane = (len, w) => (x, y) => segD2(x, y, e.x, e.y, e.x + e.ax * len, e.y + e.ay * len) < w * w;
      if (e.st === 3 && e.atk === 0 && !e.struck) o.push({ t: 0, d: 0.16, air: 1, hit: lane(L, r) });
      if (e.st !== 2) continue;
      const t = e.wind - e.t;
      if (e.atk === 0) o.push({ t, d: 0.16, air: 1, hit: e.t > e.wind * 0.6 ? lane(L, r) : (x, y) => Math.hypot(x - e.x, y - e.y) < L + r });
      else if (e.atk === 1) o.push({ t, d: 0.7, air: 1, hit: e.t > e.wind * 0.6 ? lane(900, 24) : (x, y) => Math.hypot(x - e.x, y - e.y) < 700 });
      else if (e.atk === 2) o.push({ t, d: 0.02, air: 1, hit: (x, y) => Math.hypot(x - e.x, y - e.y) < (big ? 200 : T.len) + 12 });
    }
    for (const a of AR) if (a.on) o.push({ t: 0, d: 0.5, air: 1, hit: (x, y) => segD2(x, y, a.x, a.y, a.x + a.vx * 0.5, a.y + a.vy * 0.5) < 600 });
    for (const h of HZ) if (h.on && !h.hit) o.push({ t: h.wind - h.t, d: 0.02, air: 1, hit: (x, y) => segD2(x, y, h.x, h.y, h.x + Math.cos(h.a) * h.L, h.y + Math.sin(h.a) * h.L) < (h.w + 14) ** 2 });
    for (const r of RG) if (r.on && !r.hit) o.push({ ring: r });
    return o;
  };
  const struck = (C, x, y, t0, t1, flying) => C.some((c) => {
    if (c.ring) { if (flying) return false; const q = Math.hypot(x - c.ring.x, y - c.ring.y), t = (q - c.ring.r) / 290; return q < c.ring.max && t > t0 - 0.05 && t < t1 + 0.05; }
    if (flying && !c.air) return false;
    return c.t < t1 && c.t + c.d > t0 && c.hit(x, y);
  });
  const leapOK = (C, x, y) => {
    const dx = x - P.x, dy = y - P.y, d = Math.hypot(dx, dy) || 1, len = Math.min(d, leapRange()), dur = 0.12 + (0.075 * len) / 300;
    const ex = clamp(P.x + (dx / d) * len, -AW, AW), ey = clamp(P.y + (dy / d) * len, -AH, AH);
    for (let u = 0.25; u < 1; u += 0.25) if (struck(C, lerp(P.x, ex, u), lerp(P.y, ey, u), dur * (u - 0.2), dur * (u + 0.2), true)) return false;
    return !struck(C, ex, ey, dur, dur + 0.3);
  };
  const go = (x, y) => { M.wx = x; M.wy = y; wantDash(true); rc = rt; };
  const spot = (t) => { // where to point to go through this enemy
    const d = Math.hypot(t.x - P.x, t.y - P.y);
    if (t.ty === 5 && guarding(t) && d < 200) return [t.x + Math.cos(t.g + 1.9) * 150, t.y + Math.sin(t.g + 1.9) * 150];
    return [t.x, t.y];
  };
  const through = (x, y) => { const d = Math.hypot(x - P.x, y - P.y) || 1, k = (d + 90) / d; return [P.x + (x - P.x) * k, P.y + (y - P.y) * k]; };
  window.bt = () => {
    if (state !== 'play') { if (state === 'over') LG.push(wave); if (state === 'dawn') LG.push('won'); if (typeof run !== 'undefined' && state !== 'title') AC.push(run.across); setUp(); state = 'play'; reset(); state = 'play'; update(1 / 60); return; }
    K.KeyE = false; rc -= 1 / 60;
    const ready = P.dash < 0 && P.cool <= 0 && buf <= 0 && rc <= 0 && !det.on;
    if (phase === 'boon') { if (LAN[0].t < 0.05) pick = Math.floor(Math.random() * 3); const L = LAN[pick]; if (L.t > 0.5 && ready) go(L.x, L.y); update(1 / 60); return; }
    const T = E.filter((e) => e.on && e.st !== 5 && e.st !== 6 && e.cuts < e.hp && !(e.st === 0 && e.t < 0.35)).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y));
    if (kind === 'spam') {
      if (pend >= 6 || (!T.length && pend > 0)) K.KeyE = true;
      else if (T.length && P.dash < 0 && rc <= 0 && !det.on) go(...spot(T[0])); // mashes: presses again whether or not it has recovered
    } else {
      const C = coming(), need = 0.6 * Math.pow(0.82, bn[1]) * (1 - P.sheath), now = struck(C, P.x, P.y, 0, 0.24);
      const safe = !struck(C, P.x, P.y, 0, need - 0.02);
      if (P.sheath > 0 && safe) K.KeyE = true;
      else if (now && ready) {
        // get out: through someone if that is safe, otherwise to open water
        const t = T.find((e) => { const s = spot(e); return leapOK(C, ...through(...s)); });
        if (t) go(...spot(t));
        else { let b = null; for (let i = 0; i < 16 && !b; i++) { const a = i * 2.4, x = P.x + Math.cos(a) * 230, y = P.y + Math.sin(a) * 230; if (Math.abs(x) < AW && Math.abs(y) < AH && leapOK(C, x, y)) b = [x, y]; } if (b) go(...b); else go(P.x + 230 * (P.x > 0 ? -1 : 1), P.y); }
      } else if (safe && pend > 0 && (pend >= 3 || !T.length) && P.dash < 0) K.KeyE = true;
      else if (ready) { const t = T.find((e) => { const s = spot(e); return leapOK(C, ...through(...s)); }); if (t) go(...spot(t)); }
    }
    update(1 / 60);
  };
}`;

(async () => {
  const page = build(src, 'window.__bot=(k,r)=>(' + BOT + ')(k,r);');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const runs = await Promise.all(
    [
      ['spam', 0.16],
      ['careful', 0.16],
      ['slow', 0.4],
    ].map(async ([k, r]) => {
      const p = await b.newPage();
      p.on('pageerror', (e) => console.log('ERROR', k, e.message));
      await p.goto(page.url);
      await p.waitForFunction(() => window.__bot);
      await p.evaluate(([k, r]) => window.__bot(k, r), [k, r]);
      const t = Date.now();
      while (Date.now() - t < secs * 1000)
        await p.evaluate(() => {
          for (let i = 0; i < 2000; i++) bt();
        });
      return [k, await p.evaluate(() => LG), await p.evaluate(() => AC)];
    }),
  );
  for (const [k, r, a] of runs) {
    const w = (f) => ((100 * r.filter(f).length) / r.length).toFixed(0) + '%',
      s = r.map((x) => (x === 'won' ? 16 : x)).sort((a, b) => a - b);
    console.log(
      k.padEnd(8),
      'nights',
      String(r.length).padStart(4),
      '| won',
      w((x) => x === 'won').padStart(4),
      '| past wave 5',
      w((x) => x === 'won' || x > 5).padStart(4),
      '| median wave',
      s[s.length >> 1] === 16 ? 'won' : s[s.length >> 1],
      a.length ? '| carried across, average ' + Math.round(a.reduce((x, y) => x + y, 0) / a.length) : '',
    );
  }
  await b.close();
  page.clean();
})();
