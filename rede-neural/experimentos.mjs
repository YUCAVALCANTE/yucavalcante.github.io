// Mede o que a página afirma e grava resultados.json. Uso: node rede-neural/experimentos.mjs
import { writeFileSync } from 'node:fs';
import { Rede, sorteio, pontos, medir } from './rede.mjs';

const SEMENTES = 10, TREINO = 200, TESTE = 1000;

// Média de acerto em 10 redes diferentes. Os pontos de teste nunca entram no treino nem têm cor trocada.
function media({ desenho, camadas, ritmo, rodadas, n = TREINO, trocados = 0 }) {
  let treino = 0, teste = 0;
  for (let s = 1; s <= SEMENTES; s++) {
    const rnd = sorteio(s), vistos = pontos(desenho, n, rnd, trocados), novos = pontos(desenho, TESTE, sorteio(1000 + s));
    const rede = new Rede(camadas, rnd);
    for (let r = 0; r < rodadas; r++) rede.rodada(vistos, ritmo, rnd);
    treino += medir(rede, vistos).acerto; teste += medir(rede, novos).acerto;
  }
  return { treino: +(treino / SEMENTES).toFixed(4), teste: +(teste / SEMENTES).toFixed(4) };
}

const resultados = {
  config: { sementes: SEMENTES, treino: TREINO, teste: TESTE },
  neuronios: [0, 1, 2, 3, 4].map((k) => ({ neuronios: k, ...media({ desenho: 'circulo', camadas: k ? [k] : [], ritmo: 0.3, rodadas: 300 }) })),
  ritmo: [0.001, 0.01, 0.1, 0.3, 3, 10, 30].map((r) => ({ ritmo: r, ...media({ desenho: 'circulo', camadas: [4], ritmo: r, rodadas: 100 }) })),
  decorar: [[2], [8, 8]].map((c) => ({ camadas: c, ...media({ desenho: 'grupos', camadas: c, ritmo: 0.3, rodadas: 1500, n: 40, trocados: 0.15 }) })),
};
writeFileSync(new URL('./resultados.json', import.meta.url), JSON.stringify(resultados, null, 1) + '\n');
console.log(JSON.stringify(resultados));
