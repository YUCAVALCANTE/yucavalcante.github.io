import { cliques, z, erroPadrao, LIMITE, visitantes } from './teste.mjs';

const $ = (id) => document.getElementById(id);
const num = (v, d = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = (v, d = 0) => `${num(v * 100, d)}%`;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const novo = (tag, texto) => { const e = document.createElement(tag); if (texto != null) e.textContent = texto; return e; };

/* ---------- O que é: 100 visitantes sorteados entre dois botões iguais ---------- */
let vezes = 0;
$('mandar').addEventListener('click', () => {
  const lados = { A: [], B: [] };
  for (let i = 0; i < 100; i++) lados[Math.random() < 0.5 ? 'A' : 'B'].push([i, Math.random() < 0.2]);
  const taxa = {};
  for (const l of 'AB') {
    const c = lados[l].filter((x) => x[1]).length; taxa[l] = c / lados[l].length;
    $('g' + l).replaceChildren(...lados[l].map(([i, on]) => { const e = novo('i'); if (on) e.className = 'on'; e.style.animationDelay = `${i * 7}ms`; return e; }));
    $('e' + l).textContent = pct(taxa[l]); $('s' + l).textContent = `Botão ${l}: ${c} de ${lados[l].length} clicaram`;
  }
  vezes++;
  const dif = Math.round(Math.abs(taxa.A - taxa.B) * 100);
  $('eTexto').textContent = vezes === 1 ? 'Deu diferença? Mande mais 100 antes de escolher.'
    : `Aqui os dois botões são iguais: 20% clicam em qualquer um. ${dif ? `Os ${dif} pontos de diferença são pura sorte.` : 'Desta vez a sorte empatou.'}`;
  $('mandar').textContent = 'Mandar outros 100';
});

/* ---------- Jogo ---------- */
const LOTE = 20, FIM = 4000;
let jogo = null, quadro = 0, ultimo = 0;
const placar = { rodadas: 0, certas: 0, enganos: 0 };

function andar() {      // mais um lote de visitantes em cada botão
  jogo.n += LOTE; jogo.ca += cliques(LOTE, jogo.pa, Math.random); jogo.cb += cliques(LOTE, jogo.pb, Math.random);
  const e = erroPadrao(jogo.ca, jogo.n, jogo.cb, jogo.n), v = z(jogo.ca, jogo.n, jogo.cb, jogo.n);
  jogo.pts.push({ n: jogo.n, d: (jogo.cb - jogo.ca) / jogo.n, faixa: LIMITE * e, fora: jogo.n >= 100 && Math.abs(v) > LIMITE });
  return v;
}
function comecar() {
  const sorte = Math.random();       // metade das vezes os botões são iguais
  jogo = { pa: sorte < 0.75 ? 0.1 : 0.125, pb: sorte >= 0.5 && sorte < 0.75 ? 0.125 : 0.1, n: 0, ca: 0, cb: 0, pts: [], voto: null };
  $('comeco').hidden = true; $('decidir').hidden = false; $('revela').replaceChildren(); document.querySelector('[data-voto]').focus({ preventScroll: true });
  ultimo = 0; cancelAnimationFrame(quadro); quadro = requestAnimationFrame(tique);
}
function tique(t) {
  if (t - ultimo > (calmo ? 400 : 70)) {
    ultimo = t;
    for (let i = 0; i < (calmo ? 6 : 1) && jogo.n < FIM; i++) andar();
    mostrar(); pintar();
  }
  if (jogo.n < FIM && !jogo.voto) quadro = requestAnimationFrame(tique);
}
function mostrar() {
  const u = jogo.pts.at(-1);
  $('tA').textContent = pct(jogo.ca / jogo.n, 1); $('tB').textContent = pct(jogo.cb / jogo.n, 1); $('tN').textContent = num(jogo.n);
  $('aviso').classList.toggle('vence', u.fora);
  $('aviso').textContent = u.fora ? `A ferramenta anuncia: ${u.d > 0 ? 'B' : 'A'} venceu.` : jogo.n >= FIM ? 'Acabaram os visitantes, sem vencedor anunciado. E aí?' : 'A ferramenta ainda não anuncia um vencedor.';
}
function votar(voto) {
  if (!jogo || jogo.voto || !jogo.n) return;
  jogo.voto = voto; jogo.parou = jogo.n; cancelAnimationFrame(quadro);
  const verdade = jogo.pa === jogo.pb ? 'igual' : jogo.pa > jogo.pb ? 'A' : 'B', certo = voto === verdade;
  while (jogo.n < FIM) andar();      // mostra como o teste terminaria
  placar.rodadas++; if (certo) placar.certas++; if (verdade === 'igual' && voto !== 'igual') placar.enganos++;
  const falsoAlarme = verdade === 'igual' && jogo.pts.some((p) => p.fora);
  const texto = verdade === 'igual' ? `Os dois botões eram iguais: 10% de cliques em cada. ${falsoAlarme ? 'Em algum momento a linha saiu da faixa só por sorte.' : 'Desta vez a linha nem chegou a sair da faixa.'}`
    : `${verdade} era melhor de verdade: 12,5% contra 10%. ${certo ? `Você percebeu com ${num(jogo.parou)} visitantes por botão.` : `Você parou com ${num(jogo.parou)} por botão, e o teste pedia uns ${num(visitantes(0.1, 0.125))}.`}`;
  $('revela').replaceChildren(novo('b', certo ? 'Acertou.' : 'Enganou-se.'), novo('p', texto));
  $('pontos').textContent = `${placar.certas} ${placar.certas === 1 ? 'acerto' : 'acertos'} em ${placar.rodadas} ${placar.rodadas === 1 ? 'rodada' : 'rodadas'}.${placar.enganos ? ` Você escolheu um vencedor entre botões iguais ${placar.enganos === 1 ? 'uma vez' : `${placar.enganos} vezes`}.` : ''}`;
  $('aviso').textContent = 'A parte clara da linha é o que viria depois da sua decisão.'; $('aviso').classList.remove('vence');
  $('decidir').hidden = true; $('comeco').hidden = false; $('iniciar').textContent = 'Outro teste'; $('iniciar').focus({ preventScroll: true });
  pintar();
}
function pintar() {
  const tela = $('linha'), k = Math.min(devicePixelRatio || 1, 2), w = tela.clientWidth, h = tela.clientHeight, c = tela.getContext('2d');
  if (tela.width !== Math.round(w * k) || tela.height !== Math.round(h * k)) { tela.width = Math.round(w * k); tela.height = Math.round(h * k); }
  c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h);
  const s = getComputedStyle(document.documentElement), cor = (n) => s.getPropertyValue(n).trim();
  const topo = 0.06, alto = h - 26, X = (n) => n / FIM * w, Y = (d) => alto / 2 - Math.max(-1, Math.min(1, d / topo)) * (alto / 2 - 2);
  const pts = jogo?.pts || [];
  // faixa em que a diferença cabe na sorte; antes de haver dados, usa a taxa de 10%
  const faixa = (n) => { const i = Math.round(n / LOTE) - 1; return pts[i] && i > 3 ? pts[i].faixa : LIMITE * Math.sqrt(2 * 0.09 / n); };
  c.beginPath();
  for (let n = LOTE; n <= FIM; n += LOTE) c[n === LOTE ? 'moveTo' : 'lineTo'](X(n), Y(faixa(n)));
  for (let n = FIM; n >= LOTE; n -= LOTE) c.lineTo(X(n), Y(-faixa(n)));
  c.closePath(); c.fillStyle = cor('--fio'); c.globalAlpha = 0.55; c.fill(); c.globalAlpha = 1;
  c.strokeStyle = cor('--muted'); c.lineWidth = 1; c.beginPath(); c.moveTo(0, Y(0)); c.lineTo(w, Y(0)); c.stroke();
  c.font = '500 13px "Inter Tight", sans-serif'; c.fillStyle = cor('--muted');
  c.textAlign = 'right'; c.fillText('B na frente', w - 4, 16); c.fillText('A na frente', w - 4, alto - 6);
  for (const n of [1000, 2000, 3000, 4000]) { c.textAlign = n === FIM ? 'right' : 'center'; c.fillText(num(n), X(n), h - 6); }
  c.lineWidth = 2.5; c.lineJoin = 'round';
  for (let i = 1; i < pts.length; i++) {
    c.beginPath(); c.moveTo(X(pts[i - 1].n), Y(pts[i - 1].d)); c.lineTo(X(pts[i].n), Y(pts[i].d));
    c.strokeStyle = pts[i].fora ? '#cf2a15' : cor('--ink'); c.globalAlpha = jogo.voto && pts[i].n > jogo.parou ? 0.4 : 1; c.stroke();
  }
  c.globalAlpha = 1;
  const p = pts[jogo?.voto ? jogo.parou / LOTE - 1 : pts.length - 1];
  if (p) { c.beginPath(); c.arc(Math.min(w - 7, X(p.n)), Y(p.d), 6, 0, 7); c.fillStyle = p.fora ? '#cf2a15' : cor('--ink'); c.fill(); }
}
$('iniciar').addEventListener('click', comecar);
document.querySelectorAll('[data-voto]').forEach((b) => b.addEventListener('click', () => votar(b.dataset.voto)));
$('aviso').textContent = 'São até 4.000 visitantes por botão, em uns quinze segundos.';
new ResizeObserver(pintar).observe($('linha'));
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', pintar);
document.fonts?.ready.then(pintar);

/* ---------- Quantos visitantes ---------- */
function calcular() {
  const base = +$('base').value / 100, ganho = +$('ganho').value / 100, n = visitantes(base, base * (1 + ganho));
  const casas = (v) => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-9 ? 0 : Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-9 ? 1 : 2);
  $('oBase').textContent = `${pct(base)} dos visitantes`; $('oGanho').textContent = pct(ganho);
  $('cN').textContent = num(n);
  $('cTexto').textContent = `visitantes por botão, para notar uma subida de ${pct(base)} para ${pct(base * (1 + ganho), casas(base * (1 + ganho)))}. Assim o teste percebe a melhora em 80% das vezes e dá alarme falso em 5%.`;
}
$('base').addEventListener('input', calcular); $('ganho').addEventListener('input', calcular); calcular();

/* ---------- Medidas ---------- */
$('cem').replaceChildren(...Array.from({ length: 100 }, () => novo('i')));
fetch('resultados.json').then((r) => r.json()).then((d) => {
  const ver = () => {
    const x = d.olhadas[+$('olhadas').value], n = Math.round(x.falso * 100);
    $('oOlhadas').textContent = x.olhadas; $('olhadas').setAttribute('aria-valuetext', `${x.olhadas} olhadas`);
    $('mFalso').textContent = `${n}%`;
    $('mTexto').textContent = `dos testes com botões iguais apontam um vencedor ${x.olhadas === 1 ? 'quando se olha só no fim.' : `em pelo menos uma das ${x.olhadas} olhadas.`}`;
    $('cem').setAttribute('aria-label', `${n} de cada 100 testes com um vencedor falso`);
    [...$('cem').children].forEach((e, i) => e.classList.toggle('on', i < n));
  };
  $('olhadas').addEventListener('input', ver); ver();
  const real = d.config.taxa_b - d.config.taxa;
  $('tab').replaceChildren(...d.poder.map((x) => { const l = novo('tr'); l.append(novo('td', num(x.visitantes)), novo('td', pct(x.percebe)), novo('td', `${num(x.ganho_anunciado * 100, 1)} pontos`), novo('td', `${num(real * 100, 1)} pontos`)); return l; }));
}).catch((e) => { console.error(e); $('medidas').hidden = true; });
