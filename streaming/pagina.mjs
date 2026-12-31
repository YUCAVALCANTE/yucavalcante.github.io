import { preparar, recomendar, motivos, gosto } from './recomenda.mjs';

const $ = (id) => document.getElementById(id);
const num = (v) => v.toLocaleString('pt-BR');
const novo = (tag, texto, classe) => { const e = document.createElement(tag); if (texto != null) e.textContent = texto; if (classe) e.className = classe; return e; };
const limpo = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NIVEIS = [[0, 'nenhuma'], [0.4, 'pouca'], [0.7, 'média'], [0.9, 'muita']];
const IDEIAS = ['Central do Brasil', 'Matrix', 'O Rei Leão', 'O Poderoso Chefão', 'Cidade de Deus', 'Parasita', 'Shrek', 'O Auto da Compadecida', 'O Iluminado', 'Interestelar'];

const notas = new Map();
let base, sugestoes = [];

/* ---------- Motivo de cada sugestão ---------- */
const FRASE = { d: (n) => `direção de ${n}`, r: (n) => `roteiro de ${n}`, s: () => 'mesma série', t: (n) => n, g: (n) => n, p: (n) => n, a: (n) => n };
function porque(f) {
  const m = motivos(base, notas, f, 12), usados = new Set(), partes = [], elenco = [];
  for (const i of m.itens) {
    if (usados.has(i.nome) || partes.length + Math.min(1, elenco.length) >= 3) continue;
    usados.add(i.nome);
    if (i.tipo === 'e') { if (elenco.length < 2) elenco.push(i.nome); } else { const t = FRASE[i.tipo](i.nome); if (!partes.includes(t)) partes.push(t); }
  }
  if (elenco.length) partes.push(`${elenco.join(' e ')} no elenco`);
  return [m.de, partes.join(', ')];
}

/* ---------- Atualiza tudo ---------- */
function dar(id, nota) { if (nota) notas.set(id, nota); else notas.delete(id); atualizar(); }
function botao(texto, rotulo, acao) { const b = novo('button', texto); b.type = 'button'; b.setAttribute('aria-label', rotulo); b.addEventListener('click', acao); return b; }

function atualizar() {
  sugestoes = recomendar(base, notas, { n: 10, surpresa: NIVEIS[+$('surpresa').value][0] });
  $('oSurpresa').textContent = NIVEIS[+$('surpresa').value][1]; $('surpresa').setAttribute('aria-valuetext', NIVEIS[+$('surpresa').value][1]);

  $('notas').replaceChildren(...[...notas].map(([id, v]) => {
    const f = base.filmes[id], b = botao(`${v > 0 ? 'Gostei' : 'Não gostei'}: ${f.titulo} ×`, `Tirar ${f.titulo}`, () => dar(id, 0)); if (v < 0) b.className = 'nao'; return b;
  }));
  const vazio = !notas.size;
  $('ideias').hidden = $('dica').hidden = !vazio; $('limpar').hidden = vazio;

  $('sugestoes').replaceChildren(...(sugestoes.length ? sugestoes.map(({ f }) => {
    const li = novo('li'), t = novo('div'), [de, texto] = porque(f), a = novo('div', null, 'votos');
    t.append(novo('b', f.titulo), novo('small', ` ${f.ano}`), novo('p', `${de ? `Parecido com ${de.titulo}` : 'Combina com o seu gosto'}${texto ? `: ${texto}` : ''}.`));
    a.append(botao('Gosto', `Gosto de ${f.titulo}`, () => dar(f.id, 1)), botao('Não', `Não gosto de ${f.titulo}`, () => dar(f.id, -1)));
    li.append(t, a); return li;
  }) : [novo('li', vazio ? 'Escolha um filme para começar.' : 'Diga pelo menos um filme de que você gosta.', 'vazio')]));

  // Perfil: as ligações mais fortes do gosto
  const nomes = { d: 'direção', r: 'roteiro', e: 'elenco', g: 'gênero', t: 'tema', s: 'série', p: 'país', a: 'época' }, juntos = new Map();
  if ([...notas.values()].some((v) => v > 0)) for (const [i, v] of gosto(base, notas)) { const l = base.lig[i], k = l.nome; if (!juntos.has(k)) juntos.set(k, { nome: l.nome, tipos: [], v: 0 }); const j = juntos.get(k); j.v += v; j.tipos.push(nomes[l.tipo]); }
  const top = [...juntos.values()].sort((a, b) => b.v - a.v).slice(0, 7), maior = top[0]?.v || 1;
  $('perfil').replaceChildren(...(top.length ? top.map((x) => { const d = novo('div'), n = novo('span', x.nome), s = novo('span', null, 'barra'), i = novo('i'); n.append(novo('small', x.tipos.join(' e '))); i.style.width = `${x.v / maior * 100}%`; s.append(i); d.append(n, s); return d; }) : [novo('p', 'Nada ainda.', 'nota')]));
  posicionar();
}

/* ---------- Mapa: o gosto no centro, os filmes em volta por ordem de semelhança ---------- */
const bolas = new Map(); let quadro = 0, W = 0, H = 0, sobre = null;
function posicionar() {
  const tela = $('mapa'); W = tela.clientWidth; H = tela.clientHeight; if (!W) return;
  const tem = sugestoes.length > 0, meio = Math.min(W, H) / 2, nums = new Map(sugestoes.map(({ f }, i) => [f.id, i + 1]));
  const resto = tem ? recomendar(base, notas, { n: 100 }).filter(({ f }) => !nums.has(f.id)).map(({ f }) => f) : base.filmes.filter((f) => !notas.has(f.id)).slice(0, 90);
  const ordem = [...sugestoes.map(({ f }) => f), ...resto].slice(0, 90), vivos = new Set();
  ordem.forEach((f, k) => {
    const raio = tem ? meio * (0.2 + 0.76 * Math.sqrt((k + 1) / 91)) : meio * (0.62 + 0.34 * Math.sqrt((k + 1) / 91)), ang = k * 2.39996;
    const alvo = { x: W / 2 + Math.cos(ang) * raio, y: H / 2 + Math.sin(ang) * raio, r: nums.has(f.id) ? Math.max(11, meio * 0.066) : Math.max(4, meio * 0.026), n: nums.get(f.id) || 0 };
    const b = bolas.get(f.id) || { f, px: W / 2 + Math.cos(ang) * meio * 1.5, py: H / 2 + Math.sin(ang) * meio * 1.5, pr: 0 };
    Object.assign(b, alvo); bolas.set(f.id, b); vivos.add(f.id);
  });
  for (const id of bolas.keys()) if (!vivos.has(id)) bolas.delete(id);
  sobre = null; pintar();
}
const pintar = () => { quadro ||= requestAnimationFrame(desenhar); };
function desenhar() {
  quadro = 0;
  const tela = $('mapa'), z = Math.min(devicePixelRatio || 1, 2), c = tela.getContext('2d'), s = getComputedStyle(document.documentElement), cor = (n) => s.getPropertyValue(n).trim();
  if (tela.width !== Math.round(W * z) || tela.height !== Math.round(H * z)) { tela.width = Math.round(W * z); tela.height = Math.round(H * z); }
  c.setTransform(z, 0, 0, z, 0, 0); c.clearRect(0, 0, W, H);
  let vivo = false; const k = calmo ? 1 : 0.12, fonte = '"Inter Tight", sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const b of bolas.values()) {
    b.px += (b.x - b.px) * k; b.py += (b.y - b.py) * k; b.pr += (b.r - b.pr) * k;
    if (Math.abs(b.x - b.px) + Math.abs(b.y - b.py) + Math.abs(b.r - b.pr) > 0.2) vivo = true;
    if (b.n) { c.strokeStyle = cor('--red'); c.globalAlpha = 0.35; c.lineWidth = 1.5; c.beginPath(); c.moveTo(W / 2, H / 2); c.lineTo(b.px, b.py); c.stroke(); c.globalAlpha = 1; }
  }
  for (const b of bolas.values()) {
    c.beginPath(); c.arc(b.px, b.py, Math.max(0.5, b.pr), 0, 7);
    if (b.n) { c.fillStyle = cor('--ink'); c.fill(); c.fillStyle = cor('--bg'); c.font = `700 ${Math.round(b.r * 1.05)}px ${fonte}`; c.fillText(b.n, b.px, b.py + 1); }
    else { c.fillStyle = cor('--panel'); c.fill(); c.lineWidth = 1.5; c.strokeStyle = cor('--muted'); c.stroke(); }
  }
  const m = Math.max(20, Math.min(W, H) * 0.065);
  c.beginPath(); c.arc(W / 2, H / 2, m, 0, 7); c.fillStyle = cor('--red'); c.fill(); c.fillStyle = '#fffaf0'; c.font = `700 14px ${fonte}`; c.fillText('você', W / 2, H / 2 + 1);
  if (sobre && bolas.has(sobre.f.id)) {
    const t = `${sobre.f.titulo}, ${sobre.f.ano}`; c.font = `600 14px ${fonte}`;
    const l = c.measureText(t).width + 18, x = Math.max(0, Math.min(W - l, sobre.px - l / 2)), y = sobre.py > 44 ? sobre.py - sobre.pr - 34 : sobre.py + sobre.pr + 6;
    c.fillStyle = cor('--ink'); c.beginPath(); c.roundRect(x, y, l, 28, 6); c.fill(); c.fillStyle = cor('--bg'); c.fillText(t, x + l / 2, y + 15);
  }
  if (vivo) pintar();
}
const achar = (e) => { const q = $('mapa').getBoundingClientRect(), x = e.clientX - q.left, y = e.clientY - q.top; let m = null, d = 16; for (const b of bolas.values()) { const t = Math.hypot(b.px - x, b.py - y) - b.pr / 2; if (t < d) { d = t; m = b; } } if (m !== sobre) { sobre = m; pintar(); } };
for (const e of ['pointermove', 'pointerdown']) $('mapa').addEventListener(e, achar);
$('mapa').addEventListener('pointerleave', () => { sobre = null; pintar(); });

/* ---------- Busca ---------- */
let achados = [], marcado = -1;
function buscar() {
  const q = limpo($('busca').value);
  achados = q.length < 2 ? [] : base.filmes.filter((f) => !notas.has(f.id) && f.chave.includes(q)).sort((a, b) => (b.chave.startsWith(q) - a.chave.startsWith(q)) || b.fama - a.fama).slice(0, 7);
  marcado = achados.length ? 0 : -1; listar(q.length >= 2);
}
function listar(aberto) {
  const u = $('achados'); u.hidden = !aberto;
  u.replaceChildren(...(achados.length ? achados.map((f, i) => { const li = novo('li'), b = botao(`${f.titulo}, ${f.ano}`, `${f.titulo}, ${f.ano}`, () => pegar(f)); b.tabIndex = -1; if (i === marcado) b.className = 'aqui'; li.append(b); return li; }) : [novo('li', 'Não achei. Tente outro título: são só os mais conhecidos.', 'nada')]));
}
function pegar(f) { $('busca').value = ''; achados = []; listar(false); dar(f.id, 1); $('busca').focus({ preventScroll: true }); }
$('busca').addEventListener('input', buscar);
$('busca').addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { achados = []; listar(false); }
  if (!achados.length) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); marcado = (marcado + (e.key === 'ArrowDown' ? 1 : -1) + achados.length) % achados.length; listar(true); }
  if (e.key === 'Enter') { e.preventDefault(); pegar(achados[marcado]); }
});
document.addEventListener('click', (e) => { if (!e.target.closest('.campo')) listar(false); });

/* ---------- A bolha ---------- */
function bolha(r) {
  const cem = (v) => Math.round(v * 100), chips = r.niveis.map((x, i) => { const b = novo('button', ['Sem surpresa', 'Pouca', 'Média', 'Muita'][i]); b.type = 'button'; b.addEventListener('click', () => ver(i)); return b; });
  const ver = (i) => {
    const n = cem(r.niveis[i].repete);
    chips.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    $('bN').textContent = n; $('bS').textContent = n === 1 ? 'de cada 100 sugestões aceitas repete alguém já visto.' : 'de cada 100 sugestões aceitas repetem alguém já visto.';
    $('cem').setAttribute('aria-label', `${n} de cada 100`); [...$('cem').children].forEach((e, j) => e.classList.toggle('on', j < n));
  };
  $('cem').replaceChildren(...Array.from({ length: 100 }, () => novo('i'))); $('bChips').replaceChildren(...chips); ver(0);
  $('bTitulo').textContent = 'Aceitar tudo fecha a bolha';
  $('bTexto').textContent = `Simulei ${r.inicios} pessoas. Cada uma começa com um filme e aceita sempre a primeira sugestão, ${r.passos} vezes seguidas. Contei quantos desses filmes trazem de volta alguém da direção, do roteiro ou do elenco, ou a mesma série. Com filmes sorteados, seriam ${cem(r.sorteio)} em 100.`;
  $('bTexto2').textContent = 'Dá para obrigar o recomendador a variar. O preço é que as sugestões ficam menos parecidas com o que você disse gostar. Não há ponto certo: quem monta o sistema escolhe.';
}

/* ---------- Início ---------- */
fetch('filmes.json').then((r) => r.json()).then((d) => {
  base = preparar(d);
  for (const f of base.filmes) f.chave = limpo(f.titulo) + (f.outro ? ` ${limpo(f.outro)}` : '');
  $('nLig').textContent = num(base.lig.length); $('nFil').textContent = num(base.filmes.length);
  $('ideias').replaceChildren(...IDEIAS.map((t) => base.filmes.find((f) => f.titulo === t)).filter(Boolean).map((f) => botao(f.titulo, `Gosto de ${f.titulo}`, () => dar(f.id, 1))));
  $('limpar').addEventListener('click', () => { notas.clear(); atualizar(); $('busca').focus({ preventScroll: true }); });
  $('surpresa').addEventListener('input', atualizar);
  new ResizeObserver(() => { if ($('mapa').clientWidth !== W || $('mapa').clientHeight !== H) posicionar(); }).observe($('mapa'));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', pintar);
  document.fonts?.ready.then(pintar);
  atualizar();
}).catch((e) => { console.error(e); $('dica').textContent = 'A lista de filmes não carregou. Recarregue a página para tentar de novo.'; });
fetch('resultados.json').then((r) => r.json()).then(bolha).catch(() => { $('bolha').hidden = true; });
