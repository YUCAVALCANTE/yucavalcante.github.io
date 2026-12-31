// Parte da foto que chega certa conforme o barulho e o eco, em cinco fotos.
// Precisa do Pillow para abrir os arquivos: pip install pillow && node foto-pelo-som/experimentos.mjs
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Receptor, codificar, quaseCertos, sala, sorteio } from './sinal.mjs';
const aqui = fileURLToPath(new URL('.', import.meta.url)), T = 44100, NOMES = ['enganar-ia/fotos/gata', 'cores/imagens/vangogh', 'enganar-ia/fotos/cafe', 'cores/imagens/church', 'cores/imagens/turner'];
const fotos = NOMES.map((n) => execFileSync('python3', ['-c', 'import sys;from PIL import Image,ImageOps;sys.stdout.buffer.write(ImageOps.fit(Image.open(sys.argv[1]).convert("RGBA"),(320,240)).tobytes())', `${aqui}../${n}.jpg`], { maxBuffer: 1e8 }));
const sons = fotos.map((f) => codificar(f, T));
function medir(sala1) {
  const c = fotos.map((f, i) => { const y = sala(sons[i], T, { ...sala1, sorte: sorteio(i + 1) }), x = new Float32Array(y.length + T); x.set(y, T / 2); const r = new Receptor(T); for (let a = 0; a < x.length; a += 4096) r.receber(x.subarray(a, a + 4096)); return r.linha ? quaseCertos(f, r.rgba) : 0; });
  return Number((c.reduce((a, b) => a + b, 0) / c.length).toFixed(4));
}
const barulho = [0, 0.01, 0.03, 0.1, 0.3, 1, 3].map((ruido) => ({ ruido, certos: medir({ ruido }) })), eco = [0.01, 0.05, 0.2].map((e) => ({ eco: e, certos: medir({ eco: e }) }));
writeFileSync(`${aqui}resultados.json`, JSON.stringify({ fotos: NOMES.length, barulho, eco }) + '\n'); console.log(barulho, eco);
