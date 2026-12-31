// Distâncias, vizinho mais perto e melhoria por trocas. Usado pela página e pelos experimentos.
const RAIO = 6371.0088, rad = Math.PI / 180;
// Distância em linha reta sobre a Terra, em km (haversine)
export function km(a, b) {
  const h = Math.sin((b.lat - a.lat) * rad / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lon - a.lon) * rad / 2) ** 2;
  return 2 * RAIO * Math.asin(Math.sqrt(h));
}
export const matriz = (c) => c.map((a) => c.map((b) => km(a, b)));
export const total = (D, r) => r.reduce((s, c, i) => s + D[c][r[(i + 1) % r.length]], 0);

// Vai sempre para a capital mais próxima que ainda falta
export function vizinho(D, inicio = [0]) {
  const r = [...inicio], falta = new Set(D.map((_, i) => i).filter((i) => !r.includes(i)));
  while (falta.size) { const u = r[r.length - 1]; let m = -1; for (const c of falta) if (m < 0 || D[u][c] < D[u][m]) m = c; r.push(m); falta.delete(m); }
  return r;
}

// A melhor mudança possível agora: inverter um trecho (desfaz cruzamentos) ou mudar até 3 capitais de lugar
export function melhorTroca(D, r) {
  const n = r.length, d = (i, j) => D[r[(i + n) % n]][r[(j + n) % n]]; let ganho = 1e-6, nova = null;
  for (let i = 0; i < n - 1; i++) for (let j = i + 1; j < n; j++) {
    if (i === 0 && j === n - 1) continue;
    const g = d(i - 1, i) + d(j, j + 1) - d(i - 1, j) - d(i, j + 1);
    if (g > ganho) { ganho = g; nova = () => [...r.slice(0, i), ...r.slice(i, j + 1).reverse(), ...r.slice(j + 1)]; }
  }
  for (let t = 1; t <= 3; t++) for (let i = 0; i < n; i++) {
    const g0 = d(i - 1, i) + d(i + t - 1, i + t) - d(i - 1, i + t);
    if (g0 <= ganho) continue;
    for (let k = i + t; k < i + n - 1; k++) for (const inv of [false, true]) {
      const g = g0 + d(k, k + 1) - (inv ? d(k, i + t - 1) + d(i, k + 1) : d(k, i) + d(i + t - 1, k + 1));
      if (g > ganho) { ganho = g; nova = () => { const giro = [...r.slice(i % n), ...r.slice(0, i % n)], bloco = giro.slice(0, t), resto = giro.slice(t), p = k - i - t + 1; return [...resto.slice(0, p), ...(inv ? bloco.reverse() : bloco), ...resto.slice(p)]; }; }
    }
  }
  return nova ? nova() : null;
}
export function melhorar(D, r) { for (let n; (n = melhorTroca(D, r));) r = n; return r; }
