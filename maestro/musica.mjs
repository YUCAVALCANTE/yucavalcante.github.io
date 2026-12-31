// A partitura e a orquestra. "Na gruta do rei da montanha", de Edvard Grieg (1875), em domínio público.
// O tempo é contado em batidas, e não em segundos: quem decide quanto dura uma batida é o maestro.
const N = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const midi = (s) => N[s.slice(0, -1)] + 12 * (+s.at(-1) + 1), hz = (m) => 440 * 2 ** ((m - 69) / 12);
const frase = (t) => { let b = 0; return t.split(' ').map((x) => { const [n, d] = x.split(':'), r = { b, n: midi(n), d: +(d || 0.5) }; b += r.d; return r; }); };
const A = frase('B2 C#3 D3 E3 F#3 D3 F#3:1 F3 C#3 F3:1 E3 C3 E3:1 B2 C#3 D3 E3 F#3 D3 F#3 B3 A3 F#3 D3 F#3 A3:2');
const B = frase('F#3 G#3 A#3 B3 C#4 A#3 C#4:1 D4 A#3 D4:1 C#4 A#3 C#4:1 F#3 G#3 A#3 B3 C#4 A#3 C#4:1 D4 A#3 D4:1 C#4:2');
const PARTES = [[A, 0], [A, 12], [B, 0], [B, 12], [A, 12], [A, 24]];
export const BATIDAS = PARTES.length * 16, INSTRUMENTOS = ['Fagotes', 'Contrabaixos', 'Violinos', 'Percussão'];

/** Notas de um intervalo de batidas [de, ate): { b, i: instrumento, n: nota midi, d: duração em batidas }. */
export function notas(de, ate) {
  const r = [], por = (b, i, n, d) => { if (b >= de && b < ate) r.push({ b, i, n, d }); };
  for (let q = Math.floor(de / 16); q * 16 < ate; q++) {
    const [f, sobe] = PARTES[((q % PARTES.length) + PARTES.length) % PARTES.length], o = q * 16, si = f === A;
    for (const x of f) por(o + x.b, 0, x.n + sobe, x.d);
    const [t, q5, ac] = si ? [35, 42, [59, 62, 66]] : [42, 37, [58, 61, 66]];
    for (let b = 0; b < 16; b++) {
      por(o + b, 1, b % 2 ? q5 : t, 0.6); for (const n of ac) por(o + b + 0.5, 2, n + (sobe > 12 ? 12 : 0), 0.3);
      if (b % 4 === 0) por(o + b, 3, 0, 1); if (b % 2) por(o + b, 3, 1, 0.3); if (b === 15) for (const m of [0.25, 0.5, 0.75]) por(o + b + m, 3, 0, 0.3);
    }
  }
  return r.sort((x, y) => x.b - y.b);
}

/** Monta os instrumentos com osciladores e ruído, sem nenhuma gravação. */
export function orquestra(ac) {
  const geral = ac.createGain(), brilho = ac.createBiquadFilter(), limite = ac.createDynamicsCompressor(), eco = ac.createConvolver(), molhado = ac.createGain(), secoes = INSTRUMENTOS.map(() => ac.createGain());
  brilho.type = 'lowpass'; molhado.gain.value = 0.28; const T = ac.sampleRate, ir = ac.createBuffer(2, T * 1.6, T);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3 * 0.5; } eco.buffer = ir;
  secoes.forEach((s, i) => { const p = ac.createStereoPanner(); p.pan.value = [0.15, 0.5, -0.5, 0][i]; s.connect(p); p.connect(brilho); });
  brilho.connect(geral); brilho.connect(eco); eco.connect(molhado); molhado.connect(geral); geral.connect(limite); limite.connect(ac.destination);
  const rb = ac.createBuffer(1, T / 2, T), rd = rb.getChannelData(0); for (let i = 0; i < rd.length; i++) rd[i] = Math.random() * 2 - 1;
  const voz = (t, dur, i, tipo, f, forca, ataque, corte) => {
    const g = ac.createGain(), l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(corte, t); l.frequency.exponentialRampToValueAtTime(Math.max(120, corte * 0.35), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(forca, t + ataque); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); l.connect(g); g.connect(secoes[i]);
    for (const [k, desv] of tipo) { const o = ac.createOscillator(); o.type = k; o.frequency.value = f; o.detune.value = desv; o.connect(l); o.start(t); o.stop(t + dur + 0.02); }
  };
  return {
    saida: limite,
    tocar(x, t, batida) {
      const d = Math.min(1.6, x.d * batida);
      if (x.i === 0) voz(t, d * 0.95 + 0.06, 0, [['sawtooth', 0], ['square', 4]], hz(x.n), 0.2, 0.012, 420 + hz(x.n) * 3);
      else if (x.i === 1) voz(t, d + 0.25, 1, [['triangle', 0], ['sine', -3]], hz(x.n), 0.6, 0.008, 700);
      else if (x.i === 2) voz(t, d + 0.12, 2, [['sawtooth', -7], ['sawtooth', 8]], hz(x.n), 0.07, 0.01, 2600);
      else if (x.n === 0) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(58, t + 0.12); g.gain.setValueAtTime(0.8, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.55); o.connect(g); g.connect(secoes[3]); o.start(t); o.stop(t + 0.6); }
      else { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = rb; f.type = 'highpass'; f.frequency.value = 6000; g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12); s.connect(f); f.connect(g); g.connect(secoes[3]); s.start(t); s.stop(t + 0.15); }
    },
    volume(v) { const t = ac.currentTime; geral.gain.setTargetAtTime(0.05 + v * v * 1.1, t, 0.06); brilho.frequency.setTargetAtTime(700 + v * 9000, t, 0.06); },
    ligar(ativos) { secoes.forEach((s, i) => s.gain.setTargetAtTime(ativos[i] ? 1 : 0, ac.currentTime, 0.05)); },
  };
}
