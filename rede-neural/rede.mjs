// Uma rede neural pequena, escrita do zero: entra um ponto (x, y), sai a chance de ele ser vermelho.
// O mesmo arquivo roda na página (demo.mjs) e nos experimentos (experimentos.mjs).

// Sorteio com semente: a mesma semente dá sempre a mesma rede e os mesmos pontos
export function sorteio(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sigmoide = (z) => 1 / (1 + Math.exp(-z));

export class Rede {
  // camadas: neurônios de cada camada escondida, ex.: [4] ou [8, 8]; [] é uma rede sem camada escondida
  constructor(camadas, rnd) {
    this.tamanhos = [2, ...camadas, 1];
    this.pesos = [];
    this.vieses = [];
    for (let c = 1; c < this.tamanhos.length; c++) {
      const entra = this.tamanhos[c - 1], sai = this.tamanhos[c], lim = Math.sqrt(6 / (entra + sai));
      this.pesos.push(Array.from({ length: sai }, () => Array.from({ length: entra }, () => (rnd() * 2 - 1) * lim)));
      this.vieses.push(new Array(sai).fill(0));
    }
  }

  // Passagem para a frente: devolve o valor de cada neurônio, camada por camada
  ativar(x, y) {
    const valores = [[x, y]];
    const ultima = this.pesos.length - 1;
    for (let c = 0; c <= ultima; c++) {
      const antes = valores[c];
      valores.push(this.pesos[c].map((w, n) => {
        let z = this.vieses[c][n];
        for (let i = 0; i < w.length; i++) z += w[i] * antes[i];
        return c === ultima ? sigmoide(z) : Math.tanh(z);
      }));
    }
    return valores;
  }

  prever(x, y) { return this.ativar(x, y).at(-1)[0]; }

  // Um ajuste: mede a culpa de cada peso no erro do lote e anda um pouco no sentido contrário
  ajustar(lote, ritmo) {
    const gp = this.pesos.map((m) => m.map((w) => new Array(w.length).fill(0)));
    const gv = this.vieses.map((v) => new Array(v.length).fill(0));
    for (const p of lote) {
      const val = this.ativar(p.x, p.y);
      let culpa = [val.at(-1)[0] - p.cor];
      for (let c = this.pesos.length - 1; c >= 0; c--) {
        const antes = val[c], proxima = new Array(antes.length).fill(0);
        for (let n = 0; n < culpa.length; n++) {
          gv[c][n] += culpa[n];
          for (let i = 0; i < antes.length; i++) {
            gp[c][n][i] += culpa[n] * antes[i];
            proxima[i] += culpa[n] * this.pesos[c][n][i];
          }
        }
        if (c > 0) culpa = proxima.map((g, i) => g * (1 - antes[i] * antes[i]));   // derivada da tanh
      }
    }
    const k = ritmo / lote.length;
    for (let c = 0; c < this.pesos.length; c++) {
      for (let n = 0; n < this.pesos[c].length; n++) {
        this.vieses[c][n] -= k * gv[c][n];
        for (let i = 0; i < this.pesos[c][n].length; i++) this.pesos[c][n][i] -= k * gp[c][n][i];
      }
    }
  }

  // Uma rodada: todos os pontos, embaralhados, em lotes pequenos
  rodada(pontos, ritmo, rnd, lote = 10) {
    const ordem = pontos.slice();
    for (let i = ordem.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; }
    for (let i = 0; i < ordem.length; i += lote) this.ajustar(ordem.slice(i, i + lote), ritmo);
  }
}

// Erro de um palpite (entropia cruzada): quase zero quando acerta com confiança, enorme quando erra com confiança
export const erro = (p, cor) => -Math.log(Math.max(1e-7, cor ? p : 1 - p));

export function medir(rede, pontos) {
  let e = 0, certos = 0;
  for (const p of pontos) { const s = rede.prever(p.x, p.y); e += erro(s, p.cor); certos += (s >= 0.5) === (p.cor === 1); }
  return { erro: e / pontos.length, acerto: certos / pontos.length };
}

// Desenhos de pontos, todos dentro do quadrado de -1 a 1. cor: 1 = vermelho, 0 = preto
export function pontos(tipo, n, rnd, trocados = 0) {
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const lista = [];
  for (let i = 0; i < n; i++) {
    let cor = i % 2, x, y;
    if (tipo === 'grupos') { x = (cor ? 0.45 : -0.45) + gauss() * 0.17; y = (cor ? 0.35 : -0.35) + gauss() * 0.17; }
    else if (tipo === 'circulo') { const a = rnd() * 2 * Math.PI, r = cor ? Math.sqrt(rnd()) * 0.42 : 0.6 + rnd() * 0.32; x = r * Math.cos(a); y = r * Math.sin(a); }
    else if (tipo === 'xadrez') { x = 0.06 + rnd() * 0.84; y = 0.06 + rnd() * 0.84; if (rnd() < 0.5) { x = -x; y = -y; } if (!cor) x = -x; }
    else if (tipo === 'espiral') { const t = Math.sqrt(rnd()) * 0.9 + 0.08, a = t * 3.1 * Math.PI + (cor ? 0 : Math.PI); x = t * 0.95 * Math.cos(a) + gauss() * 0.015; y = t * 0.95 * Math.sin(a) + gauss() * 0.015; }
    else throw new Error(`desenho desconhecido: ${tipo}`);
    if (trocados && rnd() < trocados) cor = 1 - cor;
    lista.push({ x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)), cor });
  }
  return lista;
}
