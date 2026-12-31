import { matriz, total, vizinho, melhorTroca } from './rotas.mjs';
const [C, R, B] = await Promise.all(['capitais.json', 'resultados.json', '../brasil/dados.json'].map(async (u) => (await fetch(u)).json()));
const $ = (id) => document.getElementById(id), D = matriz(C), N = C.length, TAU = Math.PI * 2;
const num = (n) => Math.round(n).toLocaleString('pt-BR'), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = $('mapa'), ctx = cv.getContext('2d'), LARG = 49, ALT = 47;
// Mesma projeção do mapa de círculos do projeto Brasil em gráficos
const P = C.map((c) => ({ x: (c.lon + 74.1) * 48 / 39.5, y: (5.4 - c.lat) * 48 / 39.5 }));
const fundo = []; B.mapa.forEach((l, y) => [...l].forEach((c, x) => { if (c !== '.') fundo.push([x + 0.5 + (y % 2 ? 0.25 : -0.25), y + 0.5]); }));
let rota = [], fase = 'desenho', minha = 0, vez = 0, aceso = -1, melhor = false;
const cheia = () => rota.length === N;

let cor = {};
function cores() { const s = getComputedStyle(document.documentElement); for (const k of ['panel', 'ink', 'fio', 'red']) cor[k] = s.getPropertyValue(`--${k}`).trim(); }
cores(); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { cores(); pintar(); });
function pintar() {
  const w = cv.clientWidth, d = Math.min(devicePixelRatio || 1, 2); if (!w) return;
  if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(w * d * ALT / LARG); }
  const e = cv.width / LARG; ctx.setTransform(e, 0, 0, e, e * 0.5, e * 0.3); ctx.clearRect(-1, -1, LARG + 1, ALT + 1);
  const bola = (x, y, r, f) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = f; ctx.fill(); };
  for (const [x, y] of fundo) bola(x, y, 0.36, cor.fio);
  if (rota.length > 1) {
    ctx.beginPath(); rota.forEach((c, i) => (i ? ctx.lineTo(P[c].x, P[c].y) : ctx.moveTo(P[c].x, P[c].y))); if (cheia()) ctx.closePath();
    ctx.lineWidth = 0.42; ctx.lineJoin = 'round'; ctx.strokeStyle = melhor ? cor.red : cor.ink; ctx.stroke();
  }
  const pe = w < 500 ? 1.5 : 1.15;
  C.forEach((c, i) => {
    const o = rota.indexOf(i); bola(P[i].x, P[i].y, i === aceso ? 1 : 0.72, o >= 0 ? cor.red : cor.panel);
    ctx.beginPath(); ctx.arc(P[i].x, P[i].y, i === aceso ? 1 : 0.72, 0, TAU); ctx.lineWidth = 0.22; ctx.strokeStyle = o >= 0 ? cor.panel : cor.ink; ctx.stroke();
    if (o === 0) { ctx.beginPath(); ctx.arc(P[i].x, P[i].y, 1.15, 0, TAU); ctx.strokeStyle = cor.red; ctx.stroke(); }
    const [dx, dy, al] = LADO[c.uf] || [1.2, 0, 'left'];
    ctx.font = `600 ${pe}px "Inter Tight", Helvetica, Arial, sans-serif`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.lineWidth = 0.6; ctx.lineJoin = 'round'; ctx.strokeStyle = cor.panel;
    const s = i === aceso ? c.nome : c.uf; ctx.strokeText(s, P[i].x + dx, P[i].y + dy); ctx.fillStyle = cor.ink; ctx.fillText(s, P[i].x + dx, P[i].y + dy);
  });
}
const LADO = { GO: [-1.2, 0.5, 'right'], PR: [-1.2, 0, 'right'], SP: [-1, -1.1, 'right'], RJ: [0.6, 1.4, 'left'], BH: [-1.2, 0, 'right'], MG: [-1.2, -0.4, 'right'], PB: [-1.2, 0.2, 'right'], PE: [-1.2, 0.5, 'right'], AL: [-1.2, 0.3, 'right'], SE: [-1.2, 0.2, 'right'], RN: [-1.2, 0, 'right'], CE: [0, -1.4, 'center'], RR: [-1.2, 0, 'right'], DF: [0.6, -1.2, 'left'] };
new ResizeObserver(pintar).observe(cv); document.fonts?.ready.then(pintar);

const botao = (t, f, forte) => Object.assign(document.createElement('button'), { type: 'button', textContent: t, onclick: f, className: forte ? 'forte' : '' });
const ufs = C.map((c, i) => { const b = botao(c.uf, () => tocar(i)); b.setAttribute('aria-label', c.nome); $('ufs').append(b); return b; });
function linha(nome, km) { const li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('b'); s.textContent = nome; b.textContent = `${num(km)} km`; li.append(s, b); return li; }
const parcial = () => rota.reduce((s, c, i) => s + (i ? D[rota[i - 1]][c] : 0), 0);
function mostrar() {
  ufs.forEach((b, i) => { b.setAttribute('aria-pressed', rota.includes(i)); b.disabled = fase !== 'desenho'; });
  const k = cheia() ? total(D, rota) : parcial(); $('km').textContent = `${num(k)} km`; $('km').hidden = !rota.length;
  if (fase === 'desenho') $('fala').textContent = rota.length ? `${rota.length} de ${N} capitais. Agora em ${C[rota.at(-1)].nome}.` : 'O menor caminho tem 13.792 km. Até onde você chega?';
  pintar();
}
function acoes(...b) { $('acoes').replaceChildren(...b); }
const acima = (k) => Math.round((k / R.otimo - 1) * 100);
function menu() {
  acoes(botao('Completar por mim', () => { rota = rota.length ? vizinho(D, rota) : vizinho(D, [C.findIndex((c) => c.uf === 'SP')]); pronta(true); }, true), botao('Desfazer', () => { rota.pop(); mostrar(); }), botao('Recomeçar', zerar));
}
function zerar() { vez++; rota = []; fase = 'desenho'; melhor = false; $('placar').hidden = true; $('pedido').hidden = false; menu(); mostrar(); }
function tocar(i) {
  if (fase !== 'desenho') return;
  if (rota.at(-1) === i) rota.pop(); else if (!rota.includes(i)) rota.push(i);
  if (cheia()) pronta(false); else mostrar();
}
function pronta(ajuda) {
  fase = 'pronta'; minha = total(D, rota); $('pedido').hidden = true; const a = acima(minha);
  $('fala').textContent = Math.round(minha) === R.otimo ? 'Você achou o menor caminho que existe.' : `${ajuda ? 'Indo sempre à capital mais perto, a viagem ficou' : 'A sua viagem ficou'} ${a < 1 ? 'menos de 1' : a}% acima do menor caminho.`;
  $('placar').replaceChildren(linha(ajuda ? 'Completada pelo mais perto' : 'A sua viagem', minha)); $('placar').hidden = false;
  acoes(botao('Deixar o computador melhorar', melhorar, true), botao('Recomeçar', zerar)); mostrar();
}
async function melhorar() {
  const eu = ++vez; fase = 'melhorando'; acoes(botao('Recomeçar', zerar)); let n = 0;
  for (let r; (r = melhorTroca(D, rota));) { rota = r; n++; $('fala').textContent = `${n} ${n === 1 ? 'troca' : 'trocas'} até agora.`; mostrar(); if (!calmo) await new Promise((ok) => setTimeout(ok, 420)); if (eu !== vez) return; }
  const k = total(D, rota), otimo = Math.round(k) === R.otimo; fase = 'fim'; melhor = otimo;
  $('placar').append(linha(`Depois de ${n} ${n === 1 ? 'troca' : 'trocas'}`, k)); if (!otimo) $('placar').append(linha('Menor possível', R.otimo));
  $('fala').textContent = otimo ? (n ? 'Chegou ao menor caminho que existe.' : 'Não há o que melhorar: este é o menor caminho.') : `Travou ${num(k - R.otimo)} km acima do menor. Nenhuma troca ajuda mais, e só um recomeço diferente resolve.`;
  acoes(...(otimo ? [] : [botao('Ver o menor caminho', () => { rota = [...R.otimo_rota]; melhor = true; $('fala').textContent = 'Este é o menor caminho que existe.'; acoes(botao('Fazer outra viagem', zerar, true)); mostrar(); }, true)]), botao('Fazer outra viagem', zerar, otimo)); mostrar();
}
const perto = (ev) => { const b = cv.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width * LARG - 0.5, y = (ev.clientY - b.top) / b.height * ALT - 0.3; let m = -1, d = 3 ** 2; P.forEach((p, i) => { const q = (p.x - x) ** 2 + (p.y - y) ** 2; if (q < d) { d = q; m = i; } }); return m; };
cv.onclick = (e) => { const i = perto(e); if (i >= 0) tocar(i); };
cv.onpointermove = (e) => { const i = perto(e); if (i !== aceso) { aceso = i; pintar(); } }; cv.onpointerleave = () => { aceso = -1; pintar(); };

$('trava').textContent = `Comecei ${num(R.sorteios)} vezes de uma ordem sorteada e deixei o computador melhorar. Ele chegou ao menor caminho em ${Math.round(R.acertou_otimo * 100)} de cada 100 tentativas. Nas outras, travou um pouco acima.`;
$('medidas').append(linha('Ordem sorteada, em média', R.sorteada), linha('Sempre a mais perto, em média', R.vizinho), linha('Desfazendo nós, em média', R.melhorada), linha('Menor possível', R.otimo));
menu(); mostrar();
