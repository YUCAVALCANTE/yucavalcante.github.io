import { N, cidade, espalhar, media, populares } from './rede.mjs';
const $ = (id) => document.getElementById(id), TAU = Math.PI * 2, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = $('rede'), ctx = cv.getContext('2d'), RAZAO = 0.86, PASSO = 520;
let semente = 1 + Math.floor(Math.random() * 60), C = cidade(semente), fora = new Set(), boato = null, t0 = 0, foco = -1, teclado = false, top5 = null, quadro = 0;
const chance = () => +$('chance').value / 100;

let cor = {};
function cores() { const s = getComputedStyle(document.documentElement); for (const k of ['panel', 'ink', 'muted', 'fio', 'red', 'claro']) cor[k] = s.getPropertyValue(`--${k}`).trim(); }
cores(); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { cores(); pedir(); });
const pedir = () => { if (!quadro) quadro = requestAnimationFrame(pintar); };
function pintar(agora) {
  quadro = 0; const w = cv.clientWidth, d = Math.min(devicePixelRatio || 1, 2); if (!w) return; const h = w * RAZAO;
  if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, w, h);
  const X = (p) => p.x * w, Y = (p) => p.y * h, r = Math.max(4, w * 0.0098), t = !boato ? -1 : calmo ? 1e9 : (agora - t0) / PASSO, G = C.gente;
  const bola = (i, raio, f) => { ctx.beginPath(); ctx.arc(X(G[i]), Y(G[i]), raio, 0, TAU); ctx.fillStyle = f; ctx.fill(); };
  ctx.lineWidth = 1; ctx.strokeStyle = cor.fio; ctx.beginPath(); C.viz.forEach((v, i) => v.forEach((j) => { if (i < j) { ctx.moveTo(X(G[i]), Y(G[i])); ctx.lineTo(X(G[j]), Y(G[j])); } })); ctx.stroke();
  if (foco >= 0 && !boato) { ctx.strokeStyle = cor.ink; ctx.lineWidth = 1.5; ctx.beginPath(); for (const j of C.viz[foco]) { ctx.moveTo(X(G[foco]), Y(G[foco])); ctx.lineTo(X(G[j]), Y(G[j])); } ctx.stroke(); }
  if (boato) { ctx.strokeStyle = cor.red; ctx.lineWidth = 1.8; ctx.beginPath(); boato.quem.forEach((q, i) => { if (q < 0) return; const k = Math.min(1, t - boato.quando[i] + 1); if (k <= 0) return; const a = G[q], b = G[i]; ctx.moveTo(X(a), Y(a)); ctx.lineTo(X(a) + (X(b) - X(a)) * k, Y(a) + (Y(b) - Y(a)) * k); }); ctx.stroke(); }
  let sabem = 0;
  G.forEach((_, i) => {
    const ouviu = boato && boato.quando[i] >= 0 && boato.quando[i] <= t; if (ouviu) sabem++;
    if (fora.has(i)) { bola(i, r * 1.55, cor.panel); bola(i, r * 1.35, cor.ink); ctx.strokeStyle = cor.panel; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(G[i]) - r * 0.6, Y(G[i])); ctx.lineTo(X(G[i]) + r * 0.6, Y(G[i])); ctx.stroke(); }
    else { bola(i, r, ouviu ? cor.red : cor.panel); if (!ouviu) { ctx.beginPath(); ctx.arc(X(G[i]), Y(G[i]), r - 0.75, 0, TAU); ctx.strokeStyle = cor.muted; ctx.lineWidth = 1.5; ctx.stroke(); } }
    if (boato && boato.quando[i] === 0) { ctx.beginPath(); ctx.arc(X(G[i]), Y(G[i]), r * 1.8, 0, TAU); ctx.strokeStyle = cor.red; ctx.lineWidth = 2; ctx.stroke(); }
    if (top5?.has(i)) { ctx.beginPath(); ctx.arc(X(G[i]), Y(G[i]), r * 2.1, 0, TAU); ctx.strokeStyle = cor.ink; ctx.lineWidth = 2; ctx.stroke(); }
    if (i === foco && !boato) { ctx.beginPath(); ctx.arc(X(G[i]), Y(G[i]), r * 1.9, 0, TAU); ctx.strokeStyle = cor.ink; ctx.lineWidth = 2; ctx.stroke(); }
  });
  if (boato && !boato.fim) { $('numero').textContent = `${sabem} de ${N}`; if (t >= boato.ondas) terminar(); else pedir(); }
}
new ResizeObserver(pedir).observe(cv);

const botao = (t, f, forte) => Object.assign(document.createElement('button'), { type: 'button', textContent: t, onclick: f, className: forte ? 'forte' : '' });
function linha(a, b) { const li = document.createElement('li'), s = document.createElement('span'), n = document.createElement('b'); s.textContent = a; n.textContent = b; li.append(s, n); return li; }
function preparar() {
  boato = null; top5 = null; $('medias').hidden = true; $('pedido').hidden = false; $('chance').disabled = false;
  $('numero').textContent = `${fora.size} de 5`; $('fala').textContent = fora.size < 5 ? 'pessoas convencidas a não repassar.' : 'Pronto. Agora solte o boato.';
  $('acoes').replaceChildren(botao('Soltar o boato', soltar, true), botao('Outra cidade', outra)); pedir();
}
function outra() { semente = semente % 60 + 1; C = cidade(semente); fora = new Set(); foco = -1; preparar(); }
function tocar(i) { if (boato) return; if (fora.has(i)) fora.delete(i); else if (fora.size < 5) fora.add(i); else { $('fala').textContent = 'Você já escolheu cinco. Toque em uma delas para trocar.'; return; } preparar(); }
function soltar() {
  let i; do i = Math.floor(Math.random() * N); while (fora.has(i));
  const b = espalhar(C.viz, i, chance(), fora); boato = { ...b, ondas: Math.max(...b.quando) + 1, fim: false }; top5 = null; t0 = performance.now(); foco = -1;
  $('medias').hidden = true; $('chance').disabled = true; $('fala').textContent = 'pessoas acreditaram até agora.'; $('acoes').replaceChildren(botao('Parar', preparar)); if (calmo) $('numero').textContent = ''; pedir();
}
function terminar() {
  boato.fim = true; const n = boato.quando.reduce((s, q) => s + (q >= 0), 0), p = chance(), m = (f) => Math.round(media(C.viz, p, f, 3000));
  $('numero').textContent = `${n} de ${N}`; $('chance').disabled = false; $('pedido').hidden = true;
  const nada = m(new Set()), meu = fora.size ? m(fora) : null, melhor = m(populares(C.viz, 5)), ondas = boato.ondas - 1;
  $('fala').textContent = `${n === 1 ? 'pessoa acreditou. O boato morreu ali mesmo.' : `pessoas acreditaram, em ${ondas} ${ondas === 1 ? 'rodada' : 'rodadas'}.`} A sorte pesa muito em um boato só, então compare as médias.`;
  const g = (x) => `${x} ${x === 1 ? 'pessoa' : 'pessoas'}`;
  $('placar').replaceChildren(linha('Sem convencer ninguém', g(nada)), ...(meu == null ? [] : [linha(fora.size === 5 ? 'Com as suas cinco' : `Com ${fora.size === 1 ? 'a sua escolhida' : `as suas ${fora.size}`}`, g(meu))]), linha('Com as cinco mais conhecidas', g(melhor))); $('medias').hidden = false;
  $('acoes').replaceChildren(botao('Soltar de novo', soltar, true), botao('Trocar as pessoas', preparar), botao('Mostrar as mais conhecidas', () => { top5 = populares(C.viz, 5); pedir(); }), botao('Outra cidade', outra));
}
$('chance').oninput = () => { $('oChance').textContent = `${$('chance').value}%`; if (boato) preparar(); };
$('oChance').textContent = `${$('chance').value}%`;

function perto(e) { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let m = -1, d = 24 ** 2; C.gente.forEach((p, i) => { const q = (p.x * b.width - x) ** 2 + (p.y * b.height - y) ** 2; if (q < d) { d = q; m = i; } }); return m; }
cv.onclick = (e) => { const i = perto(e); if (i >= 0) tocar(i); };
cv.onpointermove = (e) => { if (e.pointerType === 'touch') return; const i = perto(e); if (i !== foco) { foco = i; teclado = false; pedir(); } };
cv.onpointerleave = () => { if (!teclado) { foco = -1; pedir(); } }; cv.onblur = () => { foco = -1; teclado = false; pedir(); };
cv.onkeydown = (e) => {
  const v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (v) { e.preventDefault(); teclado = true; const a = C.gente[foco < 0 ? 0 : foco]; let m = foco < 0 ? 0 : foco, d = Infinity; if (foco >= 0) C.gente.forEach((p, i) => { const f = (p.x - a.x) * v[0] + (p.y - a.y) * v[1], l = Math.abs((p.x - a.x) * v[1]) + Math.abs((p.y - a.y) * v[0]); if (f > 0.001 && f + 2 * l < d) { d = f + 2 * l; m = i; } }); foco = m; if (!boato) $('fala').textContent = `Pessoa com ${C.viz[foco].length} conhecidos${fora.has(foco) ? ', já convencida' : ''}.`; pedir(); }
  else if ((e.key === 'Enter' || e.key === ' ') && foco >= 0) { e.preventDefault(); tocar(foco); }
};
fetch('resultados.json').then((r) => r.json()).then((r) => {
  const q = (p) => Math.round(r.chance.find((c) => c.chance === p).alcance * 100), g = (x) => Math.round(x * N);
  $('virada').textContent = `Com 10% de chance, o boato alcança ${q(10)}% da cidade, em média. Com 25%, ${q(25)}%. Com 50%, ${q(50)}%.`;
  $('defesa').textContent = `Com 25%, ele chega a ${g(r.sem_defesa)} pessoas. Convencer cinco sorteadas reduz para ${g(r.defesa[0].sorteadas)}. Convencer as cinco mais conhecidas reduz para ${g(r.defesa[0].populares)}.`;
  $('medidas').append(...[10, 20, 30, 40, 50].map((p) => linha(`${p}% de chance de repassar`, `${q(p)}%`)));
});
preparar();
