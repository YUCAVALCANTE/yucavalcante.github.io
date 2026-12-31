// Dos pontos da mão para as ordens do maestro.
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** Acha a batida: o instante em que a mão para de descer e volta a subir, como no gesto de um maestro. */
export class Batuta {
  constructor() { this.zerar(); }
  zerar() { this.y = null; this.topo = 0; this.fundo = 0; this.t = 0; this.desce = false; this.ultima = -1e9; this.tFundo = 0; this.intervalos = []; this.bpm = 0; }
  /** y: altura da mão (0 em cima, 1 embaixo); t: segundos. Devolve true quando há uma batida. */
  mover(y, t) {
    if (this.y === null || t - this.t > 0.6) { this.y = this.topo = this.fundo = y; this.t = t; this.desce = false; return false; }
    const dt = Math.max(0.001, t - this.t), a = 1 - Math.exp(-dt / 0.02); this.y += (y - this.y) * a; this.t = t; let bateu = false;
    if (this.desce) { if (this.y > this.fundo) { this.fundo = this.y; this.tFundo = t; } else if (this.fundo - this.y > 0.012) { this.desce = false; const curso = this.fundo - this.topo; this.topo = this.y; if (curso > 0.045 && this.tFundo - this.ultima > 0.24) { bateu = true; this.contar(this.tFundo); } } }
    else if (this.y < this.topo) this.topo = this.y; else if (this.y - this.topo > 0.012) { this.desce = true; this.fundo = this.y; this.tFundo = t; }
    return bateu;
  }
  contar(t) {
    const d = t - this.ultima; this.ultima = t; if (d > 1.7) { this.intervalos = []; return; }
    this.intervalos.push(d); if (this.intervalos.length > 3) this.intervalos.shift();
    const m = [...this.intervalos].sort((a, b) => a - b)[this.intervalos.length >> 1]; this.bpm = Math.max(40, Math.min(220, 60 / m));
  }
}

/** Dedos esticados, de 0 a 4 (o polegar não conta): a ponta fica mais longe do pulso que a junta do meio. */
export function dedos(m) { return [[8, 6], [12, 10], [16, 14], [20, 18]].filter(([p, j]) => dist(m[p], m[0]) > dist(m[j], m[0]) * 1.12).length; }
/** Separa as mãos pela posição na tela espelhada: a batuta à direita, o volume à esquerda. */
export function separar(maos) {
  const c = maos.map((m) => ({ m, x: 1 - (m[0].x + m[9].x) / 2, y: (m[0].y + m[9].y) / 2 })); if (!c.length) return {};
  if (c.length === 1) return c[0].x >= 0.5 ? { batuta: c[0] } : { volume: c[0] }; c.sort((a, b) => a.x - b.x); return { volume: c[0], batuta: c.at(-1) };
}
/** Altura da mão em volume: no alto da tela, forte; embaixo, fraco. */
export const forca = (y) => Math.max(0, Math.min(1, (0.85 - y) / 0.6));
