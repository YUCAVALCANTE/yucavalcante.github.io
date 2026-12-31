// Quantas batidas o programa encontra, conforme a velocidade da câmera. Os gestos são simulados, com tremor da mão e erro da IA.
// node maestro/experimentos.mjs
import { writeFileSync } from 'node:fs';
import { Batuta } from './gestos.mjs';
let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647, g = () => Math.sqrt(-2 * Math.log(R())) * Math.cos(2 * Math.PI * R());
function reger(bpm, quadros) { // devolve batidas dadas, encontradas e inventadas
  const T = 60 / bpm, N = 25, curso = 0.12 + R() * 0.15, m = new Batuta(), achadas = []; let fase = 0, reais = [], t = 0, ini = 0.5;
  while (reais.length < N) { reais.push(ini); ini += T * (1 + g() * 0.04); }
  for (t = 0; t < ini; t += (1 + g() * 0.1) / quadros) { while (fase < N - 1 && t > reais[fase + 1]) fase++; const a = reais[fase], b = reais[fase + 1] ?? ini, p = Math.max(0, (t - a) / (b - a)), y = 0.6 - curso * Math.abs(Math.sin(Math.PI * Math.min(1, p))) + g() * 0.004; if (m.mover(y, t)) achadas.push(m.tFundo); }
  const usadas = new Set(); let certas = 0; for (const r of reais.slice(1)) { const k = achadas.findIndex((x, i) => !usadas.has(i) && Math.abs(x - r) < Math.max(0.1, 1 / quadros)); if (k >= 0) { usadas.add(k); certas++; } }
  return [N - 1, certas, achadas.filter((x) => x > reais[0] + 0.1).length - certas];
}
const camera = [2, 3, 5, 10, 30].map((quadros) => { let d = 0, c = 0, f = 0; for (const bpm of [60, 80, 100, 120, 140, 160]) for (let k = 0; k < 40; k++) { const [x, y, z] = reger(bpm, quadros); d += x; c += y; f += z; } return { quadros, total: 100, certas: Math.round(c / d * 100), inventadas: Number((f / d * 100).toFixed(1)), dadas: d }; });
writeFileSync(new URL('resultados.json', import.meta.url), JSON.stringify({ camera }) + '\n'); console.log(camera);
