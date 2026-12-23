/* ───────────── audio ───────────── */
let ac = null,
  master,
  musicBus,
  sfx,
  verb,
  verbG,
  humG,
  noiseBuf,
  hissG,
  hissF,
  rainG,
  muted = false,
  musicOn = true,
  restN = 6, // steps of silence closing each 32-step phrase
  tuned = 0, // the act the drone and hum are tuned to
  nextStep = 0,
  stepI = 0,
  pan = 0;
const SCALE = [146.83, 155.56, 196, 220, 233.08]; // D in-scale
const note = (i) => ACTS[act].key * SCALE[((i % 5) + 5) % 5] * Math.pow(2, Math.floor(i / 5));
// long chains climb to note(14), then circle the top five notes instead of turning shrill
const TOP = 14;
const wrapTop = (i) => (i <= TOP ? i : TOP - 4 + ((i - TOP - 1) % 5));
const MUSIC_VOL = 0.42,
  VERB_VOL = 0.24;
const VOICES = []; // sustained oscillators, retuned with the act: { o, f }
function initAudio() {
  if (ac) {
    if (ac.state !== 'running' && state !== 'pause') ac.resume();
    return;
  }
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return;
  try {
    ac = new C();
  } catch (e) {
    ac = null;
    return;
  }
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -8;
  comp.ratio.value = 3;
  comp.knee.value = 12;
  comp.connect(ac.destination);
  master = ac.createGain();
  master.gain.value = muted ? 0 : 0.8;
  master.connect(comp);
  sfx = ac.createGain();
  const biquad = (type, f) => {
    const b = ac.createBiquadFilter();
    b.type = type;
    b.frequency.value = f;
    return b;
  };
  const shelf = biquad('highshelf', 3800);
  shelf.gain.value = -6;
  sfx.connect(shelf);
  shelf.connect(master);
  musicBus = ac.createGain();
  musicBus.gain.value = musicOn ? MUSIC_VOL : 0;
  const musicLP = biquad('lowpass', 2600);
  musicBus.connect(musicLP);
  musicLP.connect(master);
  const sr = ac.sampleRate;
  noiseBuf = ac.createBuffer(1, sr * 2, sr);
  const nd = noiseBuf.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const ir = ac.createBuffer(2, sr * 2.4, sr);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2);
  }
  verb = ac.createConvolver();
  verb.buffer = ir;
  verbG = ac.createGain();
  verbG.gain.value = VERB_VOL;
  const verbLP = biquad('lowpass', 2000);
  verb.connect(verbLP);
  verbLP.connect(verbG);
  verbG.connect(master);
  // lapping water + drone
  const w = ac.createBufferSource();
  w.buffer = noiseBuf;
  w.loop = true;
  const wf = ac.createBiquadFilter();
  wf.type = 'lowpass';
  wf.frequency.value = 280;
  const wg = ac.createGain();
  wg.gain.value = 0.028;
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.17;
  const lg = ac.createGain();
  lg.gain.value = 0.018;
  lfo.connect(lg);
  lg.connect(wg.gain);
  w.connect(wf);
  wf.connect(wg);
  wg.connect(musicBus);
  w.start();
  lfo.start();
  tuned = act;
  VOICES.length = 0;
  const voice = (f, out) => {
    const o = ac.createOscillator();
    o.frequency.value = f * ACTS[act].key;
    o.connect(out);
    o.start();
    VOICES.push({ o, f });
  };
  const droneG = ac.createGain();
  droneG.gain.value = 0.012;
  droneG.connect(musicBus);
  voice(73.4, droneG);
  voice(110, droneG);
  // the drawn blade's own note, heard only once the world has gone quiet
  humG = ac.createGain();
  humG.gain.value = 0;
  humG.connect(sfx);
  voice(SCALE[0], humG);
  voice(SCALE[0] * 1.5, humG);
  // continuous sheathe hiss, opened by gain
  const hiss = ac.createBufferSource();
  hiss.buffer = noiseBuf;
  hiss.loop = true;
  hissF = ac.createBiquadFilter();
  hissF.type = 'bandpass';
  hissF.Q.value = 1.4;
  hissF.frequency.value = 1000;
  hissG = ac.createGain();
  hissG.gain.value = 0;
  hiss.connect(hissF);
  hissF.connect(hissG);
  hissG.connect(sfx);
  hiss.start();
  // rain on the lake, only when it is raining
  const rn = ac.createBufferSource(),
    rf = ac.createBiquadFilter();
  rn.buffer = noiseBuf;
  rn.loop = true;
  rf.type = 'bandpass';
  rf.frequency.value = 2400;
  rf.Q.value = 0.4;
  rainG = ac.createGain();
  rainG.gain.value = 0;
  rn.connect(rf);
  rf.connect(rainG);
  rainG.connect(sfx);
  rn.start();
  nextStep = ac.currentTime + 0.2;
}
function route(n, bus, wet) {
  if (pan && ac.createStereoPanner) {
    const p = ac.createStereoPanner();
    p.pan.value = pan;
    n.connect(p);
    n = p;
  }
  n.connect(bus || sfx);
  if (wet) n.connect(verb);
}
function tone(f, type, dur, vol, f2, wet, at, bus, atk) {
  if (!ac || muted) return;
  const t = at || ac.currentTime,
    o = ac.createOscillator(),
    g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + (atk || 0.004));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  route(g, bus, wet);
  o.start(t);
  o.stop(t + dur + 0.02);
}
function noise(dur, f1, f2, q, vol, type, wet, at) {
  if (!ac || muted) return;
  const t = at || ac.currentTime,
    s = ac.createBufferSource(),
    f = ac.createBiquadFilter(),
    g = ac.createGain();
  s.buffer = noiseBuf;
  f.type = type || 'bandpass';
  f.Q.value = q;
  f.frequency.setValueAtTime(f1, t);
  f.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f);
  f.connect(g);
  route(g, sfx, wet);
  s.start(t, Math.random() * Math.max(0, noiseBuf.duration - dur - 0.05));
  s.stop(t + dur + 0.02);
}
const pluck = (f, v, at, bus) => {
  tone(f, 'triangle', 0.9, v, 0, 1, at, bus, 0.012);
  tone(f * 2.003, 'sine', 0.35, v * 0.45, 0, 1, at, bus, 0.012);
  tone(f * 4.02, 'sine', 0.09, v * 0.05, 0, 0, at, bus, 0.012);
};
const taiko = (v, at, bus) => {
  tone(120, 'sine', 0.4, v, 46, 1, at, bus);
  tone(210, 'triangle', 0.07, v * 0.35, 90, 0, at, bus);
};
const S = {
  dash() {
    noise(0.2, 900, 3800, 1.1, 0.2);
  },
  skip(n) {
    pluck(note(Math.min(TOP, 5 + n * 2)), 0.07 + n * 0.008);
  },
  land(n) {
    noise(0.16, 1500 - n * 90, 320, 0.9, 0.2, 'lowpass');
    tone(150 + n * 22, 'sine', 0.13, 0.14, 70);
  },
  spring() {
    // a wooden knock, then two soft notes
    noise(0.06, 720, 320, 1.6, 0.12);
    tone(note(5), 'triangle', 0.12, 0.1, 0, 1, 0, null, 0.008);
    pluck(note(7), 0.09, ac ? ac.currentTime + 0.05 : 0);
    pluck(note(10), 0.07, ac ? ac.currentTime + 0.13 : 0);
  },
  cut(n) {
    const j = rnd(0.96, 1.04),
      q = rnd(0.96, 1.04),
      f = note(wrapTop(8 + n)) * j;
    tone(f, 'sine', 0.38, 0.13, 0, 1);
    tone(f * 2, 'sine', 0.13, 0.025);
    noise(0.09, 2800 * q, 1400 * q, 1.2, 0.14);
  },
  whiff() {
    noise(0.3, 620, 190, 0.7, 0.16, 'lowpass');
  },
  slip() {
    noise(0.3, 300, 5200, 3, 0.2, 'bandpass', 1);
    tone(note(10), 'sine', 0.6, 0.05, 0, 1);
  },
  clang() {
    tone(1240, 'triangle', 0.06, 0.07);
    tone(1710, 'sine', 0.22, 0.05, 0, 1);
    noise(0.05, 2400, 1200, 1.5, 0.1);
  },
  clack(n, calm) {
    tone(980, 'triangle', 0.03, 0.16, 460);
    noise(0.045, 2600, 1300, 2, 0.24);
    tone(70, 'sine', 0.3, Math.min(0.6, 0.22 + n * 0.04), 34);
    if (calm) tone(note(10), 'sine', 0.5, 0.05);
  },
  part() {
    noise(0.42, 7200, 420, 1.4, 0.3);
    tone(3136, 'sine', 0.34, 0.05, 1568);
  },
  pop(i) {
    // in a big chain each voice gives way as the clappers quicken
    const k = det.n >= 6 ? clamp(0.5 + gapAt(i) * 2.2, 0.6, 0.85) : 1;
    pluck(note(wrapTop(5 + i)), 0.22 * k);
    noise(0.14, 1600, 450, 0.8, 0.1 * k);
  },
  last() {
    tone(73.4, 'sine', 1.9, 0.6, 34, 1);
    noise(0.5, 1100, 80, 0.7, 0.35, 'lowpass', 1);
    pluck(note(0), 0.3);
    pluck(note(5), 0.22);
  },
  sink() {
    tone(150, 'sine', 0.6, 0.32, 44, 1);
    noise(0.45, 520, 110, 0.8, 0.28, 'lowpass', 1);
  },
  boom() {
    tone(92, 'sine', 1.1, 0.7, 28, 1);
    noise(0.6, 700, 70, 0.7, 0.4, 'lowpass', 1);
  },
  hurt() {
    tone(170, 'triangle', 0.4, 0.3, 42);
    noise(0.35, 1500, 130, 0.7, 0.6, 'lowpass', 1);
    tone(311, 'triangle', 0.7, 0.12, 155, 1);
  },
  wind(k) {
    tone(k === 2 ? 98 : k === 3 ? 392 : 294, 'triangle', 0.16, 0.07, k === 2 ? 82 : 0, 1);
  },
  lunge() {
    noise(0.16, 500, 1900, 1, 0.17);
  },
  arrow() {
    noise(0.13, 3200, 900, 2, 0.22);
    tone(330, 'triangle', 0.09, 0.09, 150);
  },
  slam() {
    tone(82, 'sine', 0.55, 0.5, 32, 1);
    noise(0.4, 900, 90, 0.7, 0.35, 'lowpass', 1);
  },
  bell() {
    for (const r of [1, 2.76, 5.4, 8.93]) tone(196 * r, 'sine', 2.2 / Math.sqrt(r), 0.12 / r, 0, 1);
  },
  boon() {
    for (let i = 0; i < 5; i++) pluck(note(6 + i * 2), 0.15, ac ? ac.currentTime + i * 0.07 : 0);
  },
  heal() {
    for (let i = 0; i < 3; i++)
      tone(note(10 + i * 2), 'sine', 0.8, 0.1, 0, 1, ac ? ac.currentTime + 0.25 + i * 0.09 : 0);
  },
  still() {
    tone(55, 'sine', 2.6, 0.6, 41, 1);
    noise(1.1, 5200, 140, 1.2, 0.3, 'bandpass', 1);
    tone(note(15), 'sine', 2.4, 0.07, 0, 1);
    tone(note(17), 'sine', 2.6, 0.05, 0, 1);
  },
  full() {
    tone(note(12), 'sine', 1.4, 0.08, 0, 1);
    tone(note(15), 'sine', 1.8, 0.07, 0, 1, ac ? ac.currentTime + 0.12 : 0);
  },
  guard() {
    tone(460, 'triangle', 0.07, 0.12, 240);
    tone(note(10), 'sine', 0.5, 0.1, 0, 1);
    noise(0.12, 2000, 800, 1.4, 0.18);
  },
  wave() {
    // on the sfx bus, so the wave still announces itself with music off
    taiko(0.3, 0, sfx);
    if (ac) taiko(0.22, ac.currentTime + 0.22, sfx);
  },
};
function sAt(x, k, a) {
  pan = clamp((x - cam.x) / (VW * 0.55), -0.85, 0.85);
  S[k](a);
  pan = 0;
}
let intensity = 0,
  melody = 7;
function music() {
  if (!ac || ac.state !== 'running') return;
  const now = ac.currentTime,
    play = state === 'play',
    held = play && !det.on ? pend : 0,
    air = 1 - hush;
  if (tuned !== act) {
    tuned = act;
    for (const v of VOICES) v.o.frequency.setTargetAtTime(v.f * ACTS[act].key, now, 0.4);
  }
  if (nextStep < now - 0.5) nextStep = now + 0.05;
  while (nextStep < now + 0.12) {
    const s = stepI & 15,
      t = nextStep,
      bar = stepI & 31;
    if (bar === 0) restN = 4 + Math.floor(Math.random() * 5);
    if (musicOn && intensity > 0.05 && play && air > 0.3) {
      if (s === 0 || s === 10) taiko((0.2 + 0.2 * intensity) * air, t, musicBus);
      if (intensity > 0.4 && (s === 3 || s === 6 || s === 14))
        taiko((0.12 + 0.12 * intensity) * air, t, musicBus);
    }
    if (musicOn && held >= 3 && stepI % (held < 6 ? 12 : held < 10 ? 10 : 8) === 0) {
      const v = Math.min(0.2, 0.08 + held * 0.012);
      tone(62, 'sine', 0.15, v, 40, 0, t);
      tone(96, 'triangle', 0.06, v * 0.3, 50, 0, t);
      tone(54, 'sine', 0.17, v * 0.7, 36, 0, t + 0.15);
    }
    if (musicOn && bar < 32 - restN && air > 0.2 && !(s & 1) && Math.random() < 0.2 + 0.13 * intensity) {
      melody = clamp(melody + Math.floor(rnd(-2.99, 3)), 3, 13);
      pluck(note(melody), 0.065 * air, t, musicBus);
          }
          // a plucked bass under the drums, so a fight has a floor to stand on
          if (musicOn && play && intensity > 0.3 && air > 0.3 && (s === 0 || s === 3 || s === 7 || s === 10)) {
            const b = note([-5, -5, -3, -4][(stepI >> 5) & 3] + (s === 7 ? 2 : 0));
            tone(b, 'sawtooth', 0.26, 0.05 * air * intensity, b * 0.99, 0, t, musicBus, 0.006);
            tone(b, 'triangle', 0.34, 0.16 * air * intensity, 0, 0, t, musicBus, 0.006);
          }
    nextStep += 0.176;
    stepI++;
  }
  const wet = cut ? (cut.s.pal === 1 ? 1 : 0) : Math.max(0, 1 - Math.abs(wx - 1) * 1.6) * (1 - hush * 0.95);
  rainG.gain.setTargetAtTime(state === 'title' ? 0 : wet * 0.022, now, 0.3);
  const hold = det.on && det.t < 0,
    big = det.cuts >= 3;
  musicBus.gain.setTargetAtTime(musicOn ? MUSIC_VOL * air : 0, now, hold ? 0.008 : 0.09);
  // chains stay dry; only the last body gets the room back
  verbG.gain.setTargetAtTime(
    hold && big ? 0 : det.on && det.i < det.n ? VERB_VOL / (1 + det.n * 0.16) : VERB_VOL,
    now,
    hold ? 0.008 : 0.05,
  );
  humG.gain.setTargetAtTime(
    held && musicOn ? 0.007 * Math.min(1, held / 9) : 0,
    now,
    held ? 0.4 : 0.006,
  );
  hissG.gain.setTargetAtTime(
    P.sheath > 0 && play ? Math.min(0.07, 0.03 + 0.04 * P.sheath) : 0,
    now,
    hold ? 0.005 : 0.02,
  );
  hissF.frequency.setTargetAtTime(1000 + 1700 * Math.min(1, P.sheath), now, 0.02);
}
function audioPrefs(save) {
  $('sound').textContent = 'Sound: ' + (muted ? 'off' : 'on');
  $('music').textContent = 'Music: ' + (musicOn ? 'on' : 'off');
  if (save)
    try {
      localStorage.setItem('stillwater.muted', muted ? '1' : '0');
      localStorage.setItem('stillwater.music', musicOn ? '1' : '0');
    } catch (e) {}
}
function toggleMusic() {
  musicOn = !musicOn; // music() fades the bus
  audioPrefs(true);
}
function toggleMute() {
  muted = !muted;
  audioPrefs(true);
  if (ac) master.gain.setTargetAtTime(muted ? 0 : 0.8, ac.currentTime, 0.02);
}
