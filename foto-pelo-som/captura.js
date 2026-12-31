// Entrega à página o som que passa, em pedaços de 2.048 amostras, sem devolver nada para a caixa de som
class Captura extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Float32Array(2048); this.n = 0; }
  process([e]) { const x = e[0]; if (x) for (let i = 0; i < x.length; i++) { this.b[this.n++] = x[i]; if (this.n === 2048) { this.port.postMessage(this.b); this.b = new Float32Array(2048); this.n = 0; } } return true; }
}
registerProcessor('captura', Captura);
