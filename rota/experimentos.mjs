// Mede cada estratégia nas 27 capitais: node rota/experimentos.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { matriz, total, vizinho, melhorar } from './rotas.mjs';
const aqui = new URL('.', import.meta.url), C = JSON.parse(readFileSync(new URL('capitais.json', aqui))), D = matriz(C), n = C.length;
let s = 27; const rnd = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
const sorteio = () => { const r = C.map((_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const media = (a) => a.reduce((x, y) => x + y, 0) / a.length, R = 2000;
const ini = Array.from({ length: R }, sorteio), fim = ini.map((r) => melhorar(D, r)), kms = fim.map((r) => total(D, r));
const melhor = fim[kms.indexOf(Math.min(...kms))], otimo = total(D, melhor);
const viz = C.map((_, i) => vizinho(D, [i])), vk = viz.map((r) => total(D, r));
const p0 = melhor.indexOf(C.findIndex((c) => c.uf === 'SP')), rota = [...melhor.slice(p0), ...melhor.slice(0, p0)];
const res = {
  capitais: n, sorteios: R,
  sorteada: Math.round(media(ini.map((r) => total(D, r)))), sorteada_rota: ini[0], sorteada_km: Math.round(total(D, ini[0])),
  vizinho: Math.round(media(vk)), vizinho_min: Math.round(Math.min(...vk)), vizinho_max: Math.round(Math.max(...vk)),
  vizinho_rota: viz[C.findIndex((c) => c.uf === 'SP')], vizinho_sp: Math.round(vk[C.findIndex((c) => c.uf === 'SP')]),
  melhorada: Math.round(media(kms)), acertou_otimo: Number((kms.filter((k) => k < otimo + 0.5).length / R).toFixed(3)),
  otimo: Math.round(otimo), otimo_rota: rota,
};
writeFileSync(new URL('resultados.json', aqui), JSON.stringify(res) + '\n'); console.log(res, rota.map((i) => C[i].uf).join(' '), otimo);
