// Mede o que a página afirma e grava resultados.json. Uso: node teste-ab/experimentos.mjs
import { writeFileSync } from 'node:fs';
import { sorteio, cliques, z, LIMITE, visitantes } from './teste.mjs';

const TESTES = 10000, N = 10000, TAXA = 0.1, OLHADAS = [1, 2, 5, 10, 20, 50, 100];

// 1. Botões iguais: em quantos testes aparece um "vencedor" em alguma das olhadas, espaçadas por igual?
const rnd = sorteio(1), falsos = Object.fromEntries(OLHADAS.map((o) => [o, 0]));
for (let t = 0; t < TESTES; t++) {
  let ca = 0, cb = 0; const venceu = [];
  for (let k = 1; k <= 100; k++) { ca += cliques(N / 100, TAXA, rnd); cb += cliques(N / 100, TAXA, rnd); venceu[k] = Math.abs(z(ca, k * N / 100, cb, k * N / 100)) > LIMITE; }
  for (const o of OLHADAS) for (let i = 1; i <= o; i++) if (venceu[i * 100 / o]) { falsos[o]++; break; }
}

// 2. B melhor de verdade (10% para 12%): quantos testes percebem, e que ganho eles anunciam?
const PB = 0.12, certo = visitantes(TAXA, PB);
const poder = [500, 1000, 2000, certo].map((n) => {
  let achou = 0, soma = 0;
  for (let t = 0; t < TESTES; t++) { const ca = cliques(n, TAXA, rnd), cb = cliques(n, PB, rnd); if (z(ca, n, cb, n) > LIMITE) { achou++; soma += (cb - ca) / n; } }
  return { visitantes: n, percebe: +(achou / TESTES).toFixed(4), ganho_anunciado: +(soma / achou).toFixed(4) };
});

const r = { config: { testes: TESTES, visitantes: N, taxa: TAXA, taxa_b: PB }, olhadas: OLHADAS.map((o) => ({ olhadas: o, falso: +(falsos[o] / TESTES).toFixed(4) })), poder };
writeFileSync(new URL('./resultados.json', import.meta.url), JSON.stringify(r, null, 1) + '\n');
console.log(JSON.stringify(r));
