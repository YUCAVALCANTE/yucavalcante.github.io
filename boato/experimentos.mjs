// Média de 60 cidades e 200 boatos em cada: node boato/experimentos.mjs
import { writeFileSync } from 'node:fs';
import { N, cidade, media, populares, sorteados, sorteador } from './rede.mjs';
const rnd = sorteador(7), CID = Array.from({ length: 60 }, (_, i) => cidade(i + 1)), V = 200;
const m = (f) => CID.reduce((s, c) => s + f(c.viz), 0) / CID.length / N;
const f4 = (x) => Number(x.toFixed(4));
const chance = [5, 10, 15, 20, 25, 30, 40, 50].map((p) => ({ chance: p, alcance: f4(m((v) => media(v, p / 100, new Set(), V, rnd))) }));
const P = 0.25, defesa = [5, 10].map((n) => ({ pessoas: n, sorteadas: f4(m((v) => media(v, P, sorteados(n, rnd), V, rnd))), populares: f4(m((v) => media(v, P, populares(v, n), V, rnd))) }));
const res = { cidades: CID.length, boatos: V, conhecidos: f4(m((v) => v.reduce((s, x) => s + x.length, 0))), chance, chance_defesa: P * 100, sem_defesa: chance.find((c) => c.chance === P * 100).alcance, defesa };
writeFileSync(new URL('resultados.json', import.meta.url), JSON.stringify(res) + '\n'); console.log(JSON.stringify(res));
