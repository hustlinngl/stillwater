import * as THREE from 'three';
/* ───────────── utilities ───────────── */
const $ = (id) => document.getElementById(id),
  TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a),
  damp = (k, dt) => 1 - Math.exp(-k * dt);
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const segD2 = (px, py, ax, ay, bx, by) => {
  const dx = bx - ax,
    dy = by - ay,
    l = dx * dx + dy * dy;
  const t = l > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / l, 0, 1) : 0,
    ex = px - ax - dx * t,
    ey = py - ay - dy * t;
  return ex * ex + ey * ey;
};
const pool = (n, f) => {
  const a = [];
  for (let i = 0; i < n; i++) a.push(f(i));
  return a;
};
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.3 : 1;

/* ───────────── colour ─────────────
   White is yours. Red is danger. Everything else is weather. */
const INK = '#14171c',
  WHITE = '#ffffff',
  RED = '#e02a2f';
// what the fight writes on screen: names kept from the simulation
const MOON = 'hud',
  AMBER = 'hud',
  HOT = 'hud';
const SANS = '"Hanken Grotesk",-apple-system,"Helvetica Neue",Arial,sans-serif';
const F22 = 15,
  F28 = 17,
  F34 = 19,
  F48 = 40,
  F84 = 64;
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
const AW = 1000,
  AH = 590; // arena half extents
const CH = 40; // chest height
const NR = 24, // ripples the water shader can hold
  NL = 10; // hit flashes

/* ───────────── the night: three acts, then dawn ───────────── */
const LAST = 15; // the wave that ends the night
const ACTS = [
  { name: 'Mist', key: 1 },
  { name: 'Rain', key: 0.891 },
  { name: 'Red sun', key: 0.749 },
  { name: 'Dawn', key: 1.122 },
];
let act = 0,
  won = false,
  wx = 0;
const BOSS = ['The Ferryman', 'The Tide Caller', 'The Drowned Emperor'];
const bossV = () => (Math.floor(wave / 5) - 1) % 3;

/* ───────────── view ───────────── */
let W = 1,
  H = 1,
  DPR = 1,
  SC = 1,
  VW = 1600,
  VH = 900,
  UI = 1,
  UW = 1600,
  UH = 900,
  snapReq = false,
  slice = -1;
const safe = { t: 0, r: 0, b: 0, l: 0 };
