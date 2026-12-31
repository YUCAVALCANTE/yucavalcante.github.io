// Mede a bolha: o que acontece com quem aceita sempre a primeira sugestão. Uso: node streaming/experimentos.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { preparar, recomendar } from './recomenda.mjs';

const INICIOS = 100, PASSOS = 10, NIVEIS = [0, 0.4, 0.7, 0.9];
const base = preparar(JSON.parse(readFileSync(new URL('./filmes.json', import.meta.url), 'utf8')));
const gente = base.filmes.map((f) => f.gente);   // direção, roteiro, elenco e série
const salto = Math.floor(base.filmes.length / INICIOS);

const niveis = NIVEIS.map((surpresa) => {
  let repete = 0; const diferentes = new Set();
  for (let k = 0; k < INICIOS; k++) {
    const id0 = k * salto, notas = new Map([[id0, 1]]), vistos = new Set(gente[id0]);
    for (let p = 0; p < PASSOS; p++) {
      const { f } = recomendar(base, notas, { n: 1, surpresa })[0];
      if (gente[f.id].some((i) => vistos.has(i))) repete++;
      notas.set(f.id, 1); diferentes.add(f.id); gente[f.id].forEach((i) => vistos.add(i));
    }
  }
  return { surpresa, repete: +(repete / (INICIOS * PASSOS)).toFixed(3), diferentes: diferentes.size };
});

// Comparação: a mesma conta com filmes sorteados
let a = 7; const sorte = () => { a = (Math.imul(a, 48271) >>> 0) % 2147483647; return a / 2147483647; };
let repete = 0;
for (let k = 0; k < INICIOS * 20; k++) {
  const vistos = new Set(gente[k % INICIOS * salto]);
  for (let p = 0; p < PASSOS; p++) { const g = gente[Math.floor(sorte() * gente.length)]; if (g.some((i) => vistos.has(i))) repete++; g.forEach((i) => vistos.add(i)); }
}
const r = { filmes: base.filmes.length, ligacoes: base.lig.length, inicios: INICIOS, passos: PASSOS, niveis, sorteio: +(repete / (INICIOS * 20 * PASSOS)).toFixed(3) };
writeFileSync(new URL('./resultados.json', import.meta.url), JSON.stringify(r, null, 1) + '\n');
console.log(JSON.stringify(r));
