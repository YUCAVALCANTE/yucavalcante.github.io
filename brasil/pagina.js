// Cinco rodadas sobre o mesmo mapa de círculos. Cada uma pede um gesto diferente.
const D = await (await fetch('dados.json')).json();
const $ = (id) => document.getElementById(id), E = D.estados, TAU = Math.PI * 2;
const cv = $('mapa'), ctx = cv.getContext('2d'), parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const REG = ['Norte', 'Nordeste', 'Sudeste', 'Sul', 'Centro-Oeste'];
const FAIXAS = ['0 a 9', '10 a 19', '20 a 29', '30 a 39', '40 a 49', '50 a 59', '60 a 69', '70 a 79', '80 ou mais'];
const soma = (a) => a.reduce((x, y) => x + y, 0);
const num = (n, c = 0) => n.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });

// Reparte 100 círculos sem perder nenhum no arredondamento
function cem(v) {
  const t = soma(v), x = v.map((n) => n / t * 100), r = x.map(Math.floor);
  x.map((n, i) => [n - r[i], i]).sort((a, b) => b[0] - a[0]).slice(0, 100 - soma(r)).forEach(([, i]) => r[i]++);
  return r;
}
const porRegiao = (k) => REG.map((_, r) => soma(E.filter((e) => e.regiao === r).map((e) => e[k])));
const REAL = cem(porRegiao('populacao')), I70 = cem(D.idade[1970]), I22 = cem(D.idade[2022]);

// Mapa: um círculo por célula, com a letra do estado a que pertence
const LARG = 48, ALT = D.mapa.length;
const pontos = [];
D.mapa.forEach((l, y) => [...l].forEach((c, x) => { if (c !== '.') { const uf = c.charCodeAt(0) - 65; pontos.push({ x: x + 0.5 + (y % 2 ? 0.25 : -0.25), y: y + 0.5, uf, r: E[uf].regiao }); } }));

let cor = {};
function cores() { const s = getComputedStyle(document.documentElement); for (const k of ['bg', 'panel', 'ink', 'muted', 'fio', 'red', 'red-deep', 'claro']) cor[k] = s.getPropertyValue(`--${k}`).trim(); }
cores(); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { cores(); pedir(); });

const bola = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); };
function texto(c, s, x, y, px, f, peso = 600, alinha = 'center') { c.font = `${peso} ${px}px "Inter Tight", Helvetica, Arial, sans-serif`; c.textAlign = alinha; c.textBaseline = 'middle'; c.fillStyle = f; c.fillText(s, x, y); }

let cena = null, quadro = 0, esc = 1;
function medir() {
  const w = cv.clientWidth; if (!w) return;
  const d = Math.min(devicePixelRatio || 1, 2), h = Math.round(w * (cena?.alt ?? ALT) / LARG);
  if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  esc = cv.width / LARG;
}
// A cena devolve true enquanto ainda houver movimento
function pintar(t) { quadro = 0; if (!cena) return; medir(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); if (!cena.alt) ctx.scale(esc, esc); if (cena.pinta(t)) pedir(); }
function pedir() { if (!quadro) quadro = requestAnimationFrame(pintar); }
new ResizeObserver(pedir).observe($('palco'));
document.fonts?.ready.then(pedir);
const suave = (p) => (p >= 1 ? 1 : p <= 0 ? 0 : 1 - (1 - p) ** 3);

function fundo(cores) { for (const p of pontos) bola(ctx, p.x, p.y, 0.36, cores(p)); }
function lugar(ev) { const b = cv.getBoundingClientRect(); return [(ev.clientX - b.left) / b.width * LARG, (ev.clientY - b.top) / b.height * ALT]; }
function perto(x, y, raio = 2.2) { let m = null, d = raio * raio; for (const p of pontos) { const q = (p.x - x) ** 2 + (p.y - y) ** 2; if (q < d) { d = q; m = p; } } return m; }

// Peças da interface
function el(tag, props = {}, ...filhos) { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; }
const botao = (t, f, classe = '') => el('button', { type: 'button', textContent: t, onclick: f, className: classe });
const p = (t) => el('p', { textContent: t });
const notas = [], guardado = {};
let atual = 0;
const limpar = [];
function abrir(i) {
  limpar.splice(0).forEach((f) => f());
  atual = i; cv.onpointerdown = null; cv.className = ''; cv.hidden = false; $('idades').hidden = true; $('palco').className = 'palco';
  for (const k of ['painel', 'resposta', 'acoes', 'idades']) $(k).replaceChildren();
  $('trilha').replaceChildren(...RODADAS.map((_, k) => el('li', { className: k < i ? 'feita' : k === i ? 'atual' : '' })));
  RODADAS[i](); pedir();
}
function rodada(titulo, pedido) { $('titulo').textContent = titulo; $('pedido').textContent = pedido; }
function seguir(i, nota) {
  notas[i] = Math.round(Math.max(0, Math.min(100, nota)));
  const b = botao(i === 4 ? 'Ver o meu retrato' : 'Próxima rodada', () => { abrir(i + 1); $('titulo').focus({ preventScroll: true }); const y = $('jogo').getBoundingClientRect().top; if (y < 0) $('jogo').scrollIntoView(); }, 'forte');
  $('acoes').replaceChildren(b);
}
function mostrar(n, ...ps) { $('resposta').replaceChildren(el('p', { className: 'numero', textContent: n }), ...ps.map(p)); if (innerWidth <= 860) $('resposta').scrollIntoView({ block: 'nearest' }); }

// 1. Espalhar 100 pessoas
function espalhar() {
  rodada('Espalhe 100 brasileiros', 'O país inteiro virou 100 pessoas. Segure o dedo ou o mouse sobre uma região e elas caem ali.');
  const gente = []; let revelado = 0, aceso = -1;
  const livre = (r, x, y) => {
    const ok = pontos.filter((q) => q.r === r && !gente.some((g) => g.p === q));
    if (x == null) return ok[Math.floor(Math.random() * ok.length)];
    return ok.sort((a, b) => (a.x - x) ** 2 + (a.y - y) ** 2 - (b.x - x) ** 2 - (b.y - y) ** 2)[Math.floor(Math.random() * Math.min(6, ok.length))];
  };
  const conta = (r) => gente.filter((g) => g.p.r === r).length;
  const nums = [], linhas = el('div', { className: 'regioes' });
  const resta = el('p', { className: 'numero' }), resto = el('p', { className: 'nota' });
  function por(r, x, y) { if (gente.length >= 100 || revelado) return; const q = livre(r, x, y); if (q) gente.push({ p: q, de: { x: q.x, y: q.y - 7 }, t: performance.now(), dur: 380 }); estado(); }
  function tirar(r) { const i = gente.findLastIndex((g) => g.p.r === r); if (i >= 0) gente.splice(i, 1); estado(); }
  REG.forEach((n, r) => {
    nums[r] = el('b'); const m = botao('−', () => tirar(r)), a = botao('+', () => por(r));
    m.setAttribute('aria-label', `Tirar uma pessoa: ${n}`); a.setAttribute('aria-label', `Pôr uma pessoa: ${n}`);
    const l = el('div', { onpointerenter: () => { aceso = r; pedir(); }, onpointerleave: () => { aceso = -1; pedir(); } }, el('span', { textContent: n }), m, nums[r], a); linhas.append(l);
  });
  const ok = botao('Ver onde moram de verdade', conferir, 'forte');
  $('painel').append(resta, resto, linhas); $('acoes').append(ok, botao('Recomeçar', () => { gente.length = 0; estado(); }));
  function estado() { REG.forEach((_, r) => { nums[r].textContent = conta(r); }); resta.textContent = 100 - gente.length; resto.textContent = gente.length < 100 ? 'pessoas ainda sem lugar' : 'Todo mundo tem um lugar. Quer mudar alguém?'; ok.disabled = gente.length < 100; pedir(); }
  let relogio = 0; const solta = () => { clearInterval(relogio); relogio = 0; };
  let mx, my; const cai = () => { const q = perto(mx, my); if (q) por(q.r, mx, my); };
  cv.className = 'toca'; cv.oncontextmenu = (e) => e.preventDefault();
  cv.onpointerdown = (e) => { [mx, my] = lugar(e); cai(); solta(); relogio = setInterval(cai, 75); };
  cv.onpointermove = (e) => { [mx, my] = lugar(e); const q = perto(mx, my), n = q ? q.r : -1; if (n !== aceso) { aceso = n; pedir(); } };
  cv.onpointerleave = () => { aceso = -1; solta(); pedir(); };
  addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  limpar.push(() => { solta(); removeEventListener('pointerup', solta); removeEventListener('pointercancel', solta); cv.onpointermove = cv.onpointerleave = cv.oncontextmenu = null; });
  cena = { pinta(t) {
    let mexe = false;
    fundo((q) => (q.r === aceso && !revelado ? cor.muted : cor.fio));
    for (const g of gente) {
      const k = parado ? 1 : suave((t - g.t) / g.dur); if (k < 1) mexe = true;
      bola(ctx, g.de.x + (g.p.x - g.de.x) * k, g.de.y + (g.p.y - g.de.y) * k, 0.62, g.mudou ? cor.ink : cor.red);
    }
    ctx.lineJoin = 'round';
    REG.forEach((n, r) => { const c = [[13, 11], [38.5, 14.5], [36.5, 27], [27, 38], [23, 21]][r], s = revelado ? `${n} ${REAL[r]}` : n; ctx.font = '600 1.5px "Inter Tight", Helvetica, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 0.7; ctx.strokeStyle = cor.panel; ctx.strokeText(s, ...c); texto(ctx, s, ...c, 1.5, cor.ink); });
    if (!revelado) texto(ctx, gente.length < 100 ? `Faltam ${100 - gente.length}` : 'Todos no mapa', 1, 43.5, 2, cor.red, 700, 'left');
    return mexe;
  } };
  function conferir() {
    if (gente.length < 100) return;
    solta(); cv.onpointerdown = null; cv.className = ''; const meu = REG.map((_, r) => conta(r)); guardado.regioes = meu; revelado = 1; pedir();
    let n = 0; const agora = performance.now();
    REG.forEach((_, r) => { for (let q = conta(r) - REAL[r]; q > 0; q--) {
      const alvo = REG.findIndex((_, s) => conta(s) < REAL[s]), g = gente.findLast((g) => g.p.r === r), novo = livre(alvo);
      g.de = { x: g.p.x, y: g.p.y }; g.p = novo; g.mudou = true; g.t = agora + n * 25; g.dur = 900; n++;
    } });
    $('painel').replaceChildren(); $('pedido').textContent = '';
    mostrar(n === 0 ? 'Nenhuma' : n, n === 0 ? 'pessoa precisou se mudar. Você acertou o mapa inteiro.' : `${n === 1 ? 'pessoa precisou' : 'pessoas precisaram'} mudar de região. São os círculos que trocaram de cor.`, `Você pôs ${meu[0]} no Norte. São ${REAL[0]}, em quase metade do território do país. No Sudeste moram ${REAL[2]}.`);
    seguir(0, 100 - 2 * n);
  }
  estado();
}

// 2. Juntar metade do dinheiro
function juntar() {
  rodada('Junte metade do dinheiro', 'Escolha o menor número de estados que, somados, produzem metade da riqueza do país.');
  const sel = new Set(), tot = soma(E.map((e) => e.pib)); let fim = false, t0 = 0;
  const bs = E.map((e, i) => { const b = botao(e.uf, () => troca(i)); b.setAttribute('aria-label', e.nome); return b; });
  const cont = p(''), ok = botao('Conferir', conferir, 'forte');
  $('painel').append(el('div', { className: 'ufs' }, ...E.map((e, i) => [e.uf, i]).sort().map(([, i]) => bs[i])), cont); $('acoes').append(ok);
  function troca(i) { if (fim) return; sel.has(i) ? sel.delete(i) : sel.add(i); estado(); }
  function estado() { bs.forEach((b, i) => b.setAttribute('aria-pressed', sel.has(i))); cont.textContent = sel.size ? `${sel.size} ${sel.size === 1 ? 'estado escolhido' : 'estados escolhidos'}` : 'Toque no mapa ou nas siglas.'; ok.disabled = !sel.size; pedir(); }
  cv.className = 'toca'; cv.onpointerup = (e) => { const q = perto(...lugar(e), 1.6); if (q) troca(q.uf); };
  limpar.push(() => { cv.onpointerup = null; });
  const alvo = bolhas('pib');
  cena = { pinta(t) {
    const k = !fim ? 0 : parado ? 1 : suave((t - t0) / 1100);
    fundo((q) => (sel.has(q.uf) && !fim ? cor.red : cor.fio));
    if (fim) desenhaBolhas(E.map((e, i) => ({ x: e.centro[0], y: e.centro[1], r: 0.4 })), alvo, k, (i) => (sel.has(i) ? cor.red : cor.muted));
    return fim && k < 1;
  } };
  function conferir() {
    if (!sel.size) return;
    fim = true; t0 = performance.now(); cv.className = ''; pedir();
    const s = soma([...sel].map((i) => E[i].pib)) / tot * 100, n = sel.size;
    $('painel').replaceChildren(); $('pedido').textContent = '';
    mostrar(`${num(s, 1)}%`, `do PIB está ${n === 1 ? 'no estado que você escolheu' : `nos ${n} estados que você escolheu`}.${s >= 50 && n === 3 ? ' É o mínimo possível.' : ''}`, 'Bastam três: São Paulo, Rio de Janeiro e Minas Gerais somam 51,1%. Só São Paulo faz 31,5%, mais que Norte, Nordeste e Centro-Oeste juntos.');
    seguir(1, s >= 50 ? 100 - 12 * (n - 3) : s * 1.4);
  }
  estado();
}

// Estados como círculos que se empurram até caber
function bolhas(k) {
  const t = soma(E.map((e) => e[k])), b = E.map((e) => ({ x: e.centro[0], y: e.centro[1], cx: e.centro[0], cy: e.centro[1], r: Math.max(0.18, Math.sqrt(e[k] / t) * 13.5) }));
  for (let v = 0; v < 400; v++) {
    for (const a of b) { a.x += (a.cx - a.x) * 0.02; a.y += (a.cy - a.y) * 0.02; }
    for (let i = 0; i < 27; i++) for (let j = i + 1; j < 27; j++) { const a = b[i], c = b[j], dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 0.01, f = a.r + c.r + 0.25 - d; if (f > 0) { const m = c.r * c.r / (a.r * a.r + c.r * c.r); a.x -= dx / d * f * m; a.y -= dy / d * f * m; c.x += dx / d * f * (1 - m); c.y += dy / d * f * (1 - m); } }
    for (const a of b) { a.x = Math.max(a.r, Math.min(LARG - a.r, a.x)); a.y = Math.max(a.r, Math.min(ALT - a.r, a.y)); }
  }
  return b;
}
function desenhaBolhas(de, para, k, cor2) {
  para.forEach((b, i) => { const a = de[i], x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k, r = a.r + (b.r - a.r) * k; bola(ctx, x, y, r, cor2(i)); if (r > 1.25) texto(ctx, E[i].uf, x, y + 0.05, Math.min(2.2, r * 0.8), cor2(i) === cor.muted ? cor.panel : cor.claro); });
}

// 3. Adivinhar o que o mapa mede
const ENIGMAS = [
  { k: 'boi', certa: 'Bois', op: ['Habitantes', 'Dinheiro', 'Bois', 'Pés de café'], fim: 'Mato Grosso tem o maior rebanho: 31,6 milhões, mais de 8 cabeças para cada habitante. No Brasil inteiro há mais boi do que gente.' },
  { k: 'indigenas', certa: 'Pessoas indígenas', op: ['Açaí colhido', 'Pessoas indígenas', 'Tamanho do território', 'Bois'], fim: 'Amazonas e Bahia reúnem 43% do 1,7 milhão de indígenas do país. A Bahia tem mais que o dobro de Roraima.' },
  { k: 'cafe', certa: 'Café colhido', op: ['Dinheiro', 'Habitantes', 'Pessoas indígenas', 'Café colhido'], fim: 'De cada quatro quilos de café, três vêm de Minas Gerais ou do Espírito Santo.' },
];
function adivinhar() {
  let q = 0, acertos = 0, t0 = performance.now(), de = E.map((e) => ({ x: e.centro[0], y: e.centro[1], r: 0.8 })), para;
  function passo() {
    const g = ENIGMAS[q]; para = bolhas(g.k); t0 = performance.now();
    rodada('O que este mapa mede?', `Cada estado cresceu ou encolheu conforme o que tem. Mapa ${q + 1} de 3.`);
    const bs = g.op.map((o) => botao(o, () => {
      const certo = o === g.certa; if (certo) acertos++;
      bs.forEach((b) => { b.disabled = true; if (b.textContent === g.certa) b.classList.add('certa'); else if (b.textContent === o) b.classList.add('errada'); });
      $('resposta').replaceChildren(el('h3', { textContent: certo ? 'Isso mesmo.' : `Era: ${g.certa.toLowerCase()}.` }), p(g.fim));
      if (q < 2) { const b = botao('Próximo mapa', () => { de = para; q++; $('resposta').replaceChildren(); $('acoes').replaceChildren(); passo(); $('titulo').focus({ preventScroll: true }); }, 'forte'); $('acoes').replaceChildren(b); b.focus({ preventScroll: true }); }
      else { seguir(2, acertos / 3 * 100); guardado.mapas = acertos; }
    }));
    $('painel').replaceChildren(el('div', { className: 'opcoes' }, ...bs)); pedir();
  }
  cena = { pinta(t) { const k = parado ? 1 : suave((t - t0) / 1200); fundo(() => cor.fio); desenhaBolhas(de, para, k, () => cor.red); return k < 1; } };
  passo();
}

// 4. Puxar as idades: a soma é sempre 100, então as outras faixas cedem
function puxar() {
  rodada('Envelheça o país', 'Esta é a idade de cada 100 brasileiros em 1970. Puxe as faixas até chegar em 2022. São sempre 100 pessoas: quando uma faixa cresce, as outras cedem.');
  cena = null; cv.hidden = true; const box = $('idades'); box.hidden = false; box.className = '';
  let v = [...I70]; const L = 32, ent = [], bar = [], n = [], tri = [];
  FAIXAS.forEach((f, i) => {
    ent[i] = el('input', { type: 'range', min: 0, max: L, step: 1, oninput: () => {
      const novo = +ent[i].value, resto = soma(v) - v[i], k = resto > 0 ? (100 - novo) / resto : 0;
      v = v.map((x, j) => (j === i ? novo : resto > 0 ? x * k : (100 - novo) / 8)); estado();
    } });
    ent[i].setAttribute('aria-label', `De cada 100 pessoas, quantas têm ${f} anos`);
    bar[i] = el('i'); n[i] = el('b'); tri[i] = el('div', { className: 'trilho' }, bar[i], ent[i]);
    box.prepend(el('div', { className: 'faixa' }, el('span', { textContent: f }), tri[i], n[i]));
  });
  const medida = () => tri.forEach((t) => t.style.setProperty('--t', `${t.clientWidth / L}px`));
  const ob = new ResizeObserver(medida); ob.observe(box); limpar.push(() => ob.disconnect());
  function estado() { const r = cem(v); r.forEach((x, i) => { ent[i].value = x; bar[i].style.width = `${Math.min(x, L) / L * 100}%`; tri[i].style.setProperty('--x', `${Math.min(x, L) / L * 100}%`); n[i].textContent = x; }); }
  $('acoes').append(botao('Comparar com 2022', () => {
    const meu = cem(v), d = soma(meu.map((x, i) => Math.abs(x - I22[i]))) / 2, base = soma(I70.map((x, i) => Math.abs(x - I22[i]))) / 2; guardado.idades = meu;
    ent.forEach((e) => { e.disabled = true; }); box.className = 'pronto';
    tri.forEach((t, i) => { const r = el('i', { className: 'real' }); r.style.width = `${I22[i] / L * 100}%`; t.append(r); n[i].textContent = I22[i]; });
    $('pedido').textContent = '';
    mostrar(d, `${d === 1 ? 'pessoa ficou' : 'pessoas ficaram'} na faixa errada. O contorno mostra o Brasil de 2022, e os cheios são a sua resposta.`, `Em 1970, ${I70[0] + I70[1]} de cada 100 brasileiros tinham menos de 20 anos. Em 2022, eram ${I22[0] + I22[1]}. Quem tem 60 ou mais passou de ${soma(I70.slice(6))} para ${soma(I22.slice(6))}.`);
    seguir(3, 100 * (1 - d / base));
  }, 'forte'), botao('Voltar a 1970', () => { v = [...I70]; if (!ent[0].disabled) estado(); }));
  estado(); medida();
}

// 5. Ouvir a inflação e achar o Plano Real
const IP = D.inflacao.valores, ANO0 = D.inflacao.inicio, ANO = 330;
const alturaIP = (x) => (Math.log(x) - Math.log(1.65)) / (Math.log(2477.15) - Math.log(1.65));
function ouvir() {
  rodada('Ouça a inflação', 'Cada ano vira um som, de 1980 a 2025: quanto mais agudo, mais os preços subiram. Aperte o botão quando achar que chegou o Plano Real.');
  let som = null, t0 = 0, toca = false, palpite = null, fim = false; const N = IP.length;
  const tocar = botao('Tocar', comecar, 'forte'), agora = botao('É agora!', () => { if (!toca || palpite != null) return; palpite = Math.min(N - 1, Math.floor((performance.now() - t0) / ANO)); agora.disabled = true; aviso.textContent = 'Marcado. Escute até o fim.'; }, 'forte');
  const aviso = el('p', { className: 'nota', textContent: 'Dura 15 segundos. Sem som também dá: os círculos crescem junto.' });
  $('painel').append(aviso); $('acoes').append(tocar);
  function calar() { toca = false; if (som) { som.close().catch(() => {}); som = null; } }
  limpar.push(calar);
  function comecar() {
    calar(); palpite = null; toca = true; agora.disabled = false; $('acoes').replaceChildren(agora); agora.focus({ preventScroll: true }); aviso.textContent = 'Tocando…';
    try {
      som = new (window.AudioContext || window.webkitAudioContext)(); som.resume();
      const o = som.createOscillator(), o2 = som.createOscillator(), g = som.createGain(), s = som.currentTime + 0.03; o.type = 'triangle'; o2.type = 'sine';
      g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.16, s + 0.05); g.gain.setValueAtTime(0.16, s + N * ANO / 1000 - 0.1); g.gain.linearRampToValueAtTime(0, s + N * ANO / 1000);
      IP.forEach((x, i) => { const f = 130 * 2 ** (alturaIP(x) * 3), t = s + i * ANO / 1000; o.frequency.setTargetAtTime(f, t, 0.03); o2.frequency.setTargetAtTime(f * 1.5, t, 0.03); });
      o.connect(g); o2.connect(g); g.connect(som.destination); o.start(s); o2.start(s); o.stop(s + N * ANO / 1000 + 0.1); o2.stop(s + N * ANO / 1000 + 0.1);
    } catch { som = null; }
    t0 = performance.now(); pedir();
  }
  function acabou() {
    calar();
    if (palpite == null) { aviso.textContent = 'Acabou e você não marcou. Quer ouvir de novo?'; tocar.textContent = 'Tocar de novo'; $('acoes').replaceChildren(tocar); return; }
    fim = true; const ano = ANO0 + palpite, d = palpite === 15 ? 0 : Math.abs(ano - 1994); guardado.ano = ano; $('painel').replaceChildren(); $('pedido').textContent = '';
    mostrar(ano, d === 0 ? `${palpite === 14 ? 'Na mosca.' : 'Bem na virada.'} O real começou a circular em julho de 1994.` : `foi o seu palpite. O real começou a circular em julho de 1994, ${d === 1 ? 'um ano' : `${d} anos`} ${ano > 1994 ? 'antes' : 'depois'}.`, 'Em 1993, os preços subiram 2.477%: o que custava 100 no começo do ano terminou o ano perto de 2.600. Em 1995, a alta foi de 22%, e em 2025, de 4,3%.');
    seguir(4, 100 - 12 * d);
  }
  cena = { pinta(t) {
    if (fim) {
      texto(ctx, 'Inflação de cada ano', 1, 6, 1.7, cor.ink, 700, 'left');
      IP.forEach((x, i) => { const px = 1.6 + i * (LARG - 3.2) / (N - 1), h = alturaIP(x), y = 38 - h * 26, q = i === 14 ? cor.red : i === palpite ? cor.ink : cor.muted; bola(ctx, px, y, 0.35 + h * 0.75, q); });
      const marca = (i, s, y, f, lado) => { const px = 1.6 + i * (LARG - 3.2) / (N - 1); ctx.fillStyle = f; ctx.fillRect(px - 0.06, 38 - alturaIP(IP[i]) * 26 + 1.4, 0.12, y - 1.2 - (38 - alturaIP(IP[i]) * 26 + 1.4)); const dir = px > LARG - 10 ? 'right' : lado; texto(ctx, s, px + (dir === 'left' ? 0.4 : -0.4), y - 1.6, 1.5, f, 600, dir); };
      marca(14, 'Real, 1994', 43.5, cor.red, palpite > 14 ? 'right' : 'left'); if (palpite !== 14) marca(palpite, `Você, ${ANO0 + palpite}`, 43.5, cor.ink, palpite < 9 ? 'left' : palpite < 14 ? 'right' : 'left');
      texto(ctx, '1980', 0.6, 45.3, 1.3, cor.muted, 500, 'left'); texto(ctx, '2025', LARG - 0.6, 45.3, 1.3, cor.muted, 500, 'right');
      texto(ctx, '2.477%', 17, 10.6, 1.4, cor.muted, 600, 'left'); return false;
    }
    let h = 0.12;
    if (toca) { const a = (t - t0) / ANO; if (a >= N) { acabou(); return true; } const i = Math.max(0, Math.floor(a)), k = Math.min(1, (a - i) * 3); h = alturaIP(IP[Math.max(0, i - 1)]) * (1 - k) + alturaIP(IP[i]) * k; }
    const tr = parado || !toca ? 0 : h * h * 0.55;
    for (const q of pontos) bola(ctx, q.x + (Math.random() - 0.5) * tr, q.y + (Math.random() - 0.5) * tr, 0.16 + h * 0.36, toca ? cor.red : cor.fio);
    return toca;
  } };
}

// Final: o Brasil imaginado ao lado do real, numa imagem que dá para guardar
function retrato() {
  const media = Math.round(soma(notas) / 5), ordem = (r) => { const q = pontos.filter((z) => z.r === r); let s = 7 + r; return q.map((z) => { s = (s * 16807) % 2147483647; return [s, z]; }).sort((a, b) => a[0] - b[0]).map((z) => z[1]); }, listas = REG.map((_, r) => ordem(r));
  rodada('O Brasil que você imagina', media >= 80 ? 'Você conhece bem o país. Os dois retratos quase se confundem.' : media >= 55 ? 'Você tem uma boa ideia do país, com algumas surpresas no caminho.' : 'O seu Brasil é bem diferente do real, e é aí que os dados ajudam.');
  $('palco').className = 'palco retrato'; cv.setAttribute('aria-label', 'O Brasil que você imaginou ao lado do Brasil real');
  $('painel').append(el('p', { className: 'numero', textContent: `${media} de 100` }), el('ul', { className: 'placar' }, ...['Onde moram as pessoas', 'Onde está o dinheiro', 'O que o mapa mede', 'A idade do país', 'O som da inflação'].map((s, i) => el('li', {}, el('span', { textContent: s }), el('b', { textContent: notas[i] })))));
  const ALTO = 60, W = 1080, H = W * ALTO / LARG;
  function quadroFinal(c, w) {
    c.save(); c.scale(w / W, w / W); c.fillStyle = cor.panel; c.fillRect(0, 0, W, H);
    texto(c, 'O Brasil que eu imagino', 40, 70, 54, cor.ink, 700, 'left'); texto(c, `${media}/100`, W - 40, 70, 54, cor.red, 700, 'right');
    [[guardado.regioes, guardado.idades, 40, 'O meu'], [REAL, I22, 560, 'O de verdade']].forEach(([reg, ida, x0, nome], lado) => {
      const u = 480 / LARG, f = lado ? cor.ink : cor.red;
      texto(c, nome, x0, 160, 34, f, 700, 'left');
      for (const q of pontos) bola(c, x0 + q.x * u, 195 + q.y * u, 3.4, cor.fio);
      reg.forEach((n, r) => { for (let i = 0; i < n; i++) { const q = listas[r][i % listas[r].length]; bola(c, x0 + q.x * u, 195 + q.y * u, 6.6, f); } });
      ida.forEach((n, i) => { const y = 1160 - i * 52; texto(c, FAIXAS[i].replace(' ou mais', '+'), x0, y, 22, cor.muted, 600, 'left'); for (let k = 0; k < n; k++) bola(c, x0 + 102 + (k % 18) * 21, y - (n > 18 ? 10 : 0) + (k >= 18 ? 21 : 0), 8.6, f); });
    });
    texto(c, '100 pessoas por região', 40, 685, 24, cor.muted, 600, 'left');
    texto(c, 'As mesmas 100 por idade em 2022, segundo o IBGE', 40, 1225, 24, cor.muted, 600, 'left');
    texto(c, 'yucavalcante.com/brasil', 40, 1300, 28, cor.ink, 700, 'left'); c.restore();
  }
  cena = { alt: ALTO, pinta() { quadroFinal(ctx, cv.width); return false; } };
  $('acoes').append(botao('Guardar a imagem', () => {
    const c = el('canvas', { width: W, height: H }); quadroFinal(c.getContext('2d'), W);
    c.toBlob((b) => { const u = URL.createObjectURL(b); el('a', { href: u, download: 'meu-brasil.png' }).click(); setTimeout(() => URL.revokeObjectURL(u), 5000); });
  }, 'forte'), botao('Jogar de novo', () => { notas.length = 0; cv.setAttribute('aria-label', 'Mapa do Brasil feito de círculos'); abrir(0); }));
}

const RODADAS = [espalhar, juntar, adivinhar, puxar, ouvir, retrato];
abrir(0);
