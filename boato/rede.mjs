// Uma cidade imaginária de 200 pessoas e o boato que corre por ela. Usado pela página e pelos experimentos.
export const N = 200;
export function sorteador(s) { s = (s * 48271 + 11) % 2147483647 || 1; return () => (s = s * 48271 % 2147483647) / 2147483647; }

// Pessoas moram em bairros, conhecem quem está perto e às vezes alguém de longe. Dez delas conhecem muita gente.
export function cidade(semente = 1) {
  const r = sorteador(semente), bairros = [], gente = [];
  while (bairros.length < 9) { const b = [0.12 + r() * 0.76, 0.12 + r() * 0.76]; if (bairros.every((c) => Math.hypot(b[0] - c[0], b[1] - c[1]) > 0.2 - bairros.length * 0.005)) bairros.push(b); }
  for (let i = 0; i < N; i++) {
    const b = bairros[i % 9]; let p, t = 0;
    do { const a = r() * Math.PI * 2, d = 0.13 * Math.sqrt(r()) * (1 + t / 60); p = { x: b[0] + Math.cos(a) * d, y: b[1] + Math.sin(a) * d }; t++; } while (t < 200 && (p.x < 0.03 || p.x > 0.97 || p.y < 0.03 || p.y > 0.97 || gente.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 0.034)));
    gente.push(p);
  }
  const viz = gente.map(() => new Set()), ligar = (a, b) => { if (a !== b) { viz[a].add(b); viz[b].add(a); } };
  gente.forEach((p, i) => {
    gente.map((q, j) => [Math.hypot(p.x - q.x, p.y - q.y), j]).sort((a, b) => a[0] - b[0]).slice(1, 4).forEach(([, j]) => ligar(i, j));
    if (r() < 0.25) ligar(i, Math.floor(r() * N));
  });
  for (let h = 0; h < 10; h++) { const i = Math.floor(r() * N); for (let k = 0; k < 14; k++) ligar(i, Math.floor(r() * N)); }
  return { gente, viz: viz.map((s) => [...s]) };
}

// Cada pessoa que acredita tem uma única chance de convencer cada conhecido.
// `fora`: quem não repassa. Devolve em que rodada cada um acreditou (-1: nunca) e quem contou.
export function espalhar(viz, inicio, chance, fora, rnd = Math.random) {
  const quando = new Int16Array(viz.length).fill(-1), quem = new Int16Array(viz.length).fill(-1); quando[inicio] = 0;
  for (let onda = [inicio], t = 1; onda.length; t++) {
    const nova = [];
    for (const i of onda) for (const j of viz[i]) if (quando[j] < 0 && !fora.has(j) && rnd() < chance) { quando[j] = t; quem[j] = i; nova.push(j); }
    onda = nova;
  }
  return { quando, quem };
}
// Quantas pessoas o boato alcança, em média, começando de alguém sorteado fora do grupo que não repassa
export function media(viz, chance, fora, vezes, rnd = Math.random) {
  let s = 0;
  for (let v = 0; v < vezes; v++) { let i; do i = Math.floor(rnd() * viz.length); while (fora.has(i)); s += espalhar(viz, i, chance, fora, rnd).quando.reduce((a, q) => a + (q >= 0), 0); }
  return s / vezes;
}
export const populares = (viz, n) => new Set(viz.map((v, i) => [v.length, i]).sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => x[1]));
export function sorteados(n, rnd = Math.random) { const s = new Set(); while (s.size < n) s.add(Math.floor(rnd() * N)); return s; }
