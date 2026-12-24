/* ───────────── the cast: one clear silhouette each, no faces ───────────── */
// bones. figures face +z; right hand at -x. arms and legs hang down -y
const B = { root: 0, hip: 1, chest: 2, head: 3, aL: 4, fL: 5, aR: 6, fR: 7, lL: 8, lR: 9, wep: 10, x1: 11, x2: 12, x3: 13, x4: 14, x5: 15 };
const BN = Object.keys(B);
const skel = (o = {}) =>
  Object.assign(
    {
      root: ['', 0, 0, 0],
      hip: ['root', 0, 46, 0],
      chest: ['hip', 0, 6, 0],
      head: ['chest', 0, 31, 0],
      aL: ['chest', 9.5, 23, 0],
      fL: ['aL', 0, -17, 0],
      aR: ['chest', -9.5, 23, 0],
      fR: ['aR', 0, -17, 0],
      lL: ['hip', 4, 0, 0],
      lR: ['hip', -4, 0, 0],
      wep: ['fR', 0, -17, 1],
      x1: ['head', 0, 0, 0],
      x2: ['head', 0, 0, 0],
      x3: ['chest', 0, 0, 0],
      x4: ['chest', 0, 0, 0],
      x5: ['root', 0, 0, 0],
    },
    o,
  );
const DEF = Object.create(null);
const SNOW = '#f7f6f3',
  COAL = '#262a32',
  SLATE = '#3a404c',
  VOID = '#15171b',
  BONE = '#f3f1ec',
  STEEL = '#e6ebf0',
  WOOD = '#4a4038',
  STRAWC = '#c9c0ae',
  BRONZE = '#9a8662';
function arm(b, up, lo, c, w = 1, hand = VOID) {
  b.lat(
    up,
    c,
    [
      [0, 3],
      [3.4 * w, 1.6],
      [3.6 * w, -5],
      [3.3 * w, -18],
      [0, -19],
    ],
    { smooth: 16, seg: 16 },
  );
  b.lat(
    lo,
    c,
    [
      [0, 1.6],
      [3.3 * w, 0],
      [4 * w, -8],
      [5 * w, -15],
      [0, -14],
    ],
    { seg: 16 },
  );
  b.sph(lo, hand, 2.3 * w, { p: [0, -17, 0.4], seg: 12, seg2: 8 });
}
// a robe turned on a lathe: neck, shoulder, waist, hem. it hangs from the chest and trails behind
function robe(b, c, sh, waist, hem, y0, o = {}) {
  b.lat(
    B.chest,
    c,
    [
      [0, 31],
      [3.6, 30.6],
      [sh * 0.82, 27],
      [sh, 22],
      [waist, 6],
      [lerp(waist, hem, 0.42), -16],
      [hem, y0],
    ],
    { smooth: 40, seg: o.seg || 40, cloth: [y0, 4] },
  );
  b.lat(
    B.chest,
    VOID,
    [
      [0, y0 + 9],
      [hem - 0.6, y0 + 0.2],
    ],
    { in: 1, seg: 40, cloth: [y0, 4] },
  );
}
const mask = (b, w, h, z, o = {}) =>
  b.sph(B.head, BONE, 1, { p: [0, o.y === undefined ? 6 : o.y, z], s: [w, h, 3.4], seg: 28, seg2: 18, r: [o.tilt || 0, 0, 0] });
const slit = (b, x, y, z, w, turn = 0, h = 0.62) =>
  b.sph(B.head, VOID, 1, { p: [x, y, z], s: [w, h, 1], r: [0, 0, turn], seg: 12, seg2: 8 });

const HEROB = () => skel({ x1: ['head', 0, 9, 0], x2: ['fL', 0, -17, 1] });
// the traveller. sash and hat band take the colour of the depth they came from
function heroBody(b, sash = SLATE, band) {
  for (const k of [B.lL, B.lR]) {
    b.cyl(k, VOID, 3.6, 2, 45, { p: [0, -21, 0] });
    b.sph(k, VOID, 2.6, { p: [0, -44, 1.8], s: [1, 0.6, 1.9], seg: 12, seg2: 8 });
  }
  robe(b, SNOW, 11, 9.4, 17.5, -36);
  b.tor(B.chest, sash, 9.7, sash === SLATE ? 1.15 : 1.7, { p: [0, 5, 0], r: [90, 0, 0] });
  if (band) b.tor(B.x1, band, 14.6, 0.9, { p: [0, 5.2, 0], r: [90, 0, 0], seg: 48 });
  arm(b, B.aL, B.fL, SNOW);
  arm(b, B.aR, B.fR, SNOW);
  b.sph(B.head, VOID, 6.6, { p: [0, 5, 0], s: [0.92, 1.1, 1] });
  b.lat(
    B.x1,
    SNOW,
    [
      [0, 12.6],
      [2.4, 11.8],
      [14, 5],
      [27.6, -3.4],
      [28.4, -4.4],
    ],
    { smooth: 30, seg: 56 },
  );
  b.lat(
    B.x1,
    '#4a4f59',
    [
      [28.4, -4.4],
      [14, 2.6],
      [0, 8],
    ],
    { in: 1, smooth: 20, seg: 56 },
  );
}
// what the traveller holds. everything runs forward along +z from the right hand
const HOLD = [
  (b, c) => {
    b.cyl(B.hip, VOID, 1.2, 1, 56, { p: [11, 4, -10], r: [72, 8, 0], seg: 10 });
    b.blade(B.wep, c, 60, 2.6, { p: [0, 0, 2], em: 0.55 });
    b.cyl(B.wep, VOID, 1.1, 1.1, 12, { p: [0, 0, -5], r: [90, 0, 0], seg: 10 });
  },
  (b, c) => {
    b.cyl(B.wep, VOID, 0.95, 0.95, 112, { p: [0, 0, 18], r: [90, 0, 0], seg: 10 });
    b.add(new THREE.ConeGeometry(3.4, 26, 4), B.wep, c, { p: [0, 0, 86], r: [90, 0, 0], s: [1, 1, 0.42], em: 0.55 });
  },
  (b, c) => {
    b.blade(B.wep, c, 88, 6, { p: [0, 0, 4], k: 0.05, em: 0.55 });
    b.cyl(B.wep, VOID, 1.6, 1.6, 24, { p: [0, 0, -9], r: [90, 0, 0], seg: 10 });
  },
  (b, c) => {
    for (const k of [B.wep, B.x2]) {
      b.blade(k, c, 40, 2.6, { p: [0, 0, 2], em: 0.55 });
      b.cyl(k, VOID, 1.1, 1.1, 10, { p: [0, 0, -4], r: [90, 0, 0], seg: 10 });
    }
  },
  (b, c) => {
    const bow = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 6 - 1;
      bow.push([0, u * 42, 14 * (1 - u * u) - 2]);
    }
    b.tube(B.wep, c, bow, [0.6, 1.7, 0.6], { n: 30, em: 0.4 });
    b.cyl(B.wep, BONE, 0.24, 0.24, 84, { p: [0, 0, -2], seg: 5 });
    b.cyl(B.hip, VOID, 2.6, 2.2, 34, { p: [9, 10, -11], r: [24, 0, -18], seg: 14 });
  },
  (b, c) => {
    b.cyl(B.wep, VOID, 0.9, 0.9, 70, { p: [0, 0, 10], r: [90, 0, 0], seg: 10 });
    b.lat(B.wep, c, [[0, 0], [2.8, -0.4], [5, -6], [7.4, -14], [0, -11]], { p: [0, -1, 46], smooth: 16, seg: 24, em: 0.4 });
    b.tor(B.wep, VOID, 1.8, 0.5, { p: [0, 0.6, 46] });
  },
];
DEF.hero = {
  bones: HEROB(),
  make(b) {
    heroBody(b);
    HOLD[0](b, STEEL);
  },
};
// one figure for every weapon and depth, built the first time it is worn
function heroKind() {
  if (!roam) return 'hero';
  const [w, hat, robe] = way.worn,
    tint = (it) => (it && it.d > 0 ? it.d : 0),
    id = 'hero' + [w.k, w.d, tint(hat), tint(robe)].join('');
  if (!DEF[id]) {
    const hue = (d) => (d > 4 ? '#ffffff' : d ? DEPTH[d][1] : null);
    DEF[id] = {
      bones: HEROB(),
      make(b) {
        heroBody(b, hue(tint(robe)) || SLATE, tint(hat) > 4 ? VOID : hue(tint(hat)));
        HOLD[w.k](b, w.d > 1 ? '#' + col(STEEL).lerp(col(hue(w.d)), 0.6).getHexString() : STEEL);
      },
    };
  }
  return id;
}
DEF.ronin = {
  bones: skel(),
  make(b) {
    robe(b, COAL, 11.4, 9, 17, -51);
    b.tor(B.chest, SLATE, 9.4, 1.3, { p: [0, 4, 0], r: [90, 0, 0] });
    arm(b, B.aL, B.fL, COAL);
    arm(b, B.aR, B.fR, COAL);
    b.sph(B.head, VOID, 7, { p: [0, 6, -1] });
    b.tube(
      B.head,
      VOID,
      [
        [0, 12, -3],
        [0, 17, -7],
        [0, 15, -13],
      ],
      [1.6, 2, 0.4],
    ); // topknot
    mask(b, 5.4, 7.2, 4);
    slit(b, 0, 7, 7.2, 3.6);
    b.blade(B.wep, STEEL, 58, 2.6, { p: [0, 0, 2], em: 0.35 });
    b.cyl(B.wep, VOID, 1.1, 1.1, 13, { p: [0, 0, -5], r: [90, 0, 0], seg: 10 });
  },
};
DEF.archer = {
  bones: skel({ hip: ['root', 0, 52, 0], wep: ['fL', 0, -17, 1] }),
  make(b) {
    robe(b, SLATE, 9.2, 7.2, 14.5, -57);
    arm(b, B.aL, B.fL, SLATE, 0.86);
    arm(b, B.aR, B.fR, SLATE, 0.86);
    b.sph(B.head, VOID, 6.2, { p: [0, 6, -1] });
    mask(b, 4.8, 7, 3.6);
    for (const x of [-1, 1]) {
      slit(b, x * 2.1, 6.6, 6.6, 1.5, x * 26);
      b.add(new THREE.ConeGeometry(2.6, 13, 20), B.head, BONE, { p: [x * 4.6, 15.4, 1.6], r: [-6, 0, -x * 14], s: [1, 1, 0.55] }); // two tall ears
    }
    const bow = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 6 - 1;
      bow.push([0, u * 46 + 5, 15 * (1 - u * u) - 3]);
    }
    b.tube(B.wep, VOID, bow, [0.5, 1.5, 0.5], { n: 30 });
    b.cyl(B.wep, BONE, 0.22, 0.22, 92, { p: [0, 5, -3], seg: 5 });
  },
};
DEF.oni = {
  bones: skel({
    hip: ['root', 0, 40, 0],
    head: ['chest', 0, 35, 5],
    aL: ['chest', 18, 26, 0],
    aR: ['chest', -18, 26, 0],
    fL: ['aL', 0, -20, 0],
    fR: ['aR', 0, -20, 0],
    wep: ['fR', 0, -20, 1],
  }),
  make(b) {
    b.lat(
      B.chest,
      COAL,
      [
        [0, 41],
        [10, 40],
        [21, 32],
        [24, 18],
        [21, 0],
        [22, -20],
        [26, -45],
      ],
      { smooth: 40, seg: 44, cloth: [-45, 0] },
    );
    b.lat(
      B.chest,
      VOID,
      [
        [0, -36],
        [25.4, -44.8],
      ],
      { in: 1, seg: 40, cloth: [-45, 0] },
    );
    for (const [u, f] of [
      [B.aL, B.fL],
      [B.aR, B.fR],
    ]) {
      b.lat(
        u,
        COAL,
        [
          [0, 7],
          [7.6, 4],
          [8.6, -6],
          [7, -21],
          [0, -22],
        ],
        { smooth: 18, seg: 20 },
      );
      b.lat(
        f,
        COAL,
        [
          [0, 3],
          [7, 0],
          [7.8, -9],
          [6, -19],
          [0, -20],
        ],
        { smooth: 18, seg: 20 },
      );
      b.sph(f, VOID, 5.4, { p: [0, -20, 0.5], seg: 14, seg2: 10 });
    }
    b.sph(B.head, VOID, 9, { p: [0, 5, -1] });
    mask(b, 7.6, 7.8, 5.6, { y: 5 });
    for (const x of [-1, 1]) {
      slit(b, x * 3, 6, 8.6, 1.1, 0, 1.1);
      b.tube(
        B.head,
        BONE,
        [
          [x * 5.6, 10, 3],
          [x * 11, 15, 3],
          [x * 13, 23, 3],
          [x * 10.4, 30, 3],
        ],
        [2.9, 2.1, 0.3],
        { n: 24, seg: 12 },
      ); // horns
    }
    b.lat(
      B.wep,
      VOID,
      [
        [0, 0],
        [2, 0.4],
        [2.4, 22],
        [6.4, 52],
        [5.4, 60],
        [0, 62],
      ],
      { r: [90, 0, 0], p: [0, 0, -8], smooth: 26, seg: 20 },
    );
  },
};
DEF.monk = {
  bones: skel({ x1: ['wep', 0, 0, 64] }),
  make(b) {
    robe(b, SLATE, 11, 9.6, 19, -51);
    b.tor(B.chest, COAL, 9.7, 1.4, { p: [0, 5, 0], r: [90, 0, 0] });
    arm(b, B.aL, B.fL, SLATE);
    arm(b, B.aR, B.fR, SLATE);
    b.lat(
      B.head,
      STRAWC,
      [
        [0, 21],
        [6.4, 20.6],
        [9.4, 17],
        [9.8, 4],
        [10.4, -7],
      ],
      { smooth: 24, seg: 36 },
    ); // a basket for a head
    b.lat(
      B.head,
      VOID,
      [
        [0, -2],
        [10, -6.8],
      ],
      { in: 1, seg: 30 },
    );
    b.box(B.head, VOID, 11, 1.6, 2, { p: [0, 8, 9] });
    b.cyl(B.wep, VOID, 0.9, 0.9, 104, { p: [0, 0, 12], r: [90, 0, 0], seg: 10 });
    b.tor(B.x1, BRONZE, 7, 0.9, { p: [0, 0, 7], r: [0, 90, 0] });
    b.lat(
      B.x1,
      BRONZE,
      [
        [0, 0],
        [2.4, -0.4],
        [4.2, -5],
        [6, -11],
        [0, -9],
      ],
      { p: [0, 0, 7], r: [90, 0, 0], smooth: 16, seg: 24 },
    );
  },
};
DEF.warden = {
  bones: skel({ x1: ['fL', 0, -21.5, 0] }),
  make(b) {
    robe(b, COAL, 12.4, 10.4, 17, -51);
    arm(b, B.aL, B.fL, COAL, 1.1);
    arm(b, B.aR, B.fR, COAL, 1.1);
    b.sph(B.head, VOID, 7.4, { p: [0, 6, 0], s: [1, 1.12, 1] });
    b.tor(B.head, BONE, 11, 1, { p: [0, 21, 1], r: [0, 0, 205], arc: 2.27 }); // a crescent
    const W2 = 17,
      H2 = 33,
      rr = 7,
      s = [];
    for (const [cx, cy, a0] of [
      [W2 - rr, H2 - rr, 0],
      [-W2 + rr, H2 - rr, 90],
      [-W2 + rr, -H2 + rr, 180],
      [W2 - rr, -H2 + rr, 270],
    ])
      for (let i = 0; i <= 6; i++) s.push([cx + Math.cos((a0 + i * 15) * D2R) * rr, cy + Math.sin((a0 + i * 15) * D2R) * rr]);
    b.ext(B.x1, BONE, s, 1.6, { bevel: 0.9, p: [0, 6, 0] }); // the door
    b.box(B.x1, VOID, 20, 1.7, 2, { p: [0, 20, 1.1] });
    b.blade(B.wep, STEEL, 44, 3.4, { p: [0, 0, 2], k: 0, em: 0.35 });
    b.cyl(B.wep, VOID, 1.2, 1.2, 11, { p: [0, 0, -4], r: [90, 0, 0], seg: 10 });
  },
};
DEF.ferry = {
  bones: skel({
    hip: ['root', 0, 58, 0],
    head: ['chest', 0, 34, 3],
    x1: ['head', 0, 10, 0],
    x2: ['fL', 0, -20, 0],
    aL: ['chest', 10, 25, 0],
    aR: ['chest', -10, 25, 0],
    fL: ['aL', 0, -20, 0],
    fR: ['aR', 0, -20, 0],
    wep: ['fR', 0, -19, 1],
  }),
  make(b) {
    b.lat(
      B.chest,
      COAL,
      [
        [0, 34],
        [4, 33.6],
        [10, 29],
        [12, 23],
        [9, 4],
        [11, -24],
        [20, -63],
      ],
      { smooth: 44, seg: 40, cloth: [-63, 0] },
    );
    b.lat(
      B.chest,
      VOID,
      [
        [0, -52],
        [19.4, -62.8],
      ],
      { in: 1, seg: 40, cloth: [-63, 0] },
    );
    b.lat(
      B.chest,
      SLATE,
      [
        [4, 34],
        [12, 29],
        [19, 19],
        [21.5, 9],
      ],
      { smooth: 24, seg: 40, cloth: [6, 26] },
    ); // rain cape
    b.lat(
      B.chest,
      VOID,
      [
        [21.3, 9.1],
        [12, 22],
        [4, 30],
      ],
      { in: 1, smooth: 16, seg: 40, cloth: [6, 26] },
    );
    arm(b, B.aL, B.fL, COAL, 1, BONE);
    arm(b, B.aR, B.fR, COAL, 1, BONE);
    b.sph(B.head, VOID, 6.6, { p: [0, 5, -1] });
    b.cyl(B.head, BONE, 6.6, 6.6, 1.6, { p: [0, 4.4, 5.6], r: [90, 0, 0], seg: 44 }); // a coin for a face
    b.box(B.head, VOID, 3.2, 3.2, 1, { p: [0, 4.4, 6.2] });
    b.lat(
      B.x1,
      STRAWC,
      [
        [0, 9],
        [3, 8.4],
        [18, 2.4],
        [39, -5],
        [40, -6],
      ],
      { smooth: 30, seg: 60 },
    );
    b.lat(
      B.x1,
      '#6d665a',
      [
        [40, -6],
        [18, 0.4],
        [0, 5],
      ],
      { in: 1, smooth: 16, seg: 60 },
    );
    b.cyl(B.wep, WOOD, 1.3, 1.3, 116, { p: [0, 0, 16], r: [90, 0, 0], seg: 12 });
    b.sph(B.wep, WOOD, 1, { p: [0, 0, 88], s: [1.3, 5.4, 22], seg: 20, seg2: 14 });
    b.cyl(B.x2, VOID, 0.3, 0.3, 14, { p: [0, -7, 2], seg: 5 });
    b.lat(
      B.x2,
      '#fff0cf',
      [
        [0, 0],
        [3.4, -0.4],
        [5.8, -5],
        [5.8, -11],
        [3.4, -15.6],
        [0, -16],
      ],
      { p: [0, -14, 2], smooth: 24, seg: 24, em: 1 },
    ); // the one warm light on the lake
  },
};
DEF.tide = {
  bones: skel({
    hip: ['root', 0, 54, 0],
    x1: ['head', 0, 11, -4],
    x2: ['head', 5, 8, -4],
    x3: ['head', -5, 8, -4],
    x4: ['chest', 0, 112, 0],
  }),
  make(b) {
    b.lat(
      B.chest,
      SNOW,
      [
        [0, 32],
        [3.4, 31.6],
        [8.4, 28],
        [9.8, 23],
        [7.4, 6],
        [11, -20],
        [21, -48],
        [27, -59],
      ],
      { smooth: 46, seg: 44, cloth: [-59, 0] },
    );
    b.lat(
      B.chest,
      SLATE,
      [
        [0, -46],
        [26.2, -58.8],
      ],
      { in: 1, seg: 40, cloth: [-59, 0] },
    );
    b.tor(B.chest, SLATE, 7, 1.5, { p: [0, 6, 0], r: [90, 0, 0] });
    for (const [u, f] of [
      [B.aL, B.fL],
      [B.aR, B.fR],
    ]) {
      b.lat(
        u,
        SNOW,
        [
          [0, 2.6],
          [3, 1.4],
          [3.6, -6],
          [4, -18],
          [0, -19],
        ],
        { smooth: 16, seg: 16 },
      );
      b.lat(
        f,
        SNOW,
        [
          [0, 2],
          [4, 0],
          [6.6, -12],
          [11, -32],
          [12.4, -40],
        ],
        { smooth: 22, seg: 26, s: [0.55, 1, 1], cloth: [-40, -6] },
      ); // long sleeves
      b.lat(
        f,
        SLATE,
        [
          [0, -20],
          [11.8, -39.6],
        ],
        { in: 1, seg: 24, s: [0.55, 1, 1], cloth: [-40, -6] },
      );
    }
    b.sph(B.head, VOID, 7.6, { p: [0, 7, -2] });
    mask(b, 4.9, 7, 3.8);
    for (const x of [-1, 1]) b.tor(B.head, VOID, 1.5, 0.32, { p: [x * 2.2, 7.4, 7], r: [0, x * 14, 205], arc: 2.3, seg: 12, rs: 6 }); // eyes closed
    // hair that still believes it is underwater
    for (const [k, x, h, bend] of [
      [B.x1, 0, 58, 4],
      [B.x1, -3, 48, -5],
      [B.x1, 3, 52, 6],
      [B.x2, -1, 50, 5],
      [B.x3, 1, 46, -5],
    ])
      b.tube(
        k,
        VOID,
        [
          [x, -4, 0],
          [x + bend, h * 0.3, -3],
          [x - bend * 0.6, h * 0.66, -5],
          [x + bend * 0.8, h, -7],
        ],
        [3.4, 2, 0.15],
        { n: 30, seg: 10 },
      );
    b.lat(
      B.x4,
      BRONZE,
      [
        [0, 22],
        [4, 21.4],
        [10, 17],
        [12.4, 6],
        [13.6, -8],
        [18, -16],
      ],
      { smooth: 34, seg: 44 },
    ); // her bell
    b.lat(
      B.x4,
      VOID,
      [
        [17.4, -15.8],
        [11, -6],
        [0, 0],
      ],
      { in: 1, smooth: 12, seg: 40 },
    );
    b.tor(B.x4, BRONZE, 3, 0.8, { p: [0, 24, 0] });
  },
};
DEF.emperor = {
  bones: skel({
    hip: ['root', 0, 62, 0],
    head: ['chest', 0, 38, 2],
    aL: ['chest', 15, 27, 0],
    aR: ['chest', -15, 27, 0],
    fL: ['aL', 0, -20, 0],
    fR: ['aR', 0, -20, 0],
    wep: ['fR', 0, -20, 1],
    x1: ['chest', 0, 44, -9],
    x3: ['root', 0, 0, 0],
    x4: ['root', 0, 0, 0],
  }),
  make(b) {
    // robe over robe over robe
    b.lat(
      B.chest,
      VOID,
      [
        [0, 38],
        [5, 37.4],
        [15, 32],
        [17.4, 25],
        [14, 4],
        [19, -24],
        [30, -52],
        [40, -67],
      ],
      { smooth: 50, seg: 56, cloth: [-67, -10] },
    );
    b.lat(
      B.chest,
      '#9b2025',
      [
        [33, -52],
        [39, -62],
        [44, -69],
        [0, -60],
      ],
      { seg: 56, cloth: [-67, -10] },
    );
    b.lat(
      B.chest,
      COAL,
      [
        [37, -60],
        [44, -67],
        [49.6, -71.4],
        [0, -66],
      ],
      { seg: 56, cloth: [-67, -10] },
    );
    b.tor(B.chest, '#9b2025', 14.4, 1.6, { p: [0, 5, 0], r: [90, 0, 0] });
    for (const [u, f] of [
      [B.aL, B.fL],
      [B.aR, B.fR],
    ]) {
      b.lat(
        u,
        VOID,
        [
          [0, 5],
          [6, 3],
          [6.4, -6],
          [6, -21],
          [0, -22],
        ],
        { smooth: 18, seg: 20 },
      );
      b.lat(
        f,
        VOID,
        [
          [0, 3],
          [6, 0],
          [8.4, -12],
          [13, -24],
        ],
        { smooth: 18, seg: 26 },
      );
      b.lat(
        f,
        '#9b2025',
        [
          [0, -12],
          [12.6, -23.8],
        ],
        { in: 1, seg: 26 },
      );
      b.sph(f, BONE, 3, { p: [0, -21, 0.4], seg: 14, seg2: 10 });
    }
    b.sph(B.head, VOID, 7.4, { p: [0, 6, -1] });
    mask(b, 5.4, 8.6, 4);
    slit(b, 0, 7, 7.3, 0.7, 0, 5);
    b.tor(B.x1, '#e9c98a', 27, 0.9, { seg: 80, em: 0.75 }); // a moon of his own
    b.blade(B.wep, STEEL, 84, 4.4, { p: [0, 0, 3], k: 0.07, em: 0.35 });
    b.cyl(B.wep, VOID, 1.4, 1.4, 20, { p: [0, 0, -8], r: [90, 0, 0], seg: 10 });
    // four spears that stand up for him
    for (const [k, xs] of [
      [B.x3, [34, 52]],
      [B.x4, [-34, -52]],
    ])
      xs.forEach((x, i) => {
        b.cyl(k, VOID, 0.8, 0.8, 138 - i * 18, { p: [x, 74 - i * 10, -14 - i * 8], seg: 10 });
        b.add(new THREE.ConeGeometry(2.6, 20, 4), k, STEEL, { p: [x, 152 - i * 19, -14 - i * 8], s: [1, 1, 0.4], em: 0.35 });
      });
  },
};
/* props */
const prop = (make, bones) => ({ bones: skel(Object.assign({ hip: ['root', 0, 0, 0] }, bones)), make });
DEF.boat = prop((b) => {
  const L = 104,
    N = 40,
    M = 14,
    P = [],
    Nn = [],
    I = [];
  // hull: a long leaf, lifted at both ends
  for (let i = 0; i <= N; i++) {
    const u = (i / N) * 2 - 1,
      w = 21 * Math.pow(1 - Math.pow(Math.abs(u), 2.4), 0.8),
      up = 13 * Math.pow(Math.abs(u), 3.4);
    for (let j = 0; j <= M; j++) {
      const a = (j / M) * Math.PI;
      P.push(u * L, 12 + up - Math.sin(a) * 15, Math.cos(a) * w);
      Nn.push(0, -Math.sin(a), Math.cos(a));
    }
  }
  for (let i = 0; i < N; i++)
    for (let j = 0; j < M; j++) {
      const a = i * (M + 1) + j,
        c = a + M + 1;
      I.push(a, c, a + 1, c, c + 1, a + 1);
    }
  const mk = (flip) => {
    const ge = new THREE.BufferGeometry();
    ge.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    ge.setAttribute('normal', new THREE.Float32BufferAttribute(flip ? Nn.map((v) => -v) : Nn, 3));
    ge.setIndex(flip ? I.slice().reverse() : I);
    return ge;
  };
  b.add(mk(false), B.hip, COAL);
  b.add(mk(true), B.hip, SLATE, { s: [0.985, 0.97, 0.94], p: [0, 0.8, 0] });
  b.box(B.hip, SLATE, 124, 1.4, 15, { p: [0, 5.4, 0] });
});
DEF.coin = prop((b) => b.cyl(B.hip, '#e9c98a', 2.1, 2.1, 0.5, { r: [90, 0, 0], seg: 36, em: 0.6 }));
DEF.halo = prop((b) => b.tor(B.hip, '#e9c98a', 27, 0.9, { seg: 80, em: 0.75, r: [90, 0, 0] }));
DEF.hat = prop((b) => {
  b.lat(
    B.hip,
    SNOW,
    [
      [0, 12.6],
      [2.4, 11.8],
      [14, 5],
      [27.6, -3.4],
      [28.4, -4.4],
    ],
    { smooth: 30, seg: 56 },
  );
  b.lat(
    B.hip,
    '#4a4f59',
    [
      [28.4, -4.4],
      [14, 2.6],
      [0, 8],
    ],
    { in: 1, smooth: 20, seg: 56 },
  );
});
DEF.lantern = prop((b) => {
  b.lat(
    B.hip,
    '#fff3da',
    [
      [0, 6],
      [11, 6],
      [13.4, 14],
      [13.4, 34],
      [11, 42],
      [0, 42],
    ],
    { smooth: 40, seg: 36, em: 0.92 },
  );
  b.cyl(B.hip, VOID, 8.4, 8.4, 1.8, { p: [0, 42.6, 0], seg: 30 });
  b.cyl(B.hip, VOID, 17, 17, 2, { p: [0, 3, 0], seg: 36 });
});
DEF.lotus = prop(
  (b) => {
    b.cyl(B.hip, '#53696a', 25, 25, 1, { p: [0, 0.6, 0], seg: 40 });
    const petal = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20,
        a = u * TAU;
      petal.push([Math.sin(a) * 5.4 * (0.75 + 0.25 * Math.cos(a)), 11 - Math.cos(a) * 11]);
    }
    for (const [k, n, tilt, s, c] of [
      [B.x1, 8, 64, 1, '#f4ecee'],
      [B.x2, 7, 40, 0.86, '#fbf7f7'],
      [B.x2, 5, 18, 0.7, '#ffffff'],
    ])
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 360 + tilt;
        b.ext(k, c, petal, 0.5, { bevel: 0.3, p: [Math.sin(a * D2R) * 2, 2.4, Math.cos(a * D2R) * 2], r: [tilt, a, 0], s: [s, s, 1] });
      }
    b.lat(
      B.x3,
      '#a9b3b4',
      [
        [0, 17],
        [2.4, 11],
        [3.4, 6],
        [0, 1],
      ],
      { smooth: 14, seg: 16 },
    );
  },
  { x1: ['root', 0, 0, 0], x2: ['root', 0, 0, 0], x3: ['root', 0, 0, 0] },
);

/* what is left of the village: a gate, and roofs that only show from low on the water */
function gateGeo() {
  const b = new Build(),
    C = '#2b3038',
    z = -690;
  for (const x of [-1, 1]) b.cyl(0, C, 9, 12, 350, { p: [x * 148, 130, z], r: [0, 0, x * 2], seg: 24 });
  b.box(0, C, 372, 15, 14, { p: [0, 224, z] });
  const beam = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 12 - 1;
    beam.push([u * 246, 296 + u * u * 22]);
  }
  for (let i = 24; i >= 0; i--) {
    const u = i / 12 - 1;
    beam.push([u * 236, 274 + u * u * 20]);
  }
  b.ext(0, C, beam, 26, { p: [0, 0, z], bevel: 1.5 });
  return b.geo();
}
function roofGeo() {
  const b = new Build(),
    C = '#2b3038';
  for (const [x, z, w, d, h, turn] of [
    [-690, -1090, 215, 120, 150, 24],
    [640, -1160, 240, 130, 168, -18],
    [1240, -980, 170, 90, 112, 32],
    [-1420, -260, 150, 110, 110, 78],
    [1440, 160, 160, 110, 116, 100],
  ]) {
    const s = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 7 - 1;
      s.push([u * w, h * Math.pow(1 - Math.abs(u), 1.35)]);
    }
    b.ext(0, C, s, d * 2, { p: [x, -10, z], r: [0, turn, 0] });
  }
  return b.geo();
}

/* the lanterns people float for the dead. one for every ten carried across, nearest last */
const LIGHTS = 40;
function lightsGeo() {
  const b = new Build(),
    at = [];
  // scattered, but never two in line from where the title is seen
  for (let i = 0, n = 0; n < LIGHTS && i < 4000; i++) {
    const z = -540 + hash(i * 1.7) * 640,
      x = (n % 2 ? 1 : -1) * (96 + hash(i * 3.7) * 440),
      a = x / (700 - z);
    if (Math.abs(a) > 0.5 || at.some((q) => Math.abs(q[2] - a) < 0.017)) continue;
    at.push([x, z, a]);
    n++;
  }
  for (const [x, z] of at)
    b.lat(0, '#ffe6b4', [[0, 12.4], [2.4, 12], [3.5, 10.4], [3.7, 3], [3, 0.4]], { p: [x, 0, z], smooth: 14, seg: 18, em: 1 });
  const ge = b.geo();
  ge.each = b.i.length / at.length;
  return ge;
}

/* ───────────── actors ───────────── */
const ZERO = [0, 0, 0];
class Actor {
  constructor(kind) {
    const d = DEF[kind];
    if (!d.geo) {
      const b = new Build();
      d.make(b);
      d.geo = b.geo();
    }
    this.kind = kind;
    this.b = {};
    this.root = new THREE.Object3D();
    for (const k of BN) {
      const [, x, y, z] = d.bones[k],
        o = k === 'root' ? this.root : new THREE.Object3D();
      o.position.set(x, y, z);
      o.rest = V3(x, y, z);
      this.b[k] = o;
    }
    for (const k of BN) if (d.bones[k][0]) this.b[d.bones[k][0]].add(this.b[k]);
    this.u = ownU();
    this.u.uB = { value: BN.map((k) => this.b[k].matrixWorld) };
    this.mat = figSet(this.u);
    this.group = new THREE.Group();
    this.fill = new THREE.Mesh(d.geo, this.mat.fill);
    this.refl = new THREE.Mesh(d.geo, this.mat.refl);
    this.shade = new THREE.Mesh(d.geo, this.mat.shade);
    this.refl.renderOrder = -4;
    this.shade.renderOrder = -3;
    for (const m of [this.fill, this.refl, this.shade]) {
      m.frustumCulled = false;
      m.matrixAutoUpdate = false;
      this.group.add(m);
    }
    this.cur = {};
    for (const k of BN) this.cur[k] = [0, 0, 0];
    this.lag = V3(0, 0, 0);
    this.hop = 0;
    this.fresh = true;
  }
  // pose: { bone: [x, y, z] degrees }. missing bones ease home
  pose(p, k = 1) {
    if (this.fresh) k = 1;
    for (const n of BN) {
      if (n === 'root') continue;
      const c = this.cur[n],
        t = p[n] || ZERO;
      for (let i = 0; i < 3; i++) c[i] += (t[i] - c[i]) * k;
      this.b[n].rotation.set(c[0] * D2R, c[1] * D2R, c[2] * D2R);
    }
    this.hop += ((p.y || 0) - this.hop) * k;
    this.b.hip.position.y = this.b.hip.rest.y + this.hop;
  }
  // cloth trails behind wherever the body has just been
  place(x, y, z, yaw, s = 1, sy = 1, dt = 1 / 60) {
    this.root.position.set(x, y, z);
    this.root.rotation.y = yaw;
    this.root.scale.set(s * (1 + (1 - sy) * 0.5), s * sy, s * (1 + (1 - sy) * 0.5));
    if (this.fresh) this.lag.set(x, y, z);
    this.fresh = false;
    const L = this.lag,
      k = damp(11, dt);
    L.x += (x - L.x) * k;
    L.y += (y - L.y) * k;
    L.z += (z - L.z) * k;
    const dx = L.x - x,
      dz = L.z - z,
      d = Math.hypot(dx, dz),
      m = d > 30 ? 30 / d : 1;
    this.u.uDr.value.set(dx * m, clamp((L.y - y) * 0.5, -4, 14) + Math.min(9, d * 0.22), dz * m);
  }
  done() {
    this.root.updateMatrixWorld(true);
  }
  clip(on, nx, ny, nz, d) {
    this.u.uClipOn.value = on ? 1 : 0;
    this.mat.fill.side = on ? THREE.DoubleSide : THREE.FrontSide;
    if (on) this.u.uCl.value.set(nx, ny, nz, d);
  }
}
const mix = (a, b, t) => {
  const o = { y: lerp(a.y || 0, b.y || 0, t) };
  for (const n of BN) {
    const p = a[n] || ZERO,
      q = b[n] || ZERO;
    if (a[n] || b[n]) o[n] = [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)];
  }
  return o;
};
/* poses, in degrees. arms: -x swings forward, +z opens the left arm, -z the right */
const POSE = {
  hero: {
    idle: {
      chest: [3, 10, 0],
      aL: [6, 0, 14],
      fL: [-14, 0, 0],
      aR: [12, 0, -22],
      fR: [-20, 0, 0],
      wep: [62, 0, 0],
      lL: [-5, 0, 3],
      lR: [7, 0, -3],
    },
    calm: { aL: [4, 0, 9], fL: [-16, 0, -8], aR: [4, 0, -9], fR: [-16, 0, 8] },
    leap: {
      chest: [34, -22, 0],
      aL: [62, 0, 30],
      fL: [-10, 0, 0],
      aR: [-92, -16, -20],
      fR: [-6, 0, 0],
      wep: [80, 0, 0],
      lL: [-58, 0, 4],
      lR: [40, 0, -4],
      head: [-20, 12, 0],
      y: 4,
    },
    land: {
      chest: [24, 24, 0],
      aL: [34, 0, 44],
      fL: [-10, 0, 0],
      aR: [-26, 36, -70],
      fR: [-4, 0, 0],
      wep: [74, 0, 0],
      lL: [-38, 0, 8],
      lR: [30, 0, -8],
      y: -9,
    },
    sheathe: {
      chest: [10, 26, 0],
      aL: [-22, 0, 14],
      fL: [-46, 0, -26],
      aR: [-30, 32, 0],
      fR: [-66, 0, 28],
      wep: [122, 0, 0],
      lL: [-16, 0, 5],
      lR: [14, 0, -5],
      head: [8, -22, 0],
      y: -3,
    },
    hurt: { chest: [-24, 0, 6], head: [-14, 0, 8], aL: [-36, 0, 56], aR: [-44, 0, -56], lL: [-26, 0, 0], lR: [10, 0, 0] },
    offer: { aR: [-76, 0, -2], fR: [-10, 0, 0], aL: [4, 0, 9], fL: [-16, 0, -8], chest: [6, 0, 0], head: [8, 0, 0] },
    sit: { lL: [-84, 0, 6], lR: [-84, 0, -6], aL: [-24, 0, 8], fL: [-36, 0, 0], aR: [-24, 0, -8], fR: [-36, 0, 0], y: -22 },
  },
  ronin: {
    idle: { chest: [7, 0, 0], aR: [-14, 0, -22], fR: [-22, 0, 0], wep: [46, 0, 0], aL: [6, 0, 16], fL: [-14, 0, 0] },
    wind: { chest: [-8, -42, 0], aR: [-152, 0, -24], fR: [-34, 0, 0], wep: [66, 0, 0], aL: [-60, 0, 16], fL: [-24, 0, 0] },
    hit: { chest: [36, 38, 0], aR: [-62, 26, 0], fR: [-4, 0, 0], wep: [84, 0, 0], aL: [40, 0, 44], y: -4 },
  },
  archer: {
    idle: { aL: [-26, 0, 14], fL: [-20, 0, 0], aR: [0, 0, -10], fR: [-20, 0, 0], wep: [48, 0, 0] },
    wind: { chest: [0, -72, 0], head: [0, 72, 0], aL: [-8, 0, 88], wep: [0, 90, 90], aR: [-16, 0, -88], fR: [0, 0, 128] },
    hit: { chest: [0, -72, 0], head: [0, 72, 0], aL: [-8, 0, 88], wep: [0, 90, 90], aR: [24, 0, -108], fR: [0, 0, 20] },
  },
  oni: {
    idle: { chest: [8, 0, 0], aR: [-10, 0, -16], fR: [-14, 0, 0], wep: [84, 0, 0], aL: [-6, 0, 14], fL: [-18, 0, 0], head: [-6, 0, 0] },
    wind: {
      chest: [-18, 0, 0],
      aR: [-172, 0, 6],
      fR: [-22, 0, 0],
      wep: [70, 0, 0],
      aL: [-166, 0, -6],
      fL: [-26, 0, 0],
      head: [12, 0, 0],
      y: 3,
    },
    hit: { chest: [46, 0, 0], aR: [-58, 0, 6], fR: [-4, 0, 0], wep: [74, 0, 0], aL: [-54, 0, -6], head: [-32, 0, 0], y: -5 },
  },
  monk: {
    idle: { aR: [-48, 0, -10], fR: [-24, 0, 0], wep: [-18, 0, 0], aL: [-34, 0, 4], fL: [-60, 0, -26] },
    wind: { chest: [-6, 0, 0], aR: [-108, 0, -10], fR: [-16, 0, 0], wep: [34, 0, 0], aL: [-34, 0, 4], fL: [-60, 0, -26] },
    hit: { chest: [10, 0, 0], aR: [-46, 0, -10], fR: [-8, 0, 0], wep: [-36, 0, 0], aL: [-40, 0, 34], y: -2 },
  },
  warden: {
    idle: { aL: [-62, 0, -10], fL: [-22, 0, 0], x1: [84, 0, 0], aR: [-14, 0, -22], fR: [-40, 0, 0], wep: [30, 0, 0], chest: [4, 0, 0] },
    wind: { chest: [-6, -30, 0], aL: [-56, 0, 28], fL: [-8, 0, 0], x1: [64, 0, 0], aR: [-142, 0, -16], fR: [-32, 0, 0], wep: [66, 0, 0] },
    hit: { chest: [28, 32, 0], aL: [10, 0, 66], x1: [0, 0, 0], aR: [-74, 18, 0], fR: [-4, 0, 0], wep: [82, 0, 0], y: -4 },
  },
  ferry: {
    idle: {
      chest: [12, 0, 0],
      head: [-16, 0, 0],
      aR: [-54, 0, -14],
      fR: [-30, 0, 0],
      wep: [-6, 0, 0],
      aL: [-24, 0, 22],
      fL: [-40, 0, 0],
      x2: [52, 0, 0],
    },
    wind: {
      chest: [-6, -56, 0],
      aR: [-128, 0, -32],
      fR: [-22, 0, 0],
      wep: [62, -20, 0],
      aL: [-70, 0, 16],
      fL: [-16, 0, 0],
      x2: [90, 0, 0],
      head: [0, 36, 0],
    },
    hit: { chest: [38, 46, 0], aR: [-70, 26, 0], fR: [-4, 0, 0], wep: [84, 0, 0], aL: [30, 0, 54], x2: [-20, 0, 0], y: -5 },
    palm: {
      chest: [8, 0, 0],
      head: [-10, 0, 0],
      aL: [-82, 0, 2],
      fL: [-8, 0, 0],
      x2: [90, 0, 0],
      aR: [-14, 0, -14],
      fR: [-46, 0, 0],
      wep: [-26, 0, 0],
    },
    row: {
      chest: [20, 0, 0],
      head: [-10, 0, 0],
      aR: [-66, 0, -4],
      fR: [-16, 0, 0],
      wep: [112, 0, 0],
      aL: [-58, 0, 10],
      fL: [-16, 0, 0],
      x2: [74, 0, 0],
    },
  },
  tide: {
    idle: { aL: [-14, 0, 26], fL: [-18, 0, 0], aR: [-14, 0, -26], fR: [-18, 0, 0], y: 3 },
    wind: {
      aL: [-30, 0, 118],
      fL: [-8, 0, 14],
      aR: [-30, 0, -118],
      fR: [-8, 0, -14],
      chest: [-10, 0, 0],
      head: [-10, 0, 0],
      x4: [0, 0, 22],
      y: 10,
    },
    hit: { aL: [-62, 0, 24], aR: [-62, 0, -24], chest: [18, 0, 0], head: [10, 0, 0], x4: [0, 0, -22] },
    calm: { aL: [2, 0, 12], fL: [-10, 0, -6], aR: [2, 0, -12], fR: [-10, 0, 6], head: [10, 0, 0] },
  },
  emperor: {
    idle: { aR: [-24, 0, -22], fR: [-22, 0, 0], wep: [48, 0, 0], aL: [-14, 0, 22], fL: [-40, 0, 0] },
    wind: { chest: [-8, -38, 0], aR: [-156, 0, -20], fR: [-24, 0, 0], wep: [68, 0, 0], aL: [-50, 0, 32], fL: [-24, 0, 0] },
    hit: { chest: [26, 40, 0], aR: [-66, 26, 0], fR: [-4, 0, 0], wep: [82, 0, 0], aL: [30, 0, 54], y: -4 },
    decree: { aR: [-172, 0, -14], fR: [-4, 0, 0], wep: [86, 0, 0], aL: [-60, 0, 60], fL: [-10, 0, 0], chest: [-8, 0, 0] },
    fall: { chest: [18, 0, 0], head: [16, 0, 0], aL: [-10, 0, 14], fL: [-20, 0, 0], aR: [-10, 0, -14], fR: [-20, 0, 0], wep: [70, 0, 0] },
  },
};
