// k-means nas cores de uma imagem. Usado pela página e pelos experimentos.
// As contas são feitas em OKLab, onde a distância entre duas cores se parece com a que o olho percebe.
const linear = Float64Array.from({ length: 256 }, (_, v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
export function paraLab(r, g, b) {
  r = linear[r]; g = linear[g]; b = linear[b];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
export function paraRgb([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
    .map((v) => Math.round(255 * Math.min(1, Math.max(0, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055))));
}
// rgba: sequência r, g, b, a. Pontos transparentes ficam de fora.
export function pontos(rgba) {
  const p = []; for (let i = 0; i < rgba.length; i += 4) if (rgba[i + 3] > 127) p.push(paraLab(rgba[i], rgba[i + 1], rgba[i + 2])); return p;
}
export const dist = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
export function maisPerto(p, centros) { let m = 0, d = Infinity; for (let j = 0; j < centros.length; j++) { const q = dist(p, centros[j]); if (q < d) { d = q; m = j; } } return [m, d]; }

// Devolve cada etapa: centros, quantos pontos cada um tem e quanto da variação de cor eles guardam (0 a 1)
export function* kmeans(P, k, semente = 1, max = 40) {
  let s = semente * 48271 % 2147483647; const rnd = () => (s = s * 48271 % 2147483647) / 2147483647, n = P.length;
  const meio = [0, 1, 2].map((e) => P.reduce((t, p) => t + p[e], 0) / n), tudo = P.reduce((t, p) => t + dist(p, meio), 0);
  // Começo espalhado (k-means++): cada novo centro tende a cair longe dos que já existem
  let C = [P[Math.floor(rnd() * n)]]; const d = P.map((p) => dist(p, C[0]));
  while (C.length < k) {
    let t = rnd() * d.reduce((a, b) => a + b, 0), i = 0; if (t === 0) break;
    while (i < n - 1 && (t -= d[i]) > 0) i++;
    C.push(P[i]); P.forEach((p, j) => { d[j] = Math.min(d[j], dist(p, P[i])); });
  }
  for (let v = 0, antes = Infinity; v < max; v++) {
    const som = C.map(() => [0, 0, 0, 0]); let erro = 0;
    for (const p of P) { const [m, e] = maisPerto(p, C), q = som[m]; erro += e; q[0] += p[0]; q[1] += p[1]; q[2] += p[2]; q[3]++; }
    yield { volta: v + 1, centros: C, n: som.map((q) => q[3]), guarda: tudo > 0 ? 1 - erro / tudo : 1 };
    if (antes - erro <= 1e-4 * erro) return;
    antes = erro; C = som.map((q, j) => (q[3] ? [q[0] / q[3], q[1] / q[3], q[2] / q[3]] : C[j]));
  }
}
