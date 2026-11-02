// Sunet NEOBYTE — generat in browser (Web Audio), fara fisiere audio si fara servere externe.
// Oprit implicit; porneste doar cand vizitatorul apasa 🔊 (regula browserelor + respect pentru vizitator).
// ambient: 'insule' (vant + drona calda + bazait discret) sau 'nava' (zumzet de nava + puls lent).
export function creeazaSunet(ambient = 'insule') {
  let ctx = null, master = null, pornit = false;
  const CHEIE = 'neobyte-sunet';

  function zgomot(sec = 2) {
    const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function init() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    // strat de "aer": zgomot filtrat care respira lent
    const n = ctx.createBufferSource(); n.buffer = zgomot(); n.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = ambient === 'nava' ? 160 : 420; f.Q.value = 0.7;
    const g = ctx.createGain(); g.gain.value = ambient === 'nava' ? 0.07 : 0.045;
    n.connect(f).connect(g).connect(master); n.start();
    const lfo = ctx.createOscillator(); lfo.frequency.value = ambient === 'nava' ? 0.11 : 0.06;
    const lg = ctx.createGain(); lg.gain.value = ambient === 'nava' ? 60 : 260; lfo.connect(lg).connect(f.frequency); lfo.start();
    // drona calda
    for (const fr of ambient === 'nava' ? [49, 73.5, 98] : [55, 82.5]) {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = fr;
      const og = ctx.createGain(); og.gain.value = ambient === 'nava' ? 0.018 : 0.022; o.connect(og).connect(master); o.start();
    }
  }
  // zumzetul lui NeoBee: doua oscilatoare putin decalate, filtrate, cu tremolo de aripi; volumul si tonul urmeaza viteza
  let zz = null;
  function zumzetInit() {
    const g = ctx.createGain(); g.gain.value = 0;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600; f.Q.value = 1;
    const trem = ctx.createGain(); trem.gain.value = 0.6;
    const aripi = ctx.createOscillator(); aripi.frequency.value = 34; const ag = ctx.createGain(); ag.gain.value = 0.4; aripi.connect(ag).connect(trem.gain); aripi.start();
    const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(); o1.type = o2.type = 'sawtooth'; o1.frequency.value = 196; o2.frequency.value = 199.5;
    o1.connect(f); o2.connect(f); f.connect(trem).connect(g).connect(master); o1.start(); o2.start();
    zz = { g, f, o1, o2 };
  }
  function zumzet(v) {           // v = viteza 0..~0.1 ; apelat la fiecare cadru
    if (!ctx || !pornit) return;
    if (!zz) zumzetInit();
    const k = Math.min(1, v / 0.07), t = ctx.currentTime;
    zz.g.gain.setTargetAtTime(0.0012 + k * 0.004, t, 0.25);   // 27.10: zumzet doar de fundal (~1/3 din 26.10)
    zz.o1.frequency.setTargetAtTime(196 + k * 70, t, 0.2); zz.o2.frequency.setTargetAtTime(199.5 + k * 72, t, 0.2);
    zz.f.frequency.setTargetAtTime(420 + k * 380, t, 0.2);     // 27.10: ton si mai moale, sta in spate
  }
  function aplica() { if (!ctx) return; master.gain.setTargetAtTime(pornit ? 0.85 : 0, ctx.currentTime, 0.4); }
  function comuta() {
    if (!ctx) init();
    if (ctx.state === 'suspended') ctx.resume();
    pornit = !pornit; aplica();
    try { localStorage.setItem(CHEIE, pornit ? '1' : '0'); } catch (e) {}
    return pornit;
  }
  function ton(fr, dur = 0.15, tip = 'sine', vol = 0.14, catre = null, intarziere = 0) {
    if (!ctx || !pornit) return;
    const t = ctx.currentTime + intarziere, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tip; o.frequency.setValueAtTime(fr, t); if (catre) o.frequency.exponentialRampToValueAtTime(catre, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function suflu(dur = 1.2, de = 2000, la = 200, vol = 0.25) {
    if (!ctx || !pornit) return;
    const t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = zgomot(2);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(la, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + dur + 0.05);
  }
  return {
    comuta, zumzet, get pornit() { return pornit; },
    // vizitatorul a avut sunetul pornit data trecuta? (pornirea tot cere un clic)
    get preferat() { try { return localStorage.getItem(CHEIE) === '1'; } catch (e) { return false; } },
    clic: () => ton(880, 0.07, 'triangle', 0.1),
    pas: () => ton(520, 0.09, 'sine', 0.08),
    succes: () => { ton(660, 0.14); ton(880, 0.14, 'sine', 0.14, null, 0.11); ton(1175, 0.3, 'sine', 0.14, null, 0.22); },
    gresit: () => ton(190, 0.28, 'square', 0.06, 120),
    bazait: () => { ton(210, 0.5, 'sawtooth', 0.003, 240); ton(213, 0.5, 'sawtooth', 0.002, 236); },
    zbor: () => { ton(300, 0.6, 'sine', 0.015, 620); suflu(0.7, 1200, 300, 0.03); },
    usa: () => { suflu(1.6, 2600, 140, 0.3); ton(110, 1.2, 'sine', 0.12, 70); },
    holograma: () => { ton(1320, 0.25, 'sine', 0.06, 1760); ton(990, 0.3, 'triangle', 0.04, null, 0.05); },
  };
}
