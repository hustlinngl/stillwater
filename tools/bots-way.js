// Balance test for Wander. Bots press the one button, with the picture switched off.
//   node tools/bots-way.js [seconds]            a long walk from nothing: how far, how fast, how often they drown
//   node tools/bots-way.js [seconds] arms       every weapon in valleys 3, 7 and 12, with things to match
// mash     presses as fast as it can, holds at six cuts, never looks
// careful  same hands, but waits for the red to pass
// human    careful, except that one press in six is made without looking, and it takes 0.3 s to press again
const { chromium } = require('playwright'),
  path = require('path'),
  build = require('./page'),
  SENSE = require('./sense');
const secs = +process.argv[2] || 40,
  what = process.argv[3] || 'walk';

const BOT = `(kind, arm, at) => {
  R3.render = () => {}; cutsOn = false; keepWay = () => {}; keep = () => {}; roam = true;
  const out = (window.OUT = { t: 0, first: [], died: [], levels: [], won: 0, lost: 0, arms: {}, depth: [0, 0, 0, 0, 0, 0], lv: [], hold: 0, best: [] });
  let rc = 0, seenTrip = 0;
  ${SENSE}
  const kit = () => {
    way = NEWWAY();
    if (arm < 0) return;
    // things a walker would have by now
    const xp = 10 * (at - 1); // the levels a walk really has by then
    way.far = Math.max(at, 5); way.at = at; way.drawn = 5; way.across = 1;
    way.xp = [xp, xp * 3, xp, xp, xp];
    way.worn = [arm, 6, 7, 8].map((k) => makeItem(Math.max(1, at - 1), k, at > 8 ? 3 : at > 4 ? 2 : 1));
  };
  const tap = () => { wayPress(); M.tt = 0; wayRelease(); rc = kind === 'human' ? 0.3 : 0.16; };
  const hold = (on) => { if (on) { M.down = true; M.used = false; M.tt = Math.max(M.tt, 0.2); } else { M.down = false; M.tt = 0; } };
  const go = () => { state = 'play'; phase = 'fight'; reset(); };
  // how often it is hit, and how often in the air
  out.hits = out.air = 0;
  const hurt_ = hurt;
  hurt = (x, y, a) => { const h = P.hp, d = P.dash >= 0; hurt_(x, y, a); if (P.hp < h) { out.hits++; if (d) out.air++; } };
  kit(); go();
  window.sumUp = () => Object.assign(out, { far: way.far, level: level(), across: way.across });
  window.bt = () => {
    out.t += 1 / 60;
    if (state === 'over') { out.lost++; out.died.push(way.at); if (arm >= 0) kit(); go(); return; }
    if (phase === 'draw') {
      // take whatever is stronger. nobody is timing this
      const it = D.it; out.depth[it.d]++;
      const old = way.worn[slotOf(it.k)];
      if (!old || (it.k < 6 ? edgeOf(it) > edgeOf(old) * 1.02 : might(it) > might(old))) wear(it); else { giveUp(it); }
      out.t += 3; nextFind(); return;
    }
    if (arm >= 0 && phase === 'go' && trip.step === 0) { out.won++; way.finds = []; news = []; kit(); go(); return; }
    if (way.far > out.first.length + 1) { out.first.push(out.t); out.levels.push(level()); out.best.push(ARMS[way.worn[0].k].name); if (way.far === 9) out.lv = SKILLS.map((_, i) => levelOf(i, way.xp[i])[0]); }
    rc -= 1 / 60;
    if (phase === 'fight' && P.dash < 0) {
      const ready = P.cool <= 0 && buf <= 0 && rc <= 0 && !det.on, T = E.some(standing);
      if (kind === 'mash') {
        if (pend >= 6 || (!T && pend > 0) || (P.moon >= 1 && !pend)) hold(true);
        else { hold(false); if (rc <= 0 && !det.on) tap(); }
      } else {
        const C = coming(), blind = kind === 'human' && Math.random() < 1 / 6, need = 0.6 * grow.draw * (1 - P.sheath);
        const now = struck(C, P.x, P.y, 0, 0.24), safe = !struck(C, P.x, P.y, 0, need - 0.02);
        if (pend && P.sheath > 0 && (safe || threatened(0.2))) hold(true);
        else if (now && ready) { hold(false); tap(); }
        else if (P.moon >= 1 && !pend && T && ready) hold(true);
        else if (safe && pend > 0 && (pend >= 4 || !T || !ready)) hold(true);
        else if (ready) {
          hold(false);
          aimWay();
          const L = planLeap(true, M.wx - P.x, M.wy - P.y, 0, 0), dur = 0.12 + (0.075 * L.len) / 300, X = (u) => clamp(P.x + L.dx * L.len * u, -AW, AW), Y = (u) => clamp(P.y + L.dy * L.len * u, -AH, AH);
          let ok = !struck(C, X(1), Y(1), dur, dur + 0.25);
          for (let u = 0.25; u < 1 && ok; u += 0.25) ok = !struck(C, X(u), Y(u), dur * (u - 0.2), dur * (u + 0.2), true);
          if (ok || blind) tap();
        } else hold(false);
      }
    } else if (phase !== 'fight') hold(false);
    update(1 / 60);
  };
}`;

(async () => {
  const page = build(path.join(__dirname, '../src'), 'window.__bot=(k,a,v)=>(' + BOT + ')(k,a,v);');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const play = async (kind, arm, at, s) => {
    const p = await b.newPage();
    p.on('pageerror', (e) => console.log('ERROR', kind, e.message));
    await p.goto(page.url);
    await p.waitForFunction(() => window.__bot);
    await p.evaluate(([k, a, v]) => window.__bot(k, a, v), [kind, arm, at]);
    const t = Date.now();
    while (Date.now() - t < s * 1000)
      await p.evaluate(() => {
        for (let i = 0; i < 1500; i++) bt();
      });
    const r = await p.evaluate(() => window.sumUp());
    await p.close();
    return r;
  };
  if (what === 'walk') {
    const runs = await Promise.all(['mash', 'careful', 'human', 'human'].map(async (k) => [k, await play(k, -1, 1, secs)]));
    for (const [k, r] of runs) {
      console.log(`${k.padEnd(8)} ${(r.t / 60).toFixed(0)} min walked, ${r.across} across, level ${r.level}, valley ${r.far}, drowned ${r.lost}, finds by depth ${r.depth.join(' ')}`);
      console.log('   minutes at each new valley ', r.first.slice(0, 20).map((t) => (t / 60).toFixed(1)).join('  '));
      console.log('   level there                ', r.levels.slice(0, 20).join('  '), '| skills entering valley 9:', r.lv.join(' '));
      console.log('   drowned in valley          ', Object.entries(r.died.reduce((o, v) => ((o[v] = (o[v] || 0) + 1), o), {})).slice(0, 24).map(([v, n]) => v + ':' + n).join(' '), '| weapons', r.best.slice(0, 14).join(', '));
    }
  } else {
    const names = ['Sword', 'Spear', 'Great sword', 'Twin blades', 'Bow', 'Bell'],
      jobs = [];
    for (let a = 0; a < 6; a++) for (const v of [3, 7, 12]) for (const k of ['mash', 'careful', 'human']) jobs.push([k, a, v]);
    const res = {};
    const lane = async () => {
      for (let j; (j = jobs.shift()); ) res[j.join()] = await play(...j, (secs * 4) / 54);
    };
    await Promise.all([lane(), lane(), lane(), lane()]);
    for (let a = 0; a < 6; a++)
      console.log(names[a] + '\n ', [3, 7, 12].map((v) => 'valley ' + v + ': ' + ['mash', 'careful', 'human'].map((k) => { const r = res[[k, a, v].join()], n = r.won + r.lost; return k + ' ' + (n ? Math.round((100 * r.won) / n) + '% of ' + n + ' (' + (r.hits / n).toFixed(1) + ' hits, ' + (r.air / n).toFixed(1) + ' in the air, ' + (r.t / 60 / n).toFixed(1) + ' min)' : '-'); }).join(', '))
        .join('\n  '));
    for (const v of [3, 7, 12])
      console.log(`all six, valley ${v}: ` + ['mash', 'careful', 'human'].map((k) => {
        const s = [0, 1, 2, 3, 4, 5].map((a) => res[[k, a, v].join()]), w = s.reduce((n, r) => n + r.won, 0), n = s.reduce((n, r) => n + r.won + r.lost, 0);
        return `${k} ${Math.round((100 * w) / n)}% of ${n}`;
      }).join(', '));
  }
  await b.close();
  page.clean();
})();
