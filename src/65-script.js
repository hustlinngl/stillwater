/* ───────────── the script ─────────────
   A scene is a list of shots. One camera, one slow move, at most one line.
   c   camera [x,y,z, look x,y,z, lens]    to  where it drifts    d  least seconds
   a   actors: k kind, p place, r yaw°, s scale, q pose, q2/t2 a later pose, mv drift per second, rise seconds to surface
   say [who, words]   name [NAME, what to know]   ink t→0..1 whiteness   sun [azimuth, height, size, strength]   */
const HIM = 'Ferryman',
  HER = 'Tide Caller',
  EMP = 'Emperor',
  YOU = 'Traveller';
const ease = (u) => {
  u = clamp(u, 0, 1);
  return u * u * (3 - 2 * u);
};
const SCENES = {
  opening: {
    name: 'The valley',
    pal: 0,
    shots: [
      { env: 1, c: [-90, 20, 620, 0, 92, -200, 28], to: [-60, 24, 590, 0, 92, -200, 28], a: [{ k: 'boat', p: [70, 0, 80], r: 8, bob: 1 }, { k: 'hero', p: [64, 26, 80], r: 172, q: 'sit', bob: 1 }], say: ['', 'The valley was flooded in one night.'], s: 'bell' },
      { env: 1, c: [-330, 46, -300, -700, 66, -1090, 28], to: [-360, 40, -330, -700, 66, -1090, 28], say: ['', 'Four hundred people were asleep.'] },
      { env: 1, c: [46, 74, 250, 8, 104, -200, 30], to: [34, 78, 220, 8, 108, -200, 30], a: [{ k: 'boat', p: [0, 0, 0], r: 90, bob: 1 }, { k: 'hero', p: [0, 8, -10], r: 180, q: 'calm', bob: 1 }], say: ['', 'After dark, they still get up.'] },
      {
        c: [70, 26, 300, 0, 62, 0, 28],
        to: [56, 26, 280, 0, 62, 0, 28],
        a: [{ k: 'ronin', p: [54, 0, -30], r: -60, q: 'idle' }, { k: 'hero', p: [-54, 0, 40], r: -70, q: 'land' }],
        fx: (t) => t > 0.5 && gash(54, 54, -14, WHITE),
        say: ['', 'Cut them, and they will not fall.'],
        s: 'cut',
      },
      {
        c: [60, 26, 284, 0, 62, 0, 28],
        to: [48, 26, 262, 0, 62, 0, 28],
        cut: 1,
        a: [{ k: 'ronin', p: [54, 0, -30], r: -60, q: 'idle', split: 2.1 }, { k: 'hero', p: [-54, 0, 40], r: -70, q: 'land', q2: 'sheathe', t2: 0.3, blade: [0.4, 2] }],
        fx: (t) => t < 2.1 && gash(54, 54, -14, t > 1.9 ? RED : WHITE),
        ink: (t) => ease((t - 1.7) * 6) * (1 - ease((t - 3) * 1.4)),
        say: ['', 'Not until the sword is put away.'],
        d: 4.4,
      },
    ],
  },
  ronin: {
    name: 'Ronin',
    minor: 1,
    pal: 0,
    shots: [{ c: [44, 12, 300, 0, 66, 0, 28], to: [20, 10, 262, 0, 66, 0, 28], a: [{ k: 'ronin', p: [0, 0, 0], r: 6, q: 'idle', rise: 1.8 }, { k: 'ronin', p: [-120, 0, -170], r: 16, q: 'idle', rise: 2.5 }, { k: 'ronin', p: [130, 0, -260], r: -14, q: 'idle', rise: 3 }], name: ['RONIN', 'Paid to guard the village. Nobody told them it was over.'], s: 'wave', d: 4.2 }],
  },
  archer: {
    name: 'Archer',
    minor: 1,
    pal: 0,
    shots: [{ c: [150, 50, 260, 6, 74, 0, 28], to: [126, 46, 236, 6, 74, 0, 28], a: [{ k: 'archer', p: [0, 0, 0], r: 74, q: 'idle', q2: 'wind', t2: 0.9, rise: 1.2 }], name: ['ARCHER', 'Shoots in a straight line. Step aside.'], s: 'wave', d: 3.8 }],
  },
  oni: {
    name: 'Brute',
    minor: 1,
    pal: 0,
    shots: [{ c: [-50, 10, 330, 0, 72, 0, 28], to: [-34, 8, 290, 0, 74, 0, 28], a: [{ k: 'oni', p: [0, 0, 0], r: -4, s: 1.1, q: 'idle', rise: 2 }], name: ['BRUTE', 'Takes three cuts.'], s: 'slam', d: 3.6 }],
  },
  monk: {
    name: 'Bell monk',
    minor: 1,
    pal: 0,
    shots: [{ c: [-120, 70, 300, 0, 60, 0, 28], to: [-100, 66, 280, 0, 60, 0, 28], a: [{ k: 'monk', p: [0, 0, 0], r: -10, q: 'wind', q2: 'hit', t2: 0.9 }], ring: [0, 0, 0.9], name: ['BELL MONK', 'Leap over the ring as it reaches you.'], s: 'bell', d: 3.8 }],
  },
  warden: {
    name: 'Warden',
    minor: 1,
    pal: 1,
    shots: [
      { c: [18, 48, 250, 6, 62, 0, 28], to: [12, 48, 210, 6, 62, 0, 28], rain: 1, a: [{ k: 'warden', p: [0, 0, 0], r: 0, q: 'idle' }], s: 'clang', d: 1.9 },
      { c: [170, 44, -170, 0, 60, 20, 28], to: [150, 42, -160, 0, 60, 20, 28], rain: 1, sun: [Math.PI, 0.2, 0.1, 0], a: [{ k: 'warden', p: [0, 0, 0], r: 0, q: 'idle' }], name: ['WARDEN', 'The front is closed. Go behind.'], d: 3.4 },
    ],
  },
  ferryIn: {
    name: 'The Ferryman',
    pal: 0,
    shots: [
      { env: 1, c: [0, 26, 560, 0, 90, -200, 28], to: [0, 26, 545, 0, 90, -200, 28], a: [{ k: 'boat', p: [-120, 0, -120], r: 6, s: 1.3, bob: 1, mv: [13, 0, 3] }, { k: 'ferry', p: [-128, 12, -120], r: 70, s: 1.25, q: 'row', bob: 1, mv: [13, 0, 3] }], s: 'bell', d: 3.4 },
      { env: 1, c: [70, 40, 330, 0, 98, 0, 28], to: [58, 38, 306, 0, 100, 0, 28], a: [{ k: 'boat', p: [0, 0, 0], r: 14, s: 1.3, bob: 1 }, { k: 'ferry', p: [-10, 10, 0], r: 16, s: 1.25, q: 'palm', bob: 1 }], say: [HIM, 'One coin each, to cross.'] },
      { c: [110, 60, -250, 0, 74, 0, 28], to: [96, 60, -236, 0, 74, 0, 28], sun: [Math.PI, 0.2, 0.1, 0], a: [{ k: 'hero', p: [62, 0, 0], r: -90, q: 'calm' }, { k: 'ferry', p: [-64, 0, 0], r: 90, q: 'idle' }], say: [HIM, 'Four hundred, in one night. None of them had a coin.'] },
      { c: [26, 74, 190, 2, 98, 0, 26], to: [20, 76, 168, 2, 98, 0, 26], a: [{ k: 'ferry', p: [0, 0, 0], r: 4, q: 'palm' }], say: [HIM, 'So no one crosses.'] },
      { c: [-80, 10, 360, 0, 98, 0, 28], to: [-62, 8, 320, 0, 100, 0, 28], cut: 1, a: [{ k: 'ferry', p: [0, 0, 0], r: -10, s: 1.25, q: 'idle', q2: 'wind', t2: 0.5 }], name: ['THE FERRYMAN', 'When he dives, watch for the hat.'], s: 'slam', d: 3.6 },
    ],
  },
  ferryOut: {
    name: 'One coin',
    pal: 0,
    shots: [
      { c: [0, 54, 290, 0, 76, 0, 28], to: [0, 54, 270, 0, 76, 0, 28], a: [{ k: 'ferry', p: [58, 0, 0], r: -88, q: 'palm' }, { k: 'hero', p: [-52, 0, 0], r: 90, q: 'calm', q2: 'offer', t2: 0.7 }, { k: 'coin', p: [-15, 71, 9], r: 0, at: 1.2 }], say: [HIM, 'What is this?'] },
      { c: [120, 74, 130, -30, 88, 0, 26], to: [108, 74, 122, -30, 88, 0, 26], a: [{ k: 'hero', p: [-52, 0, 0], r: 90, q: 'offer' }, { k: 'coin', p: [-15, 71, 9], r: 40 }], say: [YOU, 'For one of them.'] },
      { c: [-26, 78, 180, 0, 98, 0, 26], to: [-22, 80, 164, 0, 98, 0, 26], a: [{ k: 'ferry', p: [0, 0, 0], r: -6, q: 'palm' }], say: [HIM, 'Then I can start.'] },
      { env: 1, c: [-40, 26, 640, 0, 92, -200, 28], to: [-40, 26, 655, 0, 92, -200, 28], a: [{ k: 'boat', p: [-40, 0, 90], r: 35, s: 1.3, bob: 1, mv: [13, 0, -9] }, { k: 'ferry', p: [-94, 12, 128], r: 125, s: 1.05, q: 'row', bob: 1, mv: [13, 0, -9] }, { k: 'ronin', p: [-36, 9, 87], r: 125, s: 0.9, q: 'none', bob: 1, mv: [13, 0, -9], hide: 'wep' }, { k: 'ronin', p: [6, 10, 58], r: 125, s: 0.88, q: 'none', bob: 1, mv: [13, 0, -9], hide: 'wep' }], s: 'bell', d: 5 },
    ],
  },
  tideIn: {
    name: 'The Tide Caller',
    pal: 1,
    shots: [
      { env: 1, rain: 1, c: [-60, 24, 560, 0, 104, -160, 28], to: [-44, 24, 536, 0, 104, -160, 28], a: [{ k: 'tide', p: [0, 2, -60], r: -4, s: 1.25, q: 'idle' }], say: [HER, 'I rang the bell all night.'], s: 'bell' },
      { rain: 1, c: [40, 74, 210, 2, 92, 0, 26], to: [30, 76, 186, 2, 92, 0, 26], a: [{ k: 'tide', p: [0, 0, 0], r: 6, q: 'calm' }], say: [HER, 'They said it was a lovely sound.'] },
      { env: 1, rain: 1, c: [70, 84, 280, -10, 84, -160, 30], to: [58, 84, 262, -10, 84, -160, 30], a: [{ k: 'hero', p: [28, 0, 60], r: 190, q: 'calm' }, { k: 'tide', p: [-46, 2, -120], r: 14, s: 1.2, q: 'idle' }], say: [YOU, "I'm sorry."] },
      { rain: 1, c: [44, 12, 400, 0, 112, 0, 28], to: [30, 10, 360, 0, 114, 0, 28], cut: 1, a: [{ k: 'tide', p: [0, 0, 0], r: -2, s: 1.2, q: 'idle', q2: 'wind', t2: 0.4 }], ring: [0, 0, 0.6], name: ['THE TIDE CALLER', 'Her rings begin at the lotuses.'], s: 'boom', d: 3.8 },
    ],
  },
  tideOut: {
    name: 'Quiet',
    pal: 1,
    shots: [
      { c: [-34, 78, 200, 0, 92, 0, 26], to: [-26, 80, 184, 0, 92, 0, 26], a: [{ k: 'tide', p: [0, 0, 0], r: -6, q: 'calm' }], say: [HER, 'Did anyone come?'] },
      { c: [60, 72, 170, 0, 84, 0, 26], to: [52, 74, 158, 0, 84, 0, 26], a: [{ k: 'hero', p: [0, 0, 0], r: 24, q: 'calm' }], say: [YOU, 'I did. Too late.'] },
      { env: 1, c: [0, 40, 480, 0, 92, -120, 28], to: [0, 40, 462, 0, 92, -120, 28], a: [{ k: 'tide', p: [48, 0, 0], r: -50, q: 'calm' }, { k: 'hero', p: [-48, 0, 10], r: 60, q: 'calm' }], d: 2.6 },
      { env: 1, c: [0, 40, 462, 0, 92, -120, 28], to: [0, 40, 446, 0, 92, -120, 28], cut: 1, a: [{ k: 'tide', p: [48, 0, 0], r: -50, q: 'calm', mv: [0, -17, 0] }, { k: 'hero', p: [-48, 0, 10], r: 60, q: 'calm' }], say: [HER, "It's quiet."], d: 4.6 },
    ],
  },
  emperorIn: {
    name: 'The Drowned Emperor',
    pal: 2,
    shots: [
      { env: 1, sun: [0, 0.2, 0.17, 1], c: [0, 20, 620, 0, 118, -120, 28], to: [0, 20, 590, 0, 118, -120, 28], a: [{ k: 'emperor', p: [0, 0, -60], r: 0, s: 1.4, q: 'idle' }, { k: 'hero', p: [-90, 0, 190], r: 170, q: 'calm' }], say: [EMP, 'I wanted somewhere for the moon to rest.'], s: 'boom' },
      { sun: [0, 0.2, 0.17, 0], c: [-60, 72, 170, 0, 84, 0, 26], to: [-52, 74, 158, 0, 84, 0, 26], a: [{ k: 'hero', p: [0, 0, 0], r: -24, q: 'calm' }], say: [YOU, 'People lived here.'] },
      { sun: [0, 0.2, 0.17, 0], c: [20, 88, 220, 0, 112, 0, 26], to: [14, 90, 196, 0, 112, 0, 26], a: [{ k: 'emperor', p: [0, 0, 0], r: 2, q: 'idle' }], say: [EMP, 'And now there is a view.'] },
      { sun: [0, 0.24, 0.2, 1], c: [-30, 8, 470, 0, 122, 0, 28], to: [-20, 8, 420, 0, 124, 0, 28], cut: 1, a: [{ k: 'emperor', p: [0, 0, 0], r: 0, s: 1.25, q: 'idle', q2: 'decree', t2: 0.5 }], name: ['THE DROWNED EMPEROR', 'Spears fall where you stand.'], s: 'slam', d: 4 },
    ],
  },
  emperorOut: {
    name: 'A view',
    pal: 2,
    shots: [
      { sun: [0, 0.2, 0.17, 0], c: [-30, 80, 240, 0, 106, 0, 26], to: [-24, 82, 220, 0, 106, 0, 26], a: [{ k: 'emperor', p: [0, -4, 0], r: -4, q: 'fall' }], say: [EMP, 'Who will look at it, when I am gone?'] },
      { sun: [0, 0.2, 0.17, 0], c: [60, 72, 170, 0, 84, 0, 26], to: [52, 74, 158, 0, 84, 0, 26], a: [{ k: 'hero', p: [0, 0, 0], r: 24, q: 'calm' }], say: [YOU, "No one. It's only a lake."] },
      { env: 1, sun: [0, 0.2, 0.17, 1], c: [0, 60, 330, 0, 60, -120, 28], to: [0, 64, 350, 0, 60, -120, 28], a: [{ k: 'halo', p: [0, 34, 0], r: 0, mv: [0, -9, 0] }], ring: [0, 0, 3.4], s: 'sink', d: 5.4 },
    ],
  },
  last: {
    name: 'The last one',
    pal: 3,
    shots: [
      { env: 1, lights: 39, sun: [0, 0.1, 0.12, 1], c: [30, 46, 420, 0, 90, -100, 28], to: [22, 46, 400, 0, 90, -100, 28], a: [{ k: 'boat', p: [40, 0, -20], r: 12, s: 1.3, bob: 1 }, { k: 'ferry', p: [20, 11, -20], r: -36, s: 1.15, q: 'idle', bob: 1 }, { k: 'hero', p: [-74, 0, 40], r: 126, q: 'calm' }], say: [HIM, 'Three hundred and ninety-nine.'], s: 'bell' },
      { sun: [0, 0.1, 0.12, 0], c: [-60, 72, 170, 0, 84, 0, 26], to: [-52, 74, 158, 0, 84, 0, 26], a: [{ k: 'hero', p: [0, 0, 0], r: -24, q: 'calm' }], say: [YOU, 'Who is missing?'] },
      { sun: [0, 0.1, 0.12, 0], c: [20, 74, 190, 2, 98, 0, 26], to: [12, 76, 160, 2, 98, 0, 26], a: [{ k: 'ferry', p: [0, 0, 0], r: 2, q: 'idle', hide: 'wep' }], say: [HIM, 'You are.'], d: 4 },
      { env: 1, lights: 39, sun: [0, 0.1, 0.12, 1], c: [0, 44, 250, 0, 40, -120, 28], to: [0, 40, 232, 0, 40, -120, 28], a: [{ k: 'hat', p: [0, 5, 0], r: 20, bob: 1 }], ring: [0, 0, 0.6], d: 4.6 },
      { env: 1, lights: 40, sun: [0, 0.1, 0.12, 1], c: [0, 26, 660, 0, 92, -200, 28], to: [0, 30, 720, 0, 92, -200, 28], a: [{ k: 'boat', p: [-60, 0, 60], r: 35, s: 1.4, bob: 1, mv: [12, 0, -8.4] }, { k: 'ferry', p: [-122, 13, 103], r: 125, s: 1.02, q: 'row', bob: 1, mv: [12, 0, -8.4] }, { k: 'hero', p: [-56, 10, 57], r: 125, s: 0.98, q: 'calm', bob: 1, mv: [12, 0, -8.4], hide: 'x1' }, { k: 'tide', p: [0, 11, 18], r: 125, s: 0.86, q: 'calm', bob: 1, mv: [12, 0, -8.4], noBell: 1 }], say: ['', 'Four hundred.'], s: 'bell', d: 8 },
    ],
  },
  wander: {
    name: 'Other valleys',
    pal: 0,
    shots: [
      { env: 1, c: [0, 26, 700, 0, 92, -200, 28], to: [0, 26, 730, 0, 92, -200, 28], a: [{ k: 'hero', p: [-40, 0, 60], r: 176, q: 'calm' }], say: ['', 'There are other valleys.'], s: 'bell' },
      { c: [60, 10, 340, 0, 76, 0, 28], to: [48, 8, 316, 0, 76, 0, 28], sun: [0, 0.2, 0.115, 1], a: [{ k: 'ronin', p: [60, 0, -140], r: -14, q: 'idle', rise: 1.6 }, { k: 'monk', p: [-70, 0, -190], r: 12, q: 'idle', rise: 2.2 }, { k: 'hero', p: [-20, 0, 60], r: 170, q: 'calm' }], say: ['', 'In all of them, someone is still awake.'], s: 'wave' },
    ],
  },
  ending: {
    name: 'Morning',
    pal: 3,
    shots: [
      { env: 1, sun: [0, 0.1, 0.12, 1], c: [60, 26, 600, 0, 92, -200, 28], to: [40, 26, 570, 0, 92, -200, 28], a: [{ k: 'hero', p: [-30, 0, 120], r: 176, q: 'calm' }], s: 'boon', d: 3.4 },
      { env: 1, sun: [0, 0.1, 0.12, 1], c: [50, 60, 330, 10, 88, -60, 28], to: [42, 60, 316, 10, 88, -60, 28], a: [{ k: 'boat', p: [64, 0, -40], r: 10, s: 1.3, bob: 1, mv: [-4, 0, 1] }, { k: 'ferry', p: [80, 11, -40], r: -50, s: 1.1, q: 'palm', bob: 1, mv: [-4, 0, 1] }, { k: 'hero', p: [-64, 0, 30], r: 130, q: 'calm' }], say: [HIM, 'Room for one more.'] },
      { env: 1, sun: [0, 0.1, 0.12, 1], c: [0, 26, 660, 0, 92, -200, 28], to: [0, 26, 690, 0, 92, -200, 28], a: [{ k: 'boat', p: [-60, 0, 60], r: 35, s: 1.4, bob: 1, mv: [12, 0, -8.4] }, { k: 'ferry', p: [-122, 13, 103], r: 125, s: 1.02, q: 'row', bob: 1, mv: [12, 0, -8.4] }, { k: 'hero', p: [-56, 10, 57], r: 125, s: 0.98, q: 'calm', bob: 1, mv: [12, 0, -8.4] }, { k: 'tide', p: [0, 11, 18], r: 125, s: 0.86, q: 'calm', bob: 1, mv: [12, 0, -8.4], noBell: 1 }], s: 'bell', d: 6.5 },
    ],
  },
};
