// Recomendador por conteúdo, escrito do zero. Usado pela página e por experimentos.mjs.
// Cada filme é uma lista de ligações (gênero, direção, elenco...). Dois filmes são parecidos quando
// dividem ligações, e uma ligação rara vale mais que uma comum.

export const PESO = { g: 1, t: 1.2, d: 1.6, r: 1, e: 0.6, p: 0.35, s: 1.5, a: 0.3 };

export function preparar(dados) {
  const lig = dados.ligacoes.map(([tipo, nome]) => ({ tipo, nome })), decada = new Map();
  const filmes = dados.filmes.map(([titulo, ano, fama, ids, outro], id) => {
    const d = Math.floor(ano / 10) * 10;
    if (!decada.has(d)) { decada.set(d, lig.length); lig.push({ tipo: 'a', nome: `anos ${d}` }); }
    return { id, titulo, ano, fama, outro, ids: [...ids, decada.get(d)], gente: ids.filter((i) => 'dres'.includes(lig[i].tipo)) };
  });
  const uso = new Array(lig.length).fill(0);
  for (const f of filmes) for (const i of f.ids) uso[i]++;
  for (const f of filmes) {
    f.vetor = new Map(f.ids.map((i) => [i, PESO[lig[i].tipo] * Math.log(filmes.length / uso[i])]));
    const tam = Math.hypot(...f.vetor.values()) || 1;
    for (const [i, v] of f.vetor) f.vetor.set(i, v / tam);
  }
  return { lig, filmes };
}

export function parecido(a, b) { let s = 0; for (const [i, v] of a) { const w = b.get(i); if (w) s += v * w; } return s; }

// O gosto é a soma dos filmes de que a pessoa gostou, menos parte dos que ela rejeitou
export function gosto(base, notas) {
  const g = new Map();
  for (const [id, nota] of notas) for (const [i, v] of base.filmes[id].vetor) g.set(i, (g.get(i) || 0) + (nota > 0 ? v : -0.6 * v));
  const tam = Math.hypot(...g.values()) || 1;
  for (const [i, v] of g) g.set(i, v / tam);
  return g;
}

// surpresa de 0 a 1: desconto para o filme que repete gente (direção, roteiro, elenco) ou série já vista ou já na lista
export function recomendar(base, notas, { n = 10, surpresa = 0 } = {}) {
  if (![...notas.values()].some((v) => v > 0)) return [];
  const g = gosto(base, notas), usados = new Set([...notas.keys()].flatMap((i) => base.filmes[i].gente));
  const cand = base.filmes.filter((f) => !notas.has(f.id)).map((f) => ({ f, nota: parecido(g, f.vetor) * (1 + f.fama / 1500) })).filter((c) => c.nota > 0).sort((a, b) => b.nota - a.nota);
  if (!surpresa) return cand.slice(0, n);
  const lista = [], valor = (c) => c.nota * (c.f.gente.some((i) => usados.has(i)) ? 1 - surpresa : 1);
  while (lista.length < n && cand.length) {
    let k = 0, melhor = -1;
    for (let i = 0; i < cand.length && cand[i].nota > melhor; i++) { const v = valor(cand[i]); if (v > melhor) { melhor = v; k = i; } }
    const [c] = cand.splice(k, 1); lista.push(c); c.f.gente.forEach((i) => usados.add(i));
  }
  return lista;
}

// O filme curtido mais parecido com este e as ligações que os dois dividem, da mais forte para a mais fraca
export function motivos(base, notas, f, quantos = 3) {
  const [m] = [...notas].filter(([, v]) => v > 0).map(([i]) => base.filmes[i]).map((c) => ({ c, s: parecido(c.vetor, f.vetor) })).sort((a, b) => b.s - a.s);
  if (!m?.s) return { de: null, itens: [] };
  const itens = [...f.vetor].filter(([i]) => m.c.vetor.has(i)).map(([i, v]) => ({ ...base.lig[i], forca: v * m.c.vetor.get(i) })).sort((a, b) => b.forca - a.forca);
  return { de: m.c, itens: itens.slice(0, quantos) };
}
