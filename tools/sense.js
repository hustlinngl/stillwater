// What a careful bot can see: everything already on its way, when it arrives, and whether it touches a point.
module.exports = `// everything already on its way: when it arrives, and whether it touches a point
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
      else if (e.atk === 2 || e.atk === 8) o.push({ t, d: 0.02, air: 1, hit: (x, y) => Math.hypot(x - e.x, y - e.y) < (big ? 200 : T.len) + 12 });
      else if (e.atk === 7) o.push({ t, d: 0.7, air: 1, hit: (x, y) => { const q = Math.atan2(y - e.y, x - e.x) - Math.atan2(e.ay, e.ax); return Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) < 0.75; } });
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
  });`;
