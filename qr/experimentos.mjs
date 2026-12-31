// Quanto de um QR code dá para cobrir até ele parar de ler, por nível de correção de erros.
// node qr/experimentos.mjs
import { writeFileSync } from 'node:fs';
import jsQR from './jsQR.js';
import qrcode from './qrcode.mjs';
const TEXTO = 'https://yucavalcante.com', E = 6, MARGEM = 4;
let s = 1; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
function montar(nivel) { const q = qrcode(0, nivel); q.addData(TEXTO); q.make(); const n = q.getModuleCount(); return { n, m: Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (q.isDark(r, c) ? 1 : 0))) }; }
function imagem(n, m) { const lado = (n + 2 * MARGEM) * E, d = new Uint8ClampedArray(lado * lado * 4).fill(255); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (m[r][c]) for (let y = 0; y < E; y++) for (let x = 0; x < E; x++) { const i = (((MARGEM + r) * E + y) * lado + (MARGEM + c) * E + x) * 4; d[i] = d[i + 1] = d[i + 2] = 21; } return { d, lado }; }
const le = (n, m) => { const { d, lado } = imagem(n, m); const r = jsQR(d, lado, lado, { inversionAttempts: 'dontInvert' }); return r && r.data === TEXTO; };
// Cobre uma mancha quadrada aleatória de dada área (fora dos três cantos), e vê se ainda lê. Média de muitas posições.
function aguenta(nivel, area) {
  const { n, m } = montar(nivel), lado = Math.round(Math.sqrt(area * n * n)); let ok = 0, tent = 0;
  for (let t = 0; t < 120; t++) { const r0 = Math.floor(R() * (n - lado)), c0 = Math.floor(R() * (n - lado)); const canto = (r, c) => (r < 9 && c < 9) || (r < 9 && c > n - 9) || (r > n - 9 && c < 9); if (canto(r0, c0) || canto(r0 + lado - 1, c0 + lado - 1)) continue; tent++; const copia = m.map((f) => [...f]); for (let r = 0; r < lado; r++) for (let c = 0; c < lado; c++) copia[r0 + r][c0 + c] = 0; if (le(n, copia)) ok++; }
  return tent ? ok / tent : 0;
}
const niveis = ['L', 'M', 'Q', 'H'].map((nivel) => {
  // maior área coberta em que ainda lê na maioria das posições
  let aguentaPct = 0; for (const area of [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4]) if (aguenta(nivel, area) >= 0.5) aguentaPct = area * 100;
  const { n } = montar(nivel); return { nivel, modulos: n, aguenta: Math.round(aguentaPct) };
});
writeFileSync(new URL('resultados.json', import.meta.url), JSON.stringify({ niveis }) + '\n'); console.log(niveis);
