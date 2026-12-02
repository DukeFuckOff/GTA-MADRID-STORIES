// =====================================================================
//  radio.js — LA RADIO DEL COCHE: emisoras con música generada en tiempo
//  real (secuenciador WebAudio) y locutores que hablan con la voz en
//  castellano del navegador (speechSynthesis). Tecla R en el coche cambia
//  de emisora. Los locutores comentan lo que haces (estrellas, hora, tiempo).
// =====================================================================
const RADIO_ST = [
  { n: 'Kultura FM 101.4', g: 'Urbano latino', bpm: 96, key: 57, prog: [[0, 3, 7], [-4, 0, 3], [-7, -3, 0], [-2, 2, 5]], kick: 'x...x...x...x...', snare: '...x..x....x..x.', hat: 'x.x.x.x.x.x.x.x.', bass: [0, null, null, 0, null, null, 0, null, 0, null, null, 0, null, null, 0, null], lead: 'square', pad: 'sawtooth', voice: 1.1,
    dj: ['Kultura FM, lo más fuerte de Madrid. Si vas por la Castellana, sube el volumen.', '¡Qué pasa, Madrid! Seguimos con temazos sin parar.', 'Esta va dedicada a todos los que están en un atasco en la M30.', 'Kultura FM, el sonido de la calle.'] },
  { n: 'Rock Castizo 98.3', g: 'Rock', bpm: 132, key: 52, prog: [[0, 7, 12], [5, 12, 17], [7, 14, 19], [3, 10, 15]], kick: 'x.......x.x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', bass: [0, null, 0, null, 0, null, 0, 0, 0, null, 0, null, 0, null, 0, 0], lead: 'sawtooth', pad: 'dist', voice: .9,
    dj: ['Rock Castizo, noventa y ocho tres. Guitarras de verdad para gente de verdad.', 'Esto es rock and roll del bueno, desde Malasaña para todo Madrid.', 'Si conduces rápido, que sea con esta canción.', 'Rock Castizo. Aquí no se pone reguetón, ni lo intentes.'] },
  { n: 'Flamenquito Radio', g: 'Flamenco · rumba', bpm: 112, key: 57, prog: [[0, 3, 7], [-2, 2, 5], [-4, 0, 3], [-5, -1, 2]], kick: 'x.....x...x.....', snare: '..x..x...x..x...', hat: '................', bass: [0, null, null, null, null, null, 0, null, null, null, 0, null, null, null, null, null], lead: 'pluck', pad: 'pluck', claps: 1, voice: 1,
    dj: ['¡Olé! Flamenquito Radio, con mucho arte para tu coche.', 'Seguimos con rumbita, que la noche es larga en Madrid.', 'Esto es sentimiento, esto es duende. Flamenquito Radio.', 'Para los que vienen de La Latina con ganas de fiesta.'] },
  { n: 'Madrid Lo-Fi', g: 'Lo-fi · chill', bpm: 78, key: 60, prog: [[0, 4, 7, 11], [-3, 0, 4, 7], [2, 5, 9, 12], [-5, -1, 2, 5]], kick: 'x......x..x.....', snare: '....x.......x...', hat: '..x...x...x...x.', bass: [0, null, null, null, null, null, null, null, -5, null, null, null, null, null, null, null], lead: 'sine', pad: 'triangle', vinyl: 1, voice: .95,
    dj: ['Madrid Lo-Fi. Música tranquila para un paseo por el Retiro.', 'Relájate, que Madrid siempre tiene prisa.', 'Ritmos suaves desde una azotea de Lavapiés.'] },
  { n: 'Onda Tertulia', g: 'Tertulia · noticias', talk: 1, voice: 1,
    dj: [] },
];
const RADIO = { on: false, st: 0, ctx: null, gain: null, next: 0, step: 0, bar: 0, timer: null, djT: 30, speaking: false, voice: null };
function radioInit() {
  if (RADIO.gain || !AU.ctx) return;
  RADIO.gain = AU.ctx.createGain(); RADIO.gain.gain.value = 0; RADIO.gain.connect(AU.master);
  RADIO.duck = AU.ctx.createGain(); RADIO.duck.connect(RADIO.gain);
  RADIO.ws = AU.ctx.createWaveShaper(); const c = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; c[i] = Math.tanh(x * 6); } RADIO.ws.curve = c; RADIO.ws.connect(RADIO.duck);
  const pickV = () => { const vs = speechSynthesis.getVoices(); RADIO.voice = vs.find(v => /es[-_]ES/i.test(v.lang)) || vs.find(v => /^es/i.test(v.lang)) || null; };
  if ('speechSynthesis' in window) { pickV(); speechSynthesis.onvoiceschanged = pickV; }
}
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function rNote(t, f, dur, type, vol, dest) {
  const c = AU.ctx, o = c.createOscillator(), g = c.createGain();
  if (type === 'pluck') { o.type = 'triangle'; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + Math.min(dur, .6)); }
  else { o.type = type === 'dist' ? 'sawtooth' : type; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.setTargetAtTime(0, t + dur * .7, dur * .25); }
  o.frequency.setValueAtTime(f, t); o.connect(g); g.connect(type === 'dist' ? RADIO.ws : (dest || RADIO.duck)); o.start(t); o.stop(t + dur + .3);
}
function rDrum(t, kind) {
  const c = AU.ctx;
  if (kind === 'k') { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g); g.connect(RADIO.duck); o.start(t); o.stop(t + .32); return; }
  const s = c.createBufferSource(); s.buffer = AU.noiseBuf; const f = c.createBiquadFilter(), g = c.createGain();
  if (kind === 's') { f.type = 'bandpass'; f.frequency.value = 1800; g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .18); }
  else if (kind === 'c') { f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 2; g.gain.setValueAtTime(.45, t); g.gain.exponentialRampToValueAtTime(.001, t + .09); }
  else { f.type = 'highpass'; f.frequency.value = 7000; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); }
  s.connect(f); f.connect(g); g.connect(RADIO.duck); s.start(t, Math.random() * 1.5); s.stop(t + .25);
}
function radioTick() {
  if (!RADIO.on || !AU.ctx) return; const S = RADIO_ST[RADIO.st]; if (S.talk) return;
  const c = AU.ctx, sp = 60 / S.bpm / 4;
  while (RADIO.next < c.currentTime + .25) {
    const t = RADIO.next, i = RADIO.step % 16, ch = S.prog[RADIO.bar % S.prog.length], root = S.key + ch[0];
    if (S.kick[i] === 'x') rDrum(t, 'k'); if (S.snare[i] === 'x') rDrum(t, S.claps ? 'c' : 's'); if (S.hat[i] === 'x') rDrum(t, 'h');
    if (S.claps && (i % 4 === 2 || i === 7)) rDrum(t, 'c');
    const b = S.bass[i]; if (b != null) rNote(t, mtof(root - 24 + b), sp * 2.5, S.lead === 'pluck' ? 'pluck' : 'triangle', .32);
    if (i === 0) for (const n of ch) rNote(t, mtof(S.key + n), sp * 15, S.pad, S.pad === 'dist' ? .05 : .045);
    if (S.lead === 'pluck' && i % 2 === 0) rNote(t, mtof(S.key + 12 + ch[(i / 2) % ch.length]), sp * 2, 'pluck', .14);
    else if (i % 2 === 0 && hash2(RADIO.bar * 16 + i, RADIO.st) > .45) { const sc = [0, 2, 3, 5, 7, 8, 10], deg = sc[(hash2(i, RADIO.bar) * 7) | 0]; rNote(t, mtof(S.key + 12 + deg), sp * 1.8, S.lead === 'dist' ? 'square' : S.lead, .06); }
    if (S.vinyl && Math.random() < .3) rDrum(t, 'h');
    RADIO.next += sp; RADIO.step++; if (RADIO.step % 16 === 0) RADIO.bar++;
  }
}
function radioSay(txt, rate = 1) {
  if (!('speechSynthesis' in window) || !RADIO.on) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = 'es-ES'; if (RADIO.voice) u.voice = RADIO.voice; u.rate = rate; u.pitch = RADIO_ST[RADIO.st].voice || 1; u.volume = Math.min(1, CFG.music * 1.4 + .2);
    u.onstart = () => { RADIO.speaking = true; if (RADIO.duck) RADIO.duck.gain.setTargetAtTime(.25, AU.ctx.currentTime, .1); }; u.onend = () => { RADIO.speaking = false; if (RADIO.duck) RADIO.duck.gain.setTargetAtTime(1, AU.ctx.currentTime, .3); };
    speechSynthesis.speak(u); } catch (e) { }
}
function talkLine() {
  const h = G.hour | 0, w = WX_TYPES[WX.cur] ? WX_TYPES[WX.cur].n.toLowerCase() : 'despejado';
  const L = [`Son las ${h} y ${String((G.hour % 1) * 60 | 0)} en Madrid. Cielo ${w}.`, 'Tráfico denso en la M30 a la altura de Méndez Álvaro. Paciencia.', 'El Real Madrid prepara el partido del domingo en el Bernabéu con el estadio lleno.', 'El Ayuntamiento anuncia más carriles bici en la Castellana. Los taxistas no están contentos.', 'El precio del alquiler en Madrid vuelve a subir un ocho por ciento este año.', 'Llega una nueva línea de autobuses eléctricos de la EMT al centro.', 'Atención: hoy hay obras en Madrid Nuevo Norte, se esperan retenciones en Chamartín.'];
  if (G.wanted >= 3) L.push(`Última hora: persecución policial en ${zoneName(player.x, player.z)}. Se pide precaución a los conductores.`);
  if (G.wanted >= 6) L.push('Increíble: el Ejército ha salido a las calles de Madrid para detener a un fugitivo. Esto no se veía desde hace décadas.');
  if (player.stats && player.stats.robberies > 0) L.push(`La policía investiga ${player.stats.robberies} atracos recientes en tiendas de la capital.`);
  if (WX.rain > .3) L.push('Lluvia en Madrid: conduzca con cuidado, el asfalto resbala.');
  return pick(L);
}
function radioSet(on, st) {
  radioInit(); if (!RADIO.gain) return;
  if (st != null) RADIO.st = (st + RADIO_ST.length) % RADIO_ST.length;
  RADIO.on = on; const c = AU.ctx;
  RADIO.gain.gain.setTargetAtTime(on ? CFG.music * .55 : 0, c.currentTime, .15);
  if (on) { RADIO.next = c.currentTime + .1; RADIO.step = 0; RADIO.djT = RADIO_ST[RADIO.st].talk ? 1 : rnd(6, 14); if (!RADIO.timer) RADIO.timer = setInterval(radioTick, 60); UI.toast('📻 ' + RADIO_ST[RADIO.st].n + ' · ' + RADIO_ST[RADIO.st].g); }
  else { try { speechSynthesis.cancel(); } catch (e) { } }
}
function radioUpdate(dt) {
  const inCar = player.veh && (player.veh.d.cls === 'car' || player.veh.d.air) && !G.inside && G.state === 'play';
  if (inCar && !RADIO.on && !RADIO.manualOff) radioSet(true, RADIO.lastSt != null ? RADIO.lastSt : ri(RADIO_ST.length));
  if (!inCar && RADIO.on) { RADIO.lastSt = RADIO.st; radioSet(false); }
  if (!inCar) RADIO.manualOff = false;
  if (!RADIO.on) return;
  RADIO.djT -= dt; const S = RADIO_ST[RADIO.st];
  if (RADIO.djT <= 0 && !RADIO.speaking) { RADIO.djT = S.talk ? rnd(9, 14) : rnd(40, 70); radioSay(S.talk ? talkLine() : (Math.random() < .35 ? talkLine() : pick(S.dj)), S.talk ? 1.05 : 1.1); }
}
addEventListener('keydown', e => { if (G.state !== 'play' || !player.veh || UI.modal) return; if (e.code === 'KeyR') { if (!RADIO.on) { RADIO.manualOff = false; radioSet(true, RADIO.st); } else if (RADIO.st === RADIO_ST.length - 1) { RADIO.manualOff = true; RADIO.lastSt = 0; radioSet(false); UI.toast('📻 Radio apagada'); } else radioSet(true, RADIO.st + 1); } });
