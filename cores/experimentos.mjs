// Quanto da variação de cor cada quantidade de cores guarda, nas quatro pinturas da página.
// Precisa do Pillow para abrir os arquivos: pip install pillow && node cores/experimentos.mjs
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { kmeans, pontos } from './kmeans.mjs';
const aqui = fileURLToPath(new URL('.', import.meta.url)), NOMES = ['turner', 'vangogh', 'church', 'monet'], K = [1, 2, 4, 8, 16, 32];
const abrir = (n) => pontos(execFileSync('python3', ['-c', 'import sys;from PIL import Image;i=Image.open(sys.argv[1]).convert("RGBA");i.thumbnail((160,160));sys.stdout.buffer.write(i.tobytes())', `${aqui}imagens/${n}.jpg`], { maxBuffer: 1e8 }));
const imagens = NOMES.map(abrir);
const cores = K.map((k) => {
  // média de 5 começos sorteados por pintura
  const g = imagens.map((P) => [1, 2, 3, 4, 5].reduce((s, sem) => s + [...kmeans(P, k, sem)].at(-1).guarda, 0) / 5);
  return { k, guarda: Number((g.reduce((a, b) => a + b, 0) / g.length).toFixed(4)), por_imagem: Object.fromEntries(NOMES.map((n, i) => [n, Number(g[i].toFixed(4))])) };
});
writeFileSync(`${aqui}resultados.json`, JSON.stringify({ imagens: NOMES.length, cores }) + '\n'); console.log(JSON.stringify(cores, null, 1));
