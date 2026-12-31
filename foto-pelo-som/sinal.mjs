// Foto → som → foto, no formato Robot 36 da televisão de varredura lenta (SSTV).
// Cada tom é um valor: 1500 Hz é o mais escuro, 2300 Hz o mais claro, e 1200 Hz avisa que começou uma linha.
export const LARGURA = 320, ALTURA = 240, LINHA = 0.15, CABECALHO = 0.91, DURACAO = CABECALHO + ALTURA * LINHA;
const SINC = 0.009, Y0 = 0.012, Y = 0.088, SEP = 0.1, C0 = 0.106, C = 0.044, TAU = Math.PI * 2;
const BITS = [0, 0, 0, 1, 0, 0, 0, 1]; // código 8 (Robot 36), do bit menor ao maior, e a paridade
const lim = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);

// Brilho (Y) e duas diferenças de cor (Cb, Cr), como na televisão
function componentes(rgba) {
  const n = LARGURA * ALTURA, y = new Float32Array(n), cb = new Float32Array(n), cr = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const r = rgba[i * 4], g = rgba[i * 4 + 1], b = rgba[i * 4 + 2];
    y[i] = 0.299 * r + 0.587 * g + 0.114 * b; cb[i] = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b; cr[i] = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  }
  return { y, cb, cr };
}

/** Transforma 320 × 240 pontos (RGBA) em amostras de som entre -1 e 1. */
export function codificar(rgba, taxa = 44100) {
  const { y, cb, cr } = componentes(rgba), saida = new Float32Array(Math.ceil((DURACAO + 0.02) * taxa));
  let fase = 0, t = 0, i = 0;
  const tom = (hz, s) => { t += s; const fim = Math.round(t * taxa), d = TAU * hz / taxa; for (; i < fim; i++) { saida[i] = Math.sin(fase) * 0.8; fase = (fase + d) % TAU; } };
  const pontos = (f, dur) => { const ini = t, a = i; t += dur; const fim = Math.round(t * taxa); for (; i < fim; i++) { const p = Math.min(LARGURA - 1, Math.max(0, Math.floor((i / taxa - ini) / dur * LARGURA))); saida[i] = Math.sin(fase) * 0.8; fase = (fase + TAU * (1500 + lim(f(p)) * 800 / 255) / taxa) % TAU; } return a; };
  tom(1900, 0.3); tom(1200, 0.01); tom(1900, 0.3); tom(1200, 0.03); for (const b of BITS) tom(b ? 1100 : 1300, 0.03); tom(1200, 0.03);
  for (let l = 0; l < ALTURA; l++) {
    const par = l % 2 === 0, cor = par ? cr : cb, a = (l - l % 2) * LARGURA, b = a + LARGURA; // a cor vale para duas linhas
    tom(1200, SINC); tom(1500, 0.003); pontos((x) => y[l * LARGURA + x], Y);
    tom(par ? 1500 : 2300, 0.0045); tom(1900, 0.0015); pontos((x) => (cor[a + x] + cor[b + x]) / 2, C);
  }
  tom(1900, 0.01); return saida.subarray(0, i);
}

/** Escuta aos pedaços. `receber(amostras)` devolve as linhas novas; a imagem fica em `rgba`. */
export class Receptor {
  constructor(taxa) {
    this.d = Math.max(1, Math.floor(taxa / 11025)); this.taxa = taxa; this.fs = taxa / this.d;
    // filtro que só deixa passar o entorno da faixa de tons usada
    const M = this.d * 16 + 1, fc = 850 / taxa; this.h = Float32Array.from({ length: M }, (_, k) => { const x = k - (M - 1) / 2; return (x ? Math.sin(TAU * fc * x) / (Math.PI * x) : 2 * fc) * (0.54 - 0.46 * Math.cos(TAU * k / (M - 1))); });
    this.bi = new Float32Array(M); this.bq = new Float32Array(M); this.p = 0; this.k = 0; this.fase = 0; this.ui = 0; this.uq = 0;
    this.recomecar();
  }
  recomecar() {
    this.si = new Float64Array(1 << 16); this.sq = new Float64Array(1 << 16); this.n = 0; this.visto = 0; this.estado = 'espera';
    this.rgba = new Uint8ClampedArray(LARGURA * ALTURA * 4); this.yy = new Float32Array(LARGURA * ALTURA); this.cc = [new Float32Array(LARGURA * ALTURA / 2).fill(128), new Float32Array(LARGURA * ALTURA / 2).fill(128)];
    this.linha = 0; this.marcas = []; this.perdidas = 0; this.meio = false;
  }
  // Mistura o som para o centro da faixa, filtra e guarda a rotação entre uma amostra e a próxima, em soma acumulada
  receber(x) {
    const M = this.h.length, w = TAU * 1700 / this.taxa;
    for (let a = 0; a < x.length; a++) {
      this.bi[this.p] = x[a] * Math.cos(this.fase); this.bq[this.p] = -x[a] * Math.sin(this.fase); this.p = (this.p + 1) % M; this.fase = (this.fase + w) % TAU;
      if (++this.k < this.d) continue; this.k = 0;
      let i = 0, q = 0; for (let j = 0, o = this.p; j < M; j++) { i += this.h[j] * this.bi[o]; q += this.h[j] * this.bq[o]; if (++o === M) o = 0; }
      if (this.n + 1 >= this.si.length) { const s = new Float64Array(this.si.length * 2), t = new Float64Array(this.si.length * 2); s.set(this.si); t.set(this.sq); this.si = s; this.sq = t; }
      const re = i * this.ui + q * this.uq, im = q * this.ui - i * this.uq; this.ui = i; this.uq = q;
      this.si[this.n + 1] = this.si[this.n] + re; this.sq[this.n + 1] = this.sq[this.n] + im; this.n++;
    }
    return this.andar();
  }
  /** Tom médio, em Hz, entre os instantes a e b (em amostras reduzidas). */
  hz(a, b) { a = Math.max(0, Math.round(a)); b = Math.min(this.n, Math.max(a + 1, Math.round(b))); return 1700 + Math.atan2(this.sq[b] - this.sq[a], this.si[b] - this.si[a]) * this.fs / TAU; }
  andar() {
    const novas = [], fs = this.fs;
    if (this.estado === 'espera') {
      const c = 0.03 * fs;
      for (this.falta = false; !this.falta && this.visto + 21 * c < this.n && this.estado === 'espera'; this.visto += 0.004 * fs) this.cabecalho(this.visto, c);
      if (this.estado === 'espera') this.peloMeio();
      if (this.estado === 'espera' && this.n > 20 * fs) { const corta = Math.floor(this.n - 6 * fs); this.si.copyWithin(0, corta, this.n + 1); this.sq.copyWithin(0, corta, this.n + 1); this.n -= corta; this.visto = Math.max(0, this.visto - corta); }
    }
    while (this.estado === 'linhas' && this.pos + (LINHA + 0.006) * fs < this.n) {
      const [p, ok] = this.achar(this.pos); this.perdidas = ok ? Math.max(0, this.perdidas - 1) : this.perdidas + 2; this.mudas = ok ? 0 : this.mudas + 1; if (ok) this.marcas.push([this.linha, p]);
      const erro = ok ? p - this.pos : 0; this.pos += erro * 0.25; this.passo += Math.max(-1, Math.min(1, erro)) * 0.004;
      if (this.perdidas > 7) this.reencontrar(novas);
      this.ler(this.linha, this.pos); novas.push(this.linha); this.pos += this.passo; this.linha++;
      if (this.linha === ALTURA || this.mudas > 40) this.terminar();
    }
    return novas;
  }
  // Procura o aviso de início: um tom longo de 1900 Hz e, depois, o código do formato
  cabecalho(a, c) {
    if (Math.abs(this.hz(a, a + 9 * c) - 1900) > 60) return; const f = (k) => this.hz(a + (k + 0.2) * c, a + (k + 0.8) * c);
    let certos = 0; const alvo = [1200, ...BITS.map((b) => (b ? 1100 : 1300)), 1200]; for (let k = 0; k < 10; k++) if (Math.abs(f(10 + k) - alvo[k]) < 75) certos++;
    if (certos < 9) return;
    // acerta o começo pela segunda linha: a primeira vem colada no fim do código, no mesmo tom
    const L = LINHA * this.fs; if (this.n < a + 20 * c + L + 0.04 * this.fs) { this.visto = a - 0.004 * this.fs; this.falta = true; return; }
    this.comecar(this.achar(a + 20 * c + L, 0.02)[0] - L, 0);
  }
  // O som pulou (um pedaço se perdeu): procura o ritmo de novo nas últimas quatro linhas
  reencontrar(novas) {
    const fs = this.fs, L = LINHA * fs; let m = 1e9, o = 0;
    for (let d = -L / 2; d < L / 2; d += 0.001 * fs) { let e = 0; for (let k = 0; k < 4; k++) e = Math.max(e, Math.abs(this.hz(this.pos + d - k * L, this.pos + d - k * L + SINC * fs) - 1200)); if (e < m) { m = e; o = d; } }
    if (m > 90 || Math.abs(o) < 0.004 * fs) return; this.pos = this.achar(this.pos + o)[0]; this.passo = L; this.perdidas = 0; this.trechos.push(this.marcas); this.marcas = [];
    const p = this.pos - L, alta = this.hz(p + (SEP + 0.001) * fs, p + (SEP + 0.004) * fs) > 1900; if (alta === (this.linha % 2 === 1)) this.linha += o > 0 ? -1 : 1; // a cor alterna: confere se é linha par ou ímpar
    if (this.linha >= ALTURA) { this.linha = ALTURA - 1; return; } for (let k = 3; k > 0; k--) if (this.linha >= k) { this.ler(this.linha - k, this.pos - k * L); novas.push(this.linha - k); }
  }
  comecar(pos, linha) { this.estado = 'linhas'; this.pos = pos; this.passo = LINHA * this.fs; this.linha = linha; this.marcas = []; this.trechos = []; this.perdidas = this.mudas = 0; }
  // Quem chega atrasado: procura o tom de 1200 Hz que se repete a cada 150 ms
  peloMeio() {
    const fs = this.fs, L = LINHA * fs, N = 10, a0 = this.n - (N + 1) * L; if (a0 < 0 || this.n - (this.ultima || 0) < 0.3 * fs) return; this.ultima = this.n;
    let melhor = 0, onde = 0; const passo = 0.001 * fs;
    for (let o = 0; o < L; o += passo) { let c = 0; for (let k = 0; k < N; k++) if (Math.abs(this.hz(a0 + o + k * L, a0 + o + k * L + SINC * fs) - 1200) < 70) c++; if (c > melhor) { melhor = c; onde = o; } }
    if (melhor < 9) return; let p = this.achar(a0 + onde)[0];
    for (let q; p - L > 0 && (q = this.achar(p - L))[1]; ) p = q[0];
    const s = [0, 1, 2, 3, 4, 5].map((k) => (this.hz(p + (SEP + 0.001) * fs + k * L, p + (SEP + 0.004) * fs + k * L) > 1900 ? 1 : 0)), impar = s.reduce((t, v, k) => t + (v === k % 2 ? 1 : -1), 0) < 0;
    this.meio = true; this.comecar(p, impar ? 1 : 0);
  }
  // Ajuste fino do tom de início de linha perto da posição esperada
  achar(pos, folga = 0.004) {
    const fs = this.fs, w = SINC * fs, g = folga * fs; let m = 1e9, a = pos, b = pos;
    for (let o = -g; o <= g; o++) { const e = Math.abs(this.hz(pos + o + w * 0.1, pos + o + w * 0.9) - 1200); if (e < m - 2) { m = e; a = b = pos + o; } else if (e < m + 2) b = pos + o; }
    return [(a + b) / 2, m < 90];
  }
  ler(l, p) {
    const fs = this.fs, v = (a, b) => lim((this.hz(p + a * fs, p + b * fs) - 1500) * 255 / 800), dy = Y / LARGURA, dc = C / LARGURA, m = 0.0002, c = this.cc[l % 2], b = (l >> 1) * LARGURA;
    for (let x = 0; x < LARGURA; x++) { const ty = Y0 + (x + 0.5) * dy, tc = C0 + (x + 0.5) * dc; const q = Math.min(Y0 + Y - 0.0006, ty); this.yy[l * LARGURA + x] = v(q - m, q + m); const u = Math.min(C0 + C - 0.0009, Math.max(C0 + 0.0006, tc)); c[b + x] = v(u - m, u + m); }
    // sem a outra metade da cor ainda, usa a da dupla de linhas de cima
    if (l % 2 === 0 && l > 1) this.cc[1].copyWithin(b, b - LARGURA, b);
    this.pintar(l); if (l % 2) this.pintar(l - 1);
  }
  pintar(l) {
    const b = (l >> 1) * LARGURA; for (let x = 0; x < LARGURA; x++) { const i = l * LARGURA + x, y = this.yy[i], r = this.cc[0][b + x] - 128, u = this.cc[1][b + x] - 128; this.rgba[i * 4] = y + 1.402 * r; this.rgba[i * 4 + 1] = y - 0.344136 * u - 0.714136 * r; this.rgba[i * 4 + 2] = y + 1.772 * u; this.rgba[i * 4 + 3] = 255; }
  }
  // No fim, uma reta pelas marcas de início corrige a diferença entre os relógios dos dois aparelhos
  terminar() {
    this.estado = 'pronta';
    for (let M of [...this.trechos, this.marcas]) {
      if (M.length < 20) continue; const de = M[0][0], ate = M.at(-1)[0]; let reta;
      for (let volta = 0; volta < 4 && M.length > 10; volta++) {
        const n = M.length, mx = M.reduce((s, m) => s + m[0], 0) / n, my = M.reduce((s, m) => s + m[1], 0) / n, b = M.reduce((s, m) => s + (m[0] - mx) * (m[1] - my), 0) / M.reduce((s, m) => s + (m[0] - mx) ** 2, 0), r = (m) => Math.abs(m[1] - my - b * (m[0] - mx));
        reta = [my - b * mx, b]; const folga = Math.max(1, 2 * M.reduce((s, m) => s + r(m), 0) / n); M = M.filter((m) => r(m) <= folga);
      }
      for (let l = de; l <= ate; l++) this.ler(l, reta[0] + reta[1] * l);
    }
  }
}

/** Uma sala de mentira: eco, ruído e relógio adiantado, para testar sem caixa de som. */
export function sala(x, taxa, { eco = 0, ruido = 0, relogio = 0, sorte = Math.random } = {}) {
  const g = () => Math.sqrt(-2 * Math.log(1 - sorte())) * Math.cos(TAU * sorte()); let y = Float32Array.from(x);
  // eco: reflexões sorteadas que somem em 0,4 s; `eco` é a energia delas em relação ao som direto
  if (eco) { const R = Array.from({ length: 60 }, () => { const t = 0.002 + sorte() * 0.25; return [Math.round(t * taxa), g() * Math.exp(-6.9 * t / 0.4)]; }), e = Math.sqrt(eco / R.reduce((s, r) => s + r[1] ** 2, 0)); for (const [d, a] of R) for (let i = d; i < x.length; i++) y[i] += x[i - d] * a * e; }
  if (relogio) { const f = 1 + relogio, z = new Float32Array(Math.floor((y.length - 1) / f)); for (let i = 0; i < z.length; i++) { const p = i * f, j = Math.floor(p); z[i] = y[j] + (y[j + 1] - y[j]) * (p - j); } y = z; }
  if (ruido) { const s = 0.8 / Math.SQRT2 * Math.sqrt(ruido); for (let i = 0; i < y.length; i++) y[i] += g() * s; }
  return y;
}
/** Sorteio repetível. */
export const sorteio = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/** Parte dos pontos que chegou com a cor quase certa (diferença média de até 10%). */
export function quaseCertos(a, b) { let n = 0; for (let i = 0; i < a.length; i += 4) if ((Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2])) / 3 <= 25.5) n++; return n / (a.length / 4); }
