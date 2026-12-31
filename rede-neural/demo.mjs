import { Rede, sorteio, pontos, medir, erro } from './rede.mjs';

const $ = (id) => document.getElementById(id);
const num = (v, d = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = (v) => `${num(v * 100)}%`;
const RITMOS = [0.001, 0.01, 0.1, 0.3, 3, 10, 30];
const GRADE = 56;            // o campo é calculado numa grade e ampliado
const LIMITE = 1500;         // rodadas até parar sozinho

const MISSOES = [
  { nome: 'Uma linha reta', titulo: 'Comece com uma linha reta', texto: 'Esta rede não tem camada escondida e só sabe traçar uma linha. Para dois grupos bem separados, basta. Clique em Treinar.', desenho: 'grupos', camadas: 0, neuronios: 4, ritmo: 3 },
  { nome: 'Fechar um círculo', titulo: 'Uma linha não cerca um círculo', texto: 'A rede agora tem dois neurônios, ou seja, duas linhas. Treine e veja por onde os pontos escapam. Depois passe para três neurônios e treine de novo.', desenho: 'circulo', camadas: 1, neuronios: 2, ritmo: 3 },
  { nome: 'Pressa demais', titulo: 'E se ela aprender rápido demais?', texto: 'A rede é boa para o círculo, mas o ritmo está cem vezes maior do que deveria. Veja a curva de erro saltar. Baixe o ritmo para 0,3 e recomece.', desenho: 'circulo', camadas: 1, neuronios: 4, ritmo: 6 },
  { nome: 'Decorar', titulo: 'Decorar não é aprender', texto: 'São só 40 pontos, e alguns vieram com a cor errada. A rede grande vai fazer ilhas para agradar cada um. Treine até ela parar sozinha e compare o acerto nos pontos vistos com o acerto nos novos. Depois tente com uma camada de dois neurônios.', desenho: 'grupos', camadas: 2, neuronios: 8, ritmo: 3, n: 40, trocados: 0.15, semente: 5 },
  { nome: 'A espiral', titulo: 'O desafio da espiral', texto: 'Aqui uma camada pequena sofre. Com duas camadas de oito neurônios, observe os círculos: os primeiros veem linhas, os seguintes já veem curvas.', desenho: 'espiral', camadas: 2, neuronios: 8, ritmo: 3 },
];

const est = { missao: 0, desenho: 'grupos', camadas: 0, neuronios: 4, ritmo: 3, n: 200, trocados: 0, cor: 1, semente: 1 };
let rede, rnd, vistos = [], novos = [], rodada = 0, historico = [], tocando = false, quadro = 0;

/* ---------- Dados e rede ---------- */
const formato = () => Array(est.camadas).fill(est.neuronios);
function novaRede() {
  parar();
  rnd = sorteio(est.semente * 7919);
  rede = new Rede(formato(), rnd);
  rodada = 0; historico = [];
  anotar(); pintar(); ciclo();
}
function novosPontos() {
  const r = sorteio(est.semente);
  vistos = pontos(est.desenho, est.n, r, est.trocados);
  novos = pontos(est.desenho, 500, sorteio(est.semente + 1000));
}
function anotar() {
  const a = vistos.length ? medir(rede, vistos) : null, b = novos.length ? medir(rede, novos) : null;
  historico.push([a?.erro ?? null, b?.erro ?? null]);
  $('vRodada').textContent = num(rodada);
  $('vTreino').textContent = a ? pct(a.acerto) : '–';
  $('vTeste').textContent = b ? pct(b.acerto) : '–';
  $('rTeste').textContent = b ? 'acerto em 500 pontos novos' : 'sem pontos novos no seu desenho';
}
function treinar(vezes) {
  if (!vistos.length) return parar();
  for (let i = 0; i < vezes; i++) { rede.rodada(vistos, RITMOS[est.ritmo], rnd); rodada++; }
  anotar(); pintar();
}
const andar = () => {
  if (!tocando) return;
  treinar(rodada < 60 ? 1 : vistos.length < 100 ? 6 : 3);
  if (rodada >= LIMITE) { parar(); return ciclo(); }
  quadro = requestAnimationFrame(andar);
};
function parar() { tocando = false; cancelAnimationFrame(quadro); $('tocar').textContent = 'Treinar'; }
function tocar() {
  if (tocando) { parar(); return ciclo(); }
  if (!vistos.length) return;
  if (rodada >= LIMITE) novaRede();
  tocando = true; $('tocar').textContent = 'Pausar'; andar();
}

/* ---------- Desenho ---------- */
const cores = () => {
  const s = getComputedStyle(document.documentElement), hex = (n) => { const v = s.getPropertyValue(n).trim(); return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)); };
  return { c0: hex('--campo-0'), c1: hex('--campo-1'), cm: hex('--campo-m'), tinta: s.getPropertyValue('--ink').trim(), fraco: s.getPropertyValue('--muted').trim(), fio: s.getPropertyValue('--fio').trim() };
};
let cor = cores();
function preparar(tela) {
  const z = Math.min(devicePixelRatio || 1, 2), w = tela.clientWidth, h = tela.clientHeight;
  if (tela.width !== Math.round(w * z) || tela.height !== Math.round(h * z)) { tela.width = Math.round(w * z); tela.height = Math.round(h * z); }
  const c = tela.getContext('2d'); c.setTransform(z, 0, 0, z, 0, 0); c.clearRect(0, 0, w, h);
  return [c, w, h];
}
// p de 0 (preto) a 1 (vermelho), passando pelo claro na dúvida
function tom(p, saida, k) {
  const t = Math.min(1, Math.abs(p - 0.5) * 2.4 + (Math.abs(p - 0.5) < 0.02 ? 0 : 0.15)), alvo = p >= 0.5 ? cor.c1 : cor.c0;
  for (let i = 0; i < 3; i++) saida[k + i] = cor.cm[i] + (alvo[i] - cor.cm[i]) * t;
  saida[k + 3] = 255;
}
const mapa = (w) => { const t = document.createElement('canvas'); t.width = t.height = w; const c = t.getContext('2d'); return { t, c, d: c.createImageData(w, w) }; };
const fundo = mapa(GRADE);
let olhos = [];              // o que cada neurônio enxerga, camada por camada

function pintar() {
  const camadas = rede.tamanhos.slice(1);
  if (olhos.map((o) => o.length).join() !== camadas.join()) olhos = camadas.map((n) => Array.from({ length: n }, () => mapa(GRADE / 2)));
  for (let j = 0; j < GRADE; j++) for (let i = 0; i < GRADE; i++) {
    const v = rede.ativar((i + 0.5) / GRADE * 2 - 1, 1 - (j + 0.5) / GRADE * 2);
    tom(v.at(-1)[0], fundo.d.data, (j * GRADE + i) * 4);
    if (i % 2 || j % 2) continue;
    const k = (j / 2 * GRADE / 2 + i / 2) * 4;
    olhos.forEach((o, c) => o.forEach((m, n) => tom(c === olhos.length - 1 ? v[c + 1][n] : (v[c + 1][n] + 1) / 2, m.d.data, k)));
  }
  fundo.c.putImageData(fundo.d, 0, 0);
  olhos.flat().forEach((m) => m.c.putImageData(m.d, 0, 0));
  pintarCampo(); pintarFio(); pintarCurva();
}
function pintarCampo() {
  const [c, w, h] = preparar($('campo'));
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(fundo.t, 0, 0, w, h);
  const r = Math.max(4, w / 90);
  c.lineWidth = 1.5; c.strokeStyle = '#fffaf0';
  for (const p of vistos) { c.beginPath(); c.arc((p.x + 1) / 2 * w, (1 - p.y) / 2 * h, r, 0, 7); c.fillStyle = p.cor ? '#cf2a15' : '#151515'; c.fill(); c.stroke(); }
}
function pintarFio() {
  const [c, w, h] = preparar($('fio'));
  const t = rede.tamanhos, maior = Math.max(...t), r = Math.min(24, h / maior / 2 - 3), topo = 20;
  const X = (l) => 30 + l * (w - 60) / (t.length - 1), Y = (l, n) => topo + (h - topo) * (n + 0.5) / t[l];
  const teto = Math.max(1, ...rede.pesos.flat(2).map(Math.abs));
  rede.pesos.forEach((m, l) => m.forEach((pesos, n) => pesos.forEach((p, i) => {
    c.beginPath(); c.moveTo(X(l), Y(l, i)); c.bezierCurveTo((X(l) + X(l + 1)) / 2, Y(l, i), (X(l) + X(l + 1)) / 2, Y(l + 1, n), X(l + 1), Y(l + 1, n));
    c.strokeStyle = p > 0 ? '#cf2a15' : cor.tinta; c.globalAlpha = 0.25 + 0.6 * Math.abs(p) / teto; c.lineWidth = 0.5 + 7 * Math.abs(p) / teto; c.stroke();
  })));
  c.globalAlpha = 1; c.textAlign = 'center'; c.font = '600 13px "Inter Tight", sans-serif';
  t.forEach((n, l) => {
    for (let i = 0; i < n; i++) {
      const x = X(l), y = Y(l, i);
      c.beginPath(); c.arc(x, y, l ? r : 15, 0, 7);
      if (l) { c.save(); c.clip(); c.drawImage(olhos[l - 1][i].t, x - r, y - r, r * 2, r * 2); c.restore(); }
      else { c.fillStyle = cor.tinta; c.fill(); }
      c.lineWidth = 1.5; c.strokeStyle = cor.tinta; c.stroke();
      if (!l) { c.fillStyle = `rgb(${cor.cm})`; if (matchMedia('(prefers-color-scheme: dark)').matches) c.fillStyle = '#161513'; c.fillText(i ? 'y' : 'x', x, y + 4); }
    }
  });
  c.fillStyle = cor.fraco; c.font = '500 13px "Inter Tight", sans-serif';
  c.textAlign = 'left'; c.fillText('posição', 0, 12); c.textAlign = 'right'; c.fillText('palpite', w, 12);
}
function pintarCurva() {
  const [c, w, h] = preparar($('curva'));
  const todos = historico.flat().filter((v) => v != null), teto = Math.max(0.8, ...todos.slice(0, 2), Math.min(4, Math.max(...todos.slice(-400), 0)));
  c.strokeStyle = cor.fio; c.lineWidth = 1; c.beginPath(); c.moveTo(0, h - 1); c.lineTo(w, h - 1); c.stroke();
  const n = Math.max(80, historico.length);
  [[1, cor.fraco, 'novos'], [0, '#cf2a15', 'vistos']].forEach(([k, tinta]) => {
    c.beginPath(); let abre = true;
    historico.forEach((v, i) => { if (v[k] == null) return; const x = i / (n - 1) * w, y = h - 2 - Math.min(1, v[k] / teto) * (h - 22); if (abre) c.moveTo(x, y); else c.lineTo(x, y); abre = false; });
    c.strokeStyle = tinta; c.lineWidth = 2; c.stroke();
  });
  c.font = '500 13px "Inter Tight", sans-serif'; c.textAlign = 'left'; c.fillStyle = cor.fraco; c.fillText('Erro', 0, 12);
  c.textAlign = 'right'; c.fillText('nos novos', w, 12); c.fillStyle = '#cf2a15'; c.fillText('nos vistos', w - 74, 12);
}

/* ---------- Um ajuste, visto de perto ---------- */
let vez = 0;
function ciclo() {
  const alvo = $('ciclo'), por = (k, v) => { alvo.querySelector(`[data-c="${k}"]`).textContent = v; };
  if (!vistos.length) { for (const k of ['palpite', 'erro', 'culpa', 'depois']) por(k, '–'); por('palpiteT', 'Acrescente pontos ao campo para começar.'); for (const k of ['erroT', 'culpaT', 'depoisT']) por(k, ''); return; }
  const p = [...vistos].sort((a, b) => erro(rede.prever(b.x, b.y), b.cor) - erro(rede.prever(a.x, a.y), a.cor))[vez % vistos.length], antes = rede.prever(p.x, p.y);
  const copia = Object.assign(Object.create(Rede.prototype), structuredClone({ tamanhos: rede.tamanhos, pesos: rede.pesos, vieses: rede.vieses }));
  copia.ajustar([p], RITMOS[est.ritmo]);
  let maior = [0, 0, 0], quanto = -1;
  rede.pesos.forEach((m, a) => m.forEach((w, b) => w.forEach((v, i) => { const d = Math.abs(copia.pesos[a][b][i] - v); if (d > quanto) { quanto = d; maior = [a, b, i]; } })));
  const [a, b, i] = maior, w0 = rede.pesos[a][b][i], w1 = copia.pesos[a][b][i], depois = copia.prever(p.x, p.y), e = erro(antes, p.cor);
  const total = rede.pesos.flat(2).length + rede.vieses.flat().length;
  por('palpite', pct(antes)); por('palpiteT', `É a chance que a rede dá de o ponto ser vermelho. Ele é ${p.cor ? 'vermelho' : 'preto'}.`);
  por('erro', num(e, 2)); por('erroT', e < 0.1 ? 'Quase nada: ela acertou com confiança.' : (antes >= 0.5) === (p.cor === 1) ? 'Acertou, mas sem muita certeza. Ainda há o que corrigir.' : 'Errou. Quanto mais certa ela estava do erro, maior este número.');
  por('culpa', num(quanto, quanto < 0.01 ? 4 : 2)); por('culpaT', `De trás para a frente, a rede calcula quanto cada um dos ${total} números contribuiu. Este é o que mais vai mudar: de ${num(w0, 3)} para ${num(w1, 3)}.`);
  por('depois', pct(depois)); por('depoisT', Math.abs(depois - antes) < 0.005 ? 'O palpite quase não mudou, porque havia pouco a corrigir ou o ritmo é baixo.' : `É o novo palpite para o mesmo ponto. ${(depois > antes) === (p.cor === 1) ? 'Andou na direção certa.' : 'O passo foi tão grande que piorou.'}`);
}

/* ---------- Controles ---------- */
function mostrar() {
  document.querySelectorAll('#missoes button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === est.missao)));
  document.querySelectorAll('#desenhos button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === est.desenho)));
  document.querySelectorAll('#camadas button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.v === est.camadas)));
  $('neuronios').value = est.neuronios; $('neuronios').disabled = !est.camadas; $('oNeuronios').textContent = est.camadas ? est.neuronios : 'sem camada';
  $('ritmo').value = est.ritmo; $('oRitmo').textContent = num(RITMOS[est.ritmo], RITMOS[est.ritmo] >= 1 ? 0 : RITMOS[est.ritmo] === 0.001 ? 3 : RITMOS[est.ritmo] === 0.01 ? 2 : 1);
}
function missao(i) {
  const m = MISSOES[i];
  Object.assign(est, { missao: i, desenho: m.desenho, camadas: m.camadas, neuronios: m.neuronios, ritmo: m.ritmo, n: m.n || 200, trocados: m.trocados || 0, semente: m.semente || i + 1 });
  $('mTitulo').textContent = m.titulo; $('mTexto').textContent = m.texto;
  novosPontos(); mostrar(); novaRede();
}
MISSOES.forEach((m, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = m.nome; b.addEventListener('click', () => missao(i)); $('missoes').append(b); });
$('tocar').addEventListener('click', tocar);
$('umPasso').addEventListener('click', () => { parar(); treinar(1); ciclo(); });
$('zerar').addEventListener('click', () => { est.semente++; novaRede(); });
$('outro').addEventListener('click', () => { parar(); vez++; ciclo(); });
$('desenhos').addEventListener('click', (e) => { const v = e.target.dataset?.v; if (!v) return; Object.assign(est, { desenho: v, n: 200, trocados: 0 }); novosPontos(); mostrar(); novaRede(); });
$('camadas').addEventListener('click', (e) => { const v = e.target.dataset?.v; if (v == null) return; est.camadas = +v; mostrar(); novaRede(); });
$('neuronios').addEventListener('input', (e) => { est.neuronios = +e.target.value; mostrar(); novaRede(); });
$('ritmo').addEventListener('input', (e) => { est.ritmo = +e.target.value; mostrar(); if (!tocando) ciclo(); });
document.querySelectorAll('[data-cor]').forEach((b) => b.addEventListener('click', () => { est.cor = +b.dataset.cor; document.querySelectorAll('[data-cor]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));
$('limpar').addEventListener('click', () => { vistos = []; novos = []; est.desenho = 'meu'; mostrar(); novaRede(); });
$('campo').addEventListener('click', (e) => {
  const r = $('campo').getBoundingClientRect();
  vistos.push({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2, cor: est.cor });
  if (!tocando) { pintarCampo(); ciclo(); }
});

/* ---------- Medidas ---------- */
fetch('resultados.json').then((r) => r.json()).then((d) => {
  const barras = (id, linhas) => { $(id).replaceChildren(...linhas.map(([nome, v, ok]) => { const l = document.createElement('div'), n = document.createElement('span'), t = document.createElement('span'), i = document.createElement('i'), b = document.createElement('b'); if (ok) l.className = 'ok'; n.textContent = nome; i.style.width = pct(v).replace(',', '.'); b.textContent = pct(v); t.append(i); l.append(n, t, b); return l; })); };
  barras('gNeuronios', d.neuronios.map((x) => [x.neuronios ? `${x.neuronios} neurônio${x.neuronios > 1 ? 's' : ''}` : 'nenhum', x.teste, x.neuronios === 3]));
  const melhor = Math.max(...d.ritmo.map((x) => x.teste));
  barras('gRitmo', d.ritmo.map((x) => [String(x.ritmo).replace('.', ','), x.teste, x.teste === melhor]));
  const [p, g] = d.decorar;
  barras('gDecorar', [['menor, vistos', p.treino], ['maior, vistos', g.treino], ['menor, novos', p.teste, true], ['maior, novos', g.teste]]);
}).catch(() => { $('medidas').hidden = true; });

new ResizeObserver(() => { if (rede) { pintarCampo(); pintarFio(); pintarCurva(); } }).observe($('campo'));
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { cor = cores(); pintar(); });
document.fonts?.ready.then(() => rede && pintarFio());
missao(0);
