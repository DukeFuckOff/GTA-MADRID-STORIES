// =====================================================================
//  audio.js — sonido 100% sintetizado (WebAudio): motor, disparos,
//  sirenas, claxon, explosiones, ambiente, UI y música del menú
// =====================================================================
const AU = {
  ctx: null, master: null, sfx: null, mus: null, noiseBuf: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    const c = this.ctx;
    this.master = c.createGain(); this.master.connect(c.destination);
    this.sfx = c.createGain(); this.sfx.connect(this.master);
    this.mus = c.createGain(); this.mus.connect(this.master);
    this.setVol();
    const n = c.sampleRate * 2; this.noiseBuf = c.createBuffer(1, n, c.sampleRate);
    const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    // motor del jugador
    this.eng = this.mkEngine();
    // claxon
    this.horn = c.createGain(); this.horn.gain.value = 0; this.horn.connect(this.sfx);
    for (const f of [392, 494]) { const o = c.createOscillator(); o.type = 'square'; o.frequency.value = f; const fl = c.createBiquadFilter(); fl.frequency.value = 1800; o.connect(fl); fl.connect(this.horn); o.start(); }
    // sirena
    this.sir = c.createGain(); this.sir.gain.value = 0; this.sir.connect(this.sfx);
    this.sirO = c.createOscillator(); this.sirO.type = 'sawtooth'; this.sirO.frequency.value = 700;
    const sf = c.createBiquadFilter(); sf.frequency.value = 2200; this.sirO.connect(sf); sf.connect(this.sir); this.sirO.start();
    // ambiente ciudad
    const amb = c.createBufferSource(); amb.buffer = this.noiseBuf; amb.loop = true;
    const af = c.createBiquadFilter(); af.type = 'lowpass'; af.frequency.value = 380;
    this.amb = c.createGain(); this.amb.gain.value = 0; amb.connect(af); af.connect(this.amb); this.amb.connect(this.sfx); amb.start();
    // viento (velocidad)
    const wi = c.createBufferSource(); wi.buffer = this.noiseBuf; wi.loop = true;
    this.windF = c.createBiquadFilter(); this.windF.type = 'bandpass'; this.windF.frequency.value = 600; this.windF.Q.value = .5;
    this.wind = c.createGain(); this.wind.gain.value = 0; wi.connect(this.windF); this.windF.connect(this.wind); this.wind.connect(this.sfx); wi.start();
    // derrape
    const sk = c.createBufferSource(); sk.buffer = this.noiseBuf; sk.loop = true;
    const skf = c.createBiquadFilter(); skf.type = 'bandpass'; skf.frequency.value = 1900; skf.Q.value = 6;
    this.skid = c.createGain(); this.skid.gain.value = 0; sk.connect(skf); skf.connect(this.skid); this.skid.connect(this.sfx); sk.start();
  },
  setVol() { if (!this.ctx) return; this.master.gain.value = CFG.vol; this.sfx.gain.value = CFG.sfx; this.mus.gain.value = CFG.music * .5; },
  mkEngine() {
    const c = this.ctx, g = c.createGain(); g.gain.value = 0;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; f.Q.value = 2;
    const o1 = c.createOscillator(), o2 = c.createOscillator(), o3 = c.createOscillator();
    o1.type = 'sawtooth'; o2.type = 'square'; o3.type = 'triangle';
    const g2 = c.createGain(); g2.gain.value = .35; const g3 = c.createGain(); g3.gain.value = .6;
    o1.connect(f); o2.connect(g2); g2.connect(f); o3.connect(g3); g3.connect(f); f.connect(g); g.connect(this.sfx);
    o1.start(); o2.start(); o3.start();
    return { g, f, o1, o2, o3 };
  },
  engine(kind, rpm, load, on) {
    if (!this.ctx) return;
    const e = this.eng, t = this.ctx.currentTime;
    if (!on) { e.g.gain.setTargetAtTime(0, t, .05); return; }
    let base, vol = .09 + load * .07, cut = 500 + rpm * .35 + load * 600;
    if (kind === 'heli') { base = 22 + rpm * .004; vol = .14; cut = 380; }
    else if (kind === 'plane') { base = 60 + rpm * .02; vol = .1; cut = 1500; }
    else if (kind === 'moto') { base = rpm / 60 * 1.1; vol += .03; cut += 600; }
    else if (kind === 'truck' || kind === 'bus') { base = rpm / 60 * .5; vol += .03; cut *= .6; }
    else base = rpm / 60 * .9;
    if (kind === 'bike') vol = 0;
    e.o1.frequency.setTargetAtTime(base, t, .04); e.o2.frequency.setTargetAtTime(base * .5, t, .04); e.o3.frequency.setTargetAtTime(base * 2.01, t, .04);
    e.f.frequency.setTargetAtTime(cut, t, .05);
    if (kind === 'heli') { const th = .5 + .5 * Math.sin(t * 28); vol *= .5 + th; }
    e.g.gain.setTargetAtTime(vol, t, .06);
  },
  noise(dur, vol, freq, type = 'lowpass', q = 1, when = 0, pan = 0) {
    if (!this.ctx) return;
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
    s.buffer = this.noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
    const t = c.currentTime + when;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    let out = g;
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = cl(pan, -1, 1); g.connect(p); out = p; }
    s.connect(f); f.connect(g); out.connect(this.sfx);
    s.start(t, Math.random() * 1.5, dur + .05);
  },
  tone(freq, dur, vol = .1, type = 'sine', when = 0, slide = 0) {
    if (!this.ctx) return;
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + when;
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    o.connect(g); g.connect(this.sfx); o.start(t); o.stop(t + dur + .05);
  },
  // sonido posicional simple: volumen por distancia
  att(x, z) { const d = hyp(x - cam.position.x, z - cam.position.z); return cl(1 - d / 260, 0, 1) ** 1.6; },
  shot(kind, x, z) {
    const a = x == null ? 1 : this.att(x, z); if (a < .02) return;
    const S = { pistol: [.18, 1800, .5], deagle: [.3, 900, .7], shotgun: [.45, 700, .9], smg: [.14, 2200, .35], ak: [.25, 1200, .6], m4: [.22, 1500, .55], sniper: [.5, 800, 1.2], revolver: [.32, 1000, .8], sawnoff: [.5, 600, 1.05], spas: [.42, 760, .9], mp5: [.13, 2300, .34], lmg: [.23, 1250, .6], heavysniper: [.75, 560, 1.6], cop: [.15, 1700, .5] }[kind] || [.2, 1500, .5];
    this.noise(S[0], .5 * a, S[1], 'lowpass', 1);
    this.tone(120, S[0] * .9, .35 * a * S[2], 'sine', 0, .3);
    this.noise(S[2] * .8, .06 * a, 500, 'lowpass', 1, .04);
  },
  rocket(x, z) { const a = x == null ? 1 : this.att(x, z); if (a < .02) return; this.noise(.9, .45 * a, 900, 'bandpass', .8); this.tone(180, .6, .2 * a, 'sawtooth', 0, .4); this.noise(.25, .4 * a, 600, 'lowpass', 1); },
  boom(x, z) { const a = x == null ? 1 : Math.max(.15, this.att(x, z)); this.noise(1.8, .9 * a, 300); this.tone(60, 1.2, .6 * a, 'sine', 0, .4); this.noise(.3, .4 * a, 2500, 'highpass'); },
  punch() { this.noise(.08, .35, 600); this.tone(90, .1, .3, 'sine', 0, .5); },
  swing() { this.noise(.18, .15, 1200, 'bandpass', 2); },
  hit() { this.noise(.05, .2, 3000, 'highpass'); },
  ric() { this.tone(2400 + Math.random() * 2000, .12, .04, 'sine', 0, .6); },
  click() { this.tone(900, .04, .05, 'square'); },
  hover() { this.tone(1400, .03, .025, 'sine'); },
  cash() { [1318, 1568, 2093].forEach((f, i) => this.tone(f, .18, .07, 'triangle', i * .07)); },
  step(run) { this.noise(.05, run ? .07 : .04, 700 + Math.random() * 300, 'bandpass', 1.5); },
  crash(v) { this.noise(.6, cl(v / 25, .1, .9), 500); this.noise(.3, cl(v / 40, .05, .4), 3500, 'highpass'); },
  glass() { for (let i = 0; i < 5; i++) this.tone(3000 + Math.random() * 3000, .2, .05, 'triangle', i * .03); },
  door() { this.noise(.12, .2, 400); this.tone(150, .08, .1, 'square', .05); },
  reload() { this.tone(500, .05, .07, 'square'); this.tone(320, .06, .07, 'square', .25); },
  empty() { this.tone(1600, .03, .06, 'square'); },
  mission() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => this.tone(f, .35, .09, 'triangle', i * .14)); },
  fail() { [392, 349, 311, 262].forEach((f, i) => this.tone(f, .45, .1, 'sawtooth', i * .22)); },
  wasted() { this.tone(180, 2.2, .15, 'sawtooth', 0, .4); this.noise(2, .2, 300); },
  star() { this.tone(880, .12, .06, 'square'); this.tone(660, .12, .06, 'square', .12); },
  beep() { this.tone(1200, .07, .05, 'sine'); },
  siren(vol, mode) {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    const f = mode ? (Math.floor(t * 4) % 2 ? 1250 : 850) : 750 + 450 * Math.sin(t * 2.2);
    this.sirO.frequency.setTargetAtTime(f, t, .03); this.sir.gain.setTargetAtTime(vol * .06, t, .1);
  },
  ambient(day, inside, speed) {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    this.amb.gain.setTargetAtTime(inside ? .01 : .045 + day * .03, t, .5);
    this.wind.gain.setTargetAtTime(cl(speed / 60, 0, 1) * .12, t, .2); this.windF.frequency.setTargetAtTime(300 + speed * 12, t, .2);
  },
  // música ambiente sencilla del menú
  musicOn: false, musT: 0,
  music(on) {
    if (!this.ctx) return; this.musicOn = on;
    if (on && !this._mus) { this._mus = setInterval(() => this.musStep(), 250); }
    if (!on && this._mus) { clearInterval(this._mus); this._mus = null; }
  },
  musStep() {
    if (!this.musicOn || !this.ctx) return;
    const prog = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]];
    const bar = Math.floor(this.musT / 16) % 4, s = this.musT % 16, ch = prog[bar], c = this.ctx, t = c.currentTime;
    const mf = m => 440 * Math.pow(2, (m - 69) / 12);
    const play = (f, d, v, type) => { const o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter(); fl.frequency.value = 1400; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(fl); fl.connect(g); g.connect(this.mus); o.start(t); o.stop(t + d + .05); };
    if (s === 0) ch.forEach(m => play(mf(m), 3.8, .035, 'sawtooth'));
    if (s % 4 === 0) play(mf(ch[0] - 24), .35, .12, 'triangle');
    if (s % 2 === 0) play(mf(ch[(s / 2) % 3] + 12), .2, .03, 'square');
    if (s % 4 === 2) { const n = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000; n.buffer = this.noiseBuf; g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.0004, t + .06); n.connect(f); f.connect(g); g.connect(this.mus); n.start(t, Math.random(), .1); }
    if (s === 0 || s === 8) { this.tone(60, .25, .18, 'sine', 0, .3); }
    this.musT++;
  }
};
