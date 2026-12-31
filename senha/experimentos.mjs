// Mede quanto o navegador leva para quebrar algumas senhas, e quanto uma placa de vídeo levaria.
// node senha/experimentos.mjs
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
const M = 'abcdefghijklmnopqrstuvwxyz', m = M.toUpperCase(), D = '0123456789', S = '!@#$%&*?-_.';
const alfabeto = (s) => (/[a-z]/.test(s) ? M : '') + (/[A-Z]/.test(s) ? m : '') + (/[0-9]/.test(s) ? D : '') + [...new Set([...s].filter((c) => !/[a-zA-Z0-9]/.test(c)))].join('');
function quebrar(senha) {
  const cod = alfabeto(senha), base = cod.length, L = senha.length, alvo = createHash('sha256').update(senha).digest('hex'); const pos = new Array(L).fill(0); let c = 0; const t0 = process.hrtime.bigint();
  for (;;) { const t = pos.map((p) => cod[p]).join(''); c++; if (createHash('sha256').update(t).digest('hex') === alvo) break; let i = L - 1; while (i >= 0 && ++pos[i] === base) pos[i--] = 0; if (i < 0) break; }
  return { senha, conjunto: base, c, seg: Number(process.hrtime.bigint() - t0) / 1e9 };
}
const exemplos = ['gato', 'sol', 'abcd', 'x7qm', 'Gat9'].map(quebrar);
for (const e of exemplos) e.taxa = Math.round(e.c / e.seg);
// mesma velocidade de uma RTX 5090 em SHA-256, para a tabela da página
const placa = (senha) => { const b = alfabeto(senha).length; return { senha, conjunto: b, seg: b ** senha.length / 2 / 27.7e9 }; };
writeFileSync(new URL('resultados.json', import.meta.url), JSON.stringify({ exemplos, placa: [4, 6, 8, 10, 12].map((L) => ({ L, conjunto: 26, seg: 26 ** L / 2 / 27.7e9 })) }) + '\n');
console.log(exemplos);
