// A estatística do teste A/B, escrita do zero. Usada pela página e por experimentos.mjs.

export function sorteio(semente) {           // mulberry32
  let a = semente >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Cliques em n visitas, quando cada visita tem chance `taxa` de virar clique
export function cliques(n, taxa, rnd) { let c = 0; for (let i = 0; i < n; i++) if (rnd() < taxa) c++; return c; }

// Erro padrão da diferença entre as taxas, supondo que os botões são iguais
export function erroPadrao(ca, na, cb, nb) { const p = (ca + cb) / (na + nb); return Math.sqrt(p * (1 - p) * (1 / na + 1 / nb)); }

// Teste z para duas proporções: quantos erros padrão separam as taxas
export function z(ca, na, cb, nb) { const e = erroPadrao(ca, na, cb, nb); return e ? (cb / nb - ca / na) / e : 0; }

export const LIMITE = 1.959964;              // |z| acima disso equivale a p < 0,05

// Visitantes por botão para enxergar a troca de taxa pa por pb, com 5% de alarme falso e 80% de acerto
export function visitantes(pa, pb, zb = 0.841621) {
  const m = (pa + pb) / 2;
  return Math.ceil(((LIMITE * Math.sqrt(2 * m * (1 - m)) + zb * Math.sqrt(pa * (1 - pa) + pb * (1 - pb))) / (pb - pa)) ** 2);
}
